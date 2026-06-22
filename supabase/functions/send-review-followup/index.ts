import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const getFollowupEmailHtml = (userName: string | null) => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #e5e5e5; padding: 40px 30px;">
    <h1 style="color: #ffffff; font-size: 26px; margin-bottom: 24px; font-weight: 700;">
      Quick Favor?
    </h1>

    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #e5e5e5;">
      Hey${userName ? ` ${userName}` : ''},
    </p>

    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #a3a3a3;">
      Just following up on my note from a few days ago. If Forged Operator has been a useful part of your training, a quick review would mean a lot — it helps other operators find the app and keeps us building.
    </p>

    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 24px; color: #e5e5e5;">
      Takes about 60 seconds.
    </p>

    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <p style="font-size: 15px; line-height: 1.5; color: #e5e5e5; margin-bottom: 16px; font-weight: 600;">
        How to leave your review:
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
      Not feeling it? No problem — you won't hear from me about this again. If something's not working for you, hit Profile → Feedback in the app and tell us. We read every message.
    </p>

    <div style="border-top: 1px solid #404040; padding-top: 24px; margin-top: 32px;">
      <p style="font-size: 15px; color: #737373; margin-top: 8px;">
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
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let body: { test_email?: string; test_name?: string } = {};
    try { body = await req.json(); } catch { /* no body */ }

    if (body.test_email) {
      const emailResponse = await resend.emails.send({
        from: "Forged Operator <noreply@mail.forgedoperator.com>",
        to: [body.test_email],
        subject: "Quick favor — a review for Forged Operator?",
        html: getFollowupEmailHtml(body.test_name || null),
      });
      return new Response(JSON.stringify({ success: true, test: true, response: emailResponse }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Find logs where initial was sent >= 3 days ago, no followup yet
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 3);

    const { data: logs, error: logsError } = await supabase
      .from("review_request_log")
      .select("id, user_id, email")
      .is("followup_sent_at", null)
      .lte("initial_sent_at", cutoff.toISOString());

    if (logsError) {
      return new Response(JSON.stringify({ error: logsError.message }), {
        status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (!logs || logs.length === 0) {
      return new Response(JSON.stringify({ success: true, totalUsers: 0, results: [] }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Exclude users who already left a review
    const userIds = logs.map(l => l.user_id);
    const { data: existingReviews } = await supabase
      .from("reviews")
      .select("user_id")
      .in("user_id", userIds);
    const reviewedSet = new Set((existingReviews || []).map(r => r.user_id));

    // Fetch names
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", userIds);
    const nameById = new Map((profiles || []).map(p => [p.id, p.full_name]));

    const results = [];
    for (const log of logs) {
      if (reviewedSet.has(log.user_id)) {
        // mark as "sent" so we don't keep evaluating; use now to skip future runs
        await supabase
          .from("review_request_log")
          .update({ followup_sent_at: new Date().toISOString() })
          .eq("id", log.id);
        results.push({ email: log.email, skipped: "already_reviewed" });
        continue;
      }

      try {
        const emailResponse = await resend.emails.send({
          from: "Forged Operator <noreply@mail.forgedoperator.com>",
          to: [log.email],
          subject: "Quick favor — a review for Forged Operator?",
          html: getFollowupEmailHtml(nameById.get(log.user_id) || null),
        });

        await supabase
          .from("review_request_log")
          .update({ followup_sent_at: new Date().toISOString() })
          .eq("id", log.id);

        results.push({ email: log.email, success: true, response: emailResponse });
        await new Promise(r => setTimeout(r, 600));
      } catch (err: any) {
        results.push({ email: log.email, success: false, error: err.message });
      }
    }

    return new Response(JSON.stringify({ success: true, totalUsers: logs.length, results }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
