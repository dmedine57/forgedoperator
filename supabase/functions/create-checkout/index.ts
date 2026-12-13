import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Stripe price IDs (live mode)
const PRICE_IDS: Record<string, string> = {
  monthly: "price_1SjvFOHfxNYUV7BJ3orSDTl8",
  quarterly: "price_1SkFO9HfxNYUV7BJyHJtvUnd", // Fixed: now bills every 3 months
  yearly: "price_1SjvFqHfxNYUV7BJsR4ZGSlN",
};

// Training products; an active one means the customer must not be sold another.
const TRAINING_PRODUCT_IDS = ["prod_ThJtsl5qgcfP68", "prod_ThJtoDVcKbPF2n", "prod_ThJtaaUpdq9hnW"];

const logStep = (step: string, details?: unknown) => {
  console.log(`[CREATE-CHECKOUT] ${step}`, details ? JSON.stringify(details) : "");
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
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { planId } = await req.json();
    const priceId = PRICE_IDS[planId];
    if (!priceId) throw new Error(`Invalid plan: ${planId}`);
    logStep("Plan selected", { planId, priceId });

    // Check if user has already used their trial
    const { data: subStatus } = await supabaseClient
      .from("subscription_status")
      .select("trial_used_at")
      .eq("user_id", user.id)
      .maybeSingle();
    
    const hasUsedTrial = !!subStatus?.trial_used_at;
    logStep("Trial eligibility check", { hasUsedTrial, trialUsedAt: subStatus?.trial_used_at });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    
    // Check for existing customer
    const customers = await stripe.customers.list({ email: user.email, limit: 10 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    }

    // Existing paying customers are reconnected, never charged again.
    for (const customer of customers.data) {
      const existing = await stripe.subscriptions.list({ customer: customer.id, status: "all", limit: 100 });
      const hasTraining = existing.data.some(sub =>
        ["active", "trialing"].includes(sub.status) &&
        sub.items.data.some(item => TRAINING_PRODUCT_IDS.includes(item.price.product as string)));
      if (hasTraining) {
        logStep("Checkout blocked - customer already has a training subscription", { customerId: customer.id });
        return new Response(JSON.stringify({ alreadySubscribed: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    const origin = req.headers.get("origin") || "https://forgedoperator.com";
    
    // Build subscription_data - only include trial if user hasn't used it
    const subscriptionData: Stripe.Checkout.SessionCreateParams.SubscriptionData = {
      metadata: {
        user_id: user.id,
        plan_id: planId,
      },
    };
    
    if (!hasUsedTrial) {
      subscriptionData.trial_period_days = 10; // 10-day free trial for new users only
      logStep("Trial period applied", { days: 10 });
    } else {
      logStep("No trial - user has already used their trial");
    }
    
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "subscription",
      subscription_data: subscriptionData,
      payment_method_collection: "always", // Collect card upfront
      success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/paywall?checkout=canceled`,
      client_reference_id: user.id,
      metadata: {
        user_id: user.id,
        plan_id: planId,
      },
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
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
