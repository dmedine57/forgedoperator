import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MACRO_PRICE_ID = "price_1U2aujHfxNYUV7BJ3uCRpqZp";

const logStep = (step: string, details?: unknown) => {
  console.log(`[MACRO-ADDON-STATUS] ${step}`, details ? JSON.stringify(details) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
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
    if (!user?.email) throw new Error("User not authenticated");

    // Comp / admin access grants the add-on for free
    const { data: comp } = await supabaseClient
      .from("subscription_status")
      .select("comp_access")
      .eq("user_id", user.id)
      .maybeSingle();

    const { data: roles } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const isAdmin = (roles ?? []).some((r: { role: string }) => r.role === "admin");

    if (comp?.comp_access || isAdmin) {
      logStep("Comp/admin access granted");
      await supabaseClient
        .from("macro_addon_status")
        .upsert({ user_id: user.id, status: "ACTIVE", current_period_end: null }, { onConflict: "user_id" });
      return new Response(JSON.stringify({ active: true, source: "comp" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    let active = false;
    let periodEnd: string | null = null;

    if (customers.data.length > 0) {
      const subs = await stripe.subscriptions.list({
        customer: customers.data[0].id,
        status: "all",
        limit: 20,
      });

      for (const sub of subs.data) {
        if (!["active", "trialing"].includes(sub.status)) continue;
        const hasMacro = sub.items.data.some((item) => item.price.id === MACRO_PRICE_ID);
        if (hasMacro) {
          active = true;
          const item = sub.items.data[0] as unknown as { current_period_end?: number };
          const end = item?.current_period_end ?? (sub as unknown as { current_period_end?: number }).current_period_end;
          periodEnd = end ? new Date(end * 1000).toISOString() : null;
          break;
        }
      }
    }

    await supabaseClient
      .from("macro_addon_status")
      .upsert(
        {
          user_id: user.id,
          status: active ? "ACTIVE" : "INACTIVE",
          current_period_end: periodEnd,
        },
        { onConflict: "user_id" }
      );

    logStep("Status resolved", { active, periodEnd });

    return new Response(JSON.stringify({ active, current_period_end: periodEnd }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message });
    return new Response(JSON.stringify({ error: message, active: false }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
