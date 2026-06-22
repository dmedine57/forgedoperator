import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "dmedine57@gmail.com";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const stars = (n: number) => "★".repeat(n) + "☆".repeat(Math.max(0, 5 - n));

const buildHtml = (r: any, userEmail: string | null, fullName: string | null) => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #e5e5e5; padding: 40px 30px;">
    <h1 style="color: #ffffff; font-size: 24px; margin-bottom: 16px;">New Review Submitted</h1>
    <p style="font-size: 18px; color: #f59e0b; margin: 0 0 16px;">${stars(r.rating || 0)} <span style="color:#a3a3a3;font-size:14px;">(${r.rating || 0}/5)</span></p>
    ${r.title ? `<h2 style="color:#fff;font-size:18px;margin:0 0 8px;">${escapeHtml(r.title)}</h2>` : ""}
    ${r.body ? `<p style="color:#e5e5e5;line-height:1.6;white-space:pre-wrap;">${escapeHtml(r.body)}</p>` : `<p style="color:#737373;font-style:italic;">No written review.</p>`}
    <hr style="border:none;border-top:1px solid #404040;margin:24px 0;" />
    <p style="color:#a3a3a3;font-size:14px;margin:4px 0;"><strong>From:</strong> ${escapeHtml(r.display_name || fullName || "Anonymous")}</p>
    ${userEmail ? `<p style="color:#a3a3a3;font-size:14px;margin:4px 0;"><strong>Account:</strong> ${escapeHtml(userEmail)}</p>` : ""}
    <p style="color:#a3a3a3;font-size:14px;margin:4px 0;"><strong>Status:</strong> ${r.approved ? "Approved" : "Pending approval"}</p>
    <p style="color:#737373;font-size:13px;margin-top:16px;">Submitted ${new Date(r.created_at).toLocaleString()}</p>
  </div>
`;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const payload = await req.json();
    const review = payload?.record;
    if (!review?.id) {
      return new Response(JSON.stringify({ error: "Missing review record" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    let userEmail: string | null = null;
    let fullName: string | null = null;
    if (review.user_id) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, full_name")
        .eq("id", review.user_id)
        .maybeSingle();
      userEmail = profile?.email ?? null;
      fullName = profile?.full_name ?? null;
    }

    const emailResponse = await resend.emails.send({
      from: "Forged Operator <noreply@mail.forgedoperator.com>",
      to: [ADMIN_EMAIL],
      subject: `New ${review.rating || 0}★ review from ${review.display_name || fullName || "an operator"}`,
      html: buildHtml(review, userEmail, fullName),
    });

    console.log("Review notification sent:", emailResponse);
    return new Response(JSON.stringify({ success: true, response: emailResponse }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err: any) {
    console.error("notify-new-review error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
