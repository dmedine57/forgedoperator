import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: unknown) => {
  console.log(`[DELETE-ACCOUNT] ${step}`, details ? JSON.stringify(details) : "");
};

/**
 * Tables are deleted child-first so foreign keys never block the delete.
 * Every table here is scoped by user_id (profiles uses id).
 */
const USER_TABLES: string[] = [
  "strength_log_sets",
  "strength_log_exercises",
  "strength_logs",
  "exercise_logs",
  "mission_debriefs",
  "workout_logs",
  "workout_items",
  "workouts",
  "training_blocks",
  "bike_logs",
  "run_logs",
  "swim_logs",
  "conditioning_logs",
  "crossfit_logs",
  "hyrox_logs",
  "session_completions",
  "scheduled_sessions",
  "program_instances",
  "event_results",
  "hero_wod_results",
  "exercise_progress",
  "macro_favorite_meals",
  "macro_meals",
  "macro_profiles",
  "macro_addon_status",
  "track_settings",
  "week_schedules",
  "review_request_log",
  "reviews",
  "user_feedback",
  "subscription_status",
  "user_roles",
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await admin.auth.getUser(token);
    const user = userData?.user;
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    // The user id always comes from the verified token, never from the body.
    const userId = user.id;
    logStep("Deleting account", { userId });

    // 1) Cancel any Stripe subscriptions so the user is not billed after deletion.
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (stripeKey && user.email) {
      try {
        const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        if (customers.data.length > 0) {
          const subs = await stripe.subscriptions.list({
            customer: customers.data[0].id,
            status: "all",
            limit: 50,
          });
          for (const sub of subs.data) {
            if (["active", "trialing", "past_due", "unpaid"].includes(sub.status)) {
              await stripe.subscriptions.cancel(sub.id);
              logStep("Canceled subscription", { subscriptionId: sub.id });
            }
          }
        }
      } catch (stripeError) {
        // Never block account deletion on a Stripe failure.
        logStep("Stripe cancellation failed", {
          message: stripeError instanceof Error ? stripeError.message : String(stripeError),
        });
      }
    }

    // 2) Delete application data.
    const failures: { table: string; message: string }[] = [];
    for (const table of USER_TABLES) {
      const { error } = await admin.from(table).delete().eq("user_id", userId);
      if (error) failures.push({ table, message: error.message });
    }

    const { error: profileError } = await admin.from("profiles").delete().eq("id", userId);
    if (profileError) failures.push({ table: "profiles", message: profileError.message });

    if (failures.length > 0) {
      logStep("Data deletion errors", failures);
      return new Response(
        JSON.stringify({ error: "Could not delete all account data.", details: failures }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    // 3) Delete the Auth user last so the request stays authorized until the end.
    const { error: authDeleteError } = await admin.auth.admin.deleteUser(userId);
    if (authDeleteError) {
      logStep("Auth delete failed", { message: authDeleteError.message });
      return new Response(JSON.stringify({ error: authDeleteError.message }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    logStep("Account deleted", { userId });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message });
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
