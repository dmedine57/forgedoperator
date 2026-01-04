import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WebhookPayload {
  type: "INSERT";
  table: string;
  record: {
    id: string;
    email: string;
    full_name: string | null;
    created_at: string;
  };
  schema: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: WebhookPayload = await req.json();
    
    console.log("Received webhook payload:", JSON.stringify(payload, null, 2));
    
    // Only process INSERT events on profiles table
    if (payload.type !== "INSERT" || payload.table !== "profiles") {
      console.log("Skipping non-INSERT or non-profiles event");
      return new Response(JSON.stringify({ message: "Skipped" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { email, full_name, created_at } = payload.record;
    
    console.log(`New user registered: ${email}`);

    const emailResponse = await resend.emails.send({
      from: "Forged Operator <onboarding@resend.dev>",
      to: ["dmedine57@gmail.com"],
      subject: "🆕 New User Registration - Forged Operator",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333; border-bottom: 2px solid #e74c3c; padding-bottom: 10px;">
            New User Registration
          </h1>
          <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Email:</strong> ${email || "Not provided"}</p>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${full_name || "Not provided"}</p>
            <p style="margin: 5px 0;"><strong>Registered:</strong> ${new Date(created_at).toLocaleString()}</p>
          </div>
          <p style="color: #666; font-size: 12px;">
            This is an automated notification from Forged Operator.
          </p>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in notify-new-registration:", error);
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
