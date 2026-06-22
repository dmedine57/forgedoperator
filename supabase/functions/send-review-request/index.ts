import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const getReviewRequestEmailHtml = (userName: string | null) => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #e5e5e5; padding: 40px 30px;">
    <h1 style="color: #ffffff; font-size: 28px; margin-bottom: 24px; font-weight: 700;">
      How's Your Training Going?
    </h1>
    
    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #e5e5e5;">
      Hey${userName ? ` ${userName}` : ''},
    </p>
    
    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #a3a3a3;">
      You've been using Forged Operator for a couple of weeks now. We hope it's been helping you stay on track with your training goals.
    </p>
    
    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px; color: #e5e5e5;">
      If you're finding value in the app, we'd really appreciate it if you could take a moment to leave us a review. Your feedback helps other athletes discover Forged Operator and helps us continue improving.
    </p>

    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <p style="font-size: 15px; line-height: 1.5; color: #e5e5e5; margin-bottom: 16px; font-weight: 600;">
        Here's how to leave your review:
      </p>
      <ol style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin: 0; padding-left: 20px;">
        <li style="margin-bottom: 10px;">Click the <strong style="color: #e5e5e5;">Leave a Review</strong> button below.</li>
        <li style="margin-bottom: 10px;">Log in to your Forged Operator account.</li>
        <li style="margin-bottom: 10px;">Go to your <strong style="color: #e5e5e5;">Profile</strong> section and scroll to the bottom.</li>
        <li>Tap <strong style="color: #e5e5e5;">Leave a Review</strong> and share your experience.</li>
      </ol>
    </div>
    
    <div style="text-align: center; margin-bottom: 32px;">
      <a href="https://forgedoperator.com/review" style="display: inline-block; background-color: #f59e0b; color: #1a1a1a; padding: 14px 32px; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 6px;">
        Leave a Review
      </a>
    </div>
    
    <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 20px;">
      Or <a href="https://forgedoperator.com/review" style="color: #f59e0b; text-decoration: underline;">click here</a> to go straight to the review page.
    </p>
    
    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; margin-bottom: 12px;">
        <strong>Have feedback or running into issues?</strong>
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3;">
        Head to your Profile → Feedback in the app. We read every submission and use it to make Forged Operator better.
      </p>
    </div>
    
    <div style="border-top: 1px solid #404040; padding-top: 24px; margin-top: 32px;">
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 8px;">
        Keep pushing forward.
      </p>
      <p style="font-size: 15px; color: #737373; margin-top: 24px;">
        — The Forged Operator Team
      </p>
    </div>
  </div>
`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check for test mode / backfill mode
    let body: { test_email?: string; test_name?: string; backfill?: boolean } = {};
    try {
      body = await req.json();
    } catch {
      // No body provided, continue with normal operation
    }

    // If test_email is provided, send directly to that email
    if (body.test_email) {
      console.log(`Test mode: sending review request to ${body.test_email}`);
      
      const emailResponse = await resend.emails.send({
        from: "Forged Operator <noreply@mail.forgedoperator.com>",
        to: [body.test_email],
        subject: "How's Forged Operator Working for You?",
        html: getReviewRequestEmailHtml(body.test_name || null),
      });

      console.log(`Test review request email sent:`, emailResponse);
      return new Response(JSON.stringify({
        success: true,
        test: true,
        email: body.test_email,
        response: emailResponse
      }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Fetch active subscribers (active/trialing or comp access)
    const { data: subs, error: subsError } = await supabase
      .from("subscription_status")
      .select("user_id, status, comp_access")
      .or("status.in.(active,trialing),comp_access.eq.true");

    if (subsError) {
      console.error("Error fetching subscribers:", subsError);
      return new Response(JSON.stringify({ error: subsError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const subscriberIds = (subs || []).map(s => s.user_id);
    if (subscriberIds.length === 0) {
      return new Response(JSON.stringify({ success: true, totalUsers: 0, results: [] }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    let profilesQuery = supabase
      .from("profiles")
      .select("id, email, full_name, created_at")
      .in("id", subscriberIds)
      .not("email", "is", null);

    if (body.backfill) {
      // Backfill: all subscribers signed up more than 15 days ago
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 15);
      console.log(`Backfill: subscribers created before ${cutoff.toISOString()}`);
      profilesQuery = profilesQuery.lte("created_at", cutoff.toISOString());
    } else {
      // Daily run: subscribers who registered exactly 15 days ago (24h window)
      const fifteenDaysAgo = new Date();
      fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
      const startOfDay = new Date(fifteenDaysAgo);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(fifteenDaysAgo);
      endOfDay.setHours(23, 59, 59, 999);
      console.log(`Daily: subscribers registered between ${startOfDay.toISOString()} and ${endOfDay.toISOString()}`);
      profilesQuery = profilesQuery
        .gte("created_at", startOfDay.toISOString())
        .lte("created_at", endOfDay.toISOString());
    }

    const { data: profiles, error } = await profilesQuery;

    if (error) {
      console.error("Error fetching profiles:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log(`Found ${profiles?.length || 0} subscribers to send review requests to`);

    const results = [];

    for (const profile of profiles || []) {
      if (!profile.email) continue;

      try {
        const emailResponse = await resend.emails.send({
          from: "Forged Operator <noreply@mail.forgedoperator.com>",
          to: [profile.email],
          subject: "How's Forged Operator Working for You?",
          html: getReviewRequestEmailHtml(profile.full_name),
        });

        console.log(`Review request email sent to ${profile.email}:`, emailResponse);

        // Log the send so the 3-day follow-up job can find it
        await supabase
          .from("review_request_log")
          .upsert(
            { user_id: profile.id, email: profile.email, initial_sent_at: new Date().toISOString() },
            { onConflict: "user_id", ignoreDuplicates: true }
          );

        results.push({ email: profile.email, success: true, response: emailResponse });

        // Rate limit: wait 600ms between emails
        await new Promise(resolve => setTimeout(resolve, 600));
      } catch (err: any) {
        console.error(`Failed to send to ${profile.email}:`, err);
        results.push({ email: profile.email, success: false, error: err.message });
      }

    }

    return new Response(JSON.stringify({
      success: true,
      totalUsers: profiles?.length || 0,
      results
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-review-request:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
