import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Product IDs for each plan
const PRODUCT_IDS = {
  monthly: "prod_ThJtsl5qgcfP68",
  quarterly: "prod_ThJtoDVcKbPF2n",
  yearly: "prod_ThJtaaUpdq9hnW",
};

const logStep = (step: string, details?: unknown) => {
  console.log(`[CHECK-SUBSCRIPTION] ${step}`, details ? JSON.stringify(details) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    if (!user.email_confirmed_at) throw new Error('Verify your email before restoring paid access.');
    logStep("User authenticated", { userId: user.id });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 10 });

    if (customers.data.length === 0) {
      logStep("No customer found");
      return new Response(JSON.stringify({ subscribed: false, plan: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // A macro-only subscription must never unlock the training app.
    let customerId = customers.data[0].id;
    let subscription: Stripe.Subscription | undefined;
    for (const customer of customers.data) {
      const subscriptions = await stripe.subscriptions.list({
        customer: customer.id,
        status: "all",
        limit: 100,
      });
      subscription = subscriptions.data.find(sub =>
        ['active', 'trialing'].includes(sub.status) && sub.items.data.some(item =>
          Object.values(PRODUCT_IDS).includes(item.price.product as string)));
      if (subscription) {
        customerId = customer.id;
        break;
      }
    }
    logStep("Found Stripe customer", { customerId });
    if (!subscription) {
      logStep("No active or trialing subscription found");
      
      // Update subscription_status to expired
      await supabaseClient
        .from("subscription_status")
        .upsert({
          user_id: user.id,
          status: "expired",
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });

      return new Response(JSON.stringify({ subscribed: false, plan: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const planItem = subscription.items.data.find(item => Object.values(PRODUCT_IDS).includes(item.price.product as string));
    if (!planItem) throw new Error('Training subscription item not found');
    const productId = planItem.price.product as string;
    const periodEnd = (planItem as unknown as { current_period_end?: number }).current_period_end
      ?? (subscription as unknown as { current_period_end?: number }).current_period_end;
    const subscriptionEnd = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;
    const isTrialing = subscription.status === "trialing";
    
    // Determine plan from product ID
    let plan: string | null = null;
    for (const [key, id] of Object.entries(PRODUCT_IDS)) {
      if (id === productId) {
        plan = key;
        break;
      }
    }
    
    logStep("Subscription found", { 
      subscriptionId: subscription.id, 
      status: subscription.status,
      productId,
      plan,
      endDate: subscriptionEnd,
      isTrialing
    });

    // Update subscription_status in database - use TRIAL for trialing, ACTIVE for active
    const dbStatus = isTrialing ? "TRIAL" : "ACTIVE";
    const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null;
    
    const { error: saveError } = await supabaseClient
      .from("subscription_status")
      .upsert({
        user_id: user.id,
        status: dbStatus,
        plan: plan,
        trial_ends_at: trialEnd,
        current_period_end: subscriptionEnd,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscription.id,
        ...(subscription.trial_start ? { trial_used_at: new Date(subscription.trial_start * 1000).toISOString() } : {}),
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    if (saveError) throw saveError;

    // Links left behind by accounts that no longer exist would misroute Stripe updates.
    const { data: staleLinks } = await supabaseClient
      .from("subscription_status")
      .select("user_id")
      .eq("stripe_customer_id", customerId)
      .neq("user_id", user.id);
    for (const stale of staleLinks ?? []) {
      const { data: owner } = await supabaseClient.auth.admin.getUserById(stale.user_id);
      if (owner?.user) continue;
      await supabaseClient
        .from("subscription_status")
        .update({ status: "INACTIVE", stripe_customer_id: null, stripe_subscription_id: null, updated_at: new Date().toISOString() })
        .eq("user_id", stale.user_id);
      logStep("Unlinked stale subscription record", { staleUserId: stale.user_id });
    }

    return new Response(JSON.stringify({
      subscribed: true,
      plan,
      subscription_end: subscriptionEnd,
      product_id: productId,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
