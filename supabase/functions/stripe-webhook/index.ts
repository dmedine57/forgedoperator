import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const cryptoProvider = Stripe.createSubtleCryptoProvider();

const logStep = (step: string, details?: unknown) => {
  console.log(`[STRIPE-WEBHOOK] ${step}`, details ? JSON.stringify(details) : "");
};

// Map Stripe product IDs to plan keys
const PRODUCT_TO_PLAN: Record<string, string> = {
  'prod_ThJtsl5qgcfP68': 'monthly',
  'prod_ThJtoDVcKbPF2n': 'quarterly',
  'prod_ThJtaaUpdq9hnW': 'yearly',
};

serve(async (req) => {
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  
  logStep("Config check", { 
    hasStripeKey: !!stripeKey, 
    hasWebhookSecret: !!webhookSecret
  });
  
  if (!stripeKey || !webhookSecret) {
    logStep("ERROR", { message: "Missing Stripe configuration" });
    return new Response(JSON.stringify({ error: "Server configuration error" }), { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
  const signature = req.headers.get("stripe-signature");
  
  if (!signature) {
    logStep("ERROR", { message: "No signature provided" });
    return new Response(JSON.stringify({ error: "No signature" }), { status: 400 });
  }

  let event: Stripe.Event;
  const body = await req.text();

  try {
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
      undefined,
      cryptoProvider
    );
    logStep("Event received", { type: event.type, id: event.id });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logStep("Webhook signature verification failed", { message: errorMessage });
    return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 400 });
  }

  // Create Supabase client with service role for admin operations
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout session completed", { sessionId: session.id, customerId: session.customer });
        
        const userId = session.metadata?.user_id;
        if (!userId) {
          logStep("ERROR", { message: "No user_id in session metadata" });
          break;
        }

        // Get subscription details
        const subscriptionId = session.subscription as string;
        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await updateSubscriptionStatus(supabaseAdmin, userId, subscription, session.customer as string);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription updated", { subscriptionId: subscription.id, status: subscription.status });

        const customerId = subscription.customer as string;

        // Find user by Stripe customer ID (preferred)
        const { data: subRecord } = await supabaseAdmin
          .from("subscription_status")
          .select("user_id")
          .eq("stripe_customer_id", customerId)
          .maybeSingle();

        // Fallback: use metadata set on the subscription (from Checkout)
        let metadataUserId = (subscription.metadata as Record<string, string> | null)?.user_id;
        if (!subRecord?.user_id && metadataUserId) {
          const { data: owner } = await supabaseAdmin.auth.admin.getUserById(metadataUserId);
          if (!owner?.user) {
            logStep("Ignoring metadata user_id with no account", { customerId });
            metadataUserId = undefined;
          }
        }

        const userId = subRecord?.user_id ?? metadataUserId;

        if (userId) {
          if (!subRecord?.user_id && metadataUserId) {
            logStep("Using metadata user_id fallback", { userId: metadataUserId, customerId });
          }
          await updateSubscriptionStatus(supabaseAdmin, userId, subscription, customerId);
        } else {
          logStep("WARN", { message: "No user found for customer", customerId });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription deleted", { subscriptionId: subscription.id });
        
        const customerId = subscription.customer as string;
        const { data: subRecord } = await supabaseAdmin
          .from("subscription_status")
          .select("user_id")
          .eq("stripe_customer_id", customerId)
          .maybeSingle();

        if (subRecord?.user_id) {
          await supabaseAdmin
            .from("subscription_status")
            .update({
              status: "INACTIVE",
              stripe_subscription_id: null,
              current_period_end: null,
              trial_ends_at: null,
              updated_at: new Date().toISOString(),
            })
            .eq("user_id", subRecord.user_id);
          logStep("User set to INACTIVE", { userId: subRecord.user_id });
        }
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    logStep("ERROR processing webhook", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), { status: 500 });
  }
});

// deno-lint-ignore no-explicit-any
async function updateSubscriptionStatus(
  supabaseAdmin: any,
  userId: string,
  subscription: Stripe.Subscription,
  customerId: string
) {
  // Get plan key from product ID
  const productId = subscription.items.data[0]?.price?.product as string | undefined;
  const planKey = productId ? (PRODUCT_TO_PLAN[productId] || null) : null;
  // Macro purchases have their own entitlement and never overwrite training access.
  if (!planKey) {
    if (subscription.items.data.some(item => item.price.id === 'price_1U2aujHfxNYUV7BJ3uCRpqZp')) {
      const { error } = await supabaseAdmin.from('macro_addon_status').upsert({
        user_id: userId,
        status: ['active', 'trialing'].includes(subscription.status) ? 'ACTIVE' : 'INACTIVE',
      }, { onConflict: 'user_id' });
      if (error) throw error;
    }
    return;
  }

  // Map Stripe subscription status to our status
  let status: string;
  if (subscription.status === "trialing") {
    status = "TRIAL";
  } else if (subscription.status === "active") {
    status = "ACTIVE";
  } else if (subscription.status === "canceled" || subscription.status === "incomplete_expired") {
    status = "INACTIVE";
  } else {
    status = "INACTIVE";
  }

  const trialEndsAt = typeof subscription.trial_end === "number"
    ? new Date(subscription.trial_end * 1000).toISOString()
    : null;

  // Guard against missing/undefined timestamps (prevents "Invalid time value")
  const periodEnd = (subscription.items.data[0] as unknown as { current_period_end?: number })?.current_period_end
    ?? (subscription as unknown as { current_period_end?: number }).current_period_end;
  const currentPeriodEnd = typeof periodEnd === "number"
    ? new Date(periodEnd * 1000).toISOString()
    : null;

  // Use upsert to avoid race conditions with concurrent check-subscription writes
  const upsertData: Record<string, unknown> = {
    user_id: userId,
    status,
    plan: planKey,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    trial_ends_at: trialEndsAt,
    current_period_end: currentPeriodEnd,
    updated_at: new Date().toISOString(),
  };

  if (status === "TRIAL" && trialEndsAt) {
    upsertData.trial_used_at = trialEndsAt;
  }

  const { error } = await supabaseAdmin
    .from("subscription_status")
    .upsert(upsertData, { onConflict: "user_id" });

  if (error) {
    logStep("ERROR upserting subscription_status", { error: error.message });
    throw error;
  } else {
    logStep("Subscription status upserted", { userId, status, planKey });
  }
}

