import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FeedbackPayload {
  type: string;
  message: string;
  route?: string;
  userEmail?: string;
  metadata?: Record<string, unknown>;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload: FeedbackPayload = await req.json();
    const { type, message, route, userEmail, metadata } = payload;

    const typeLabel = type === 'bug' ? '🐛 Bug Report' : type === 'feature' ? '💡 Feature Request' : '❓ Other';
    
    const deviceInfo = metadata ? `
      <h3 style="color: #666; margin-top: 20px;">Device Info</h3>
      <ul style="color: #666; font-size: 12px;">
        <li>Platform: ${metadata.platform || 'Unknown'}</li>
        <li>Screen: ${metadata.screenWidth}x${metadata.screenHeight}</li>
        <li>Viewport: ${metadata.viewportWidth}x${metadata.viewportHeight}</li>
        <li>Language: ${metadata.language || 'Unknown'}</li>
      </ul>
    ` : '';

    const emailHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #4a5a3a; border-bottom: 2px solid #4a5a3a; padding-bottom: 10px;">
          ${typeLabel}
        </h1>
        
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; white-space: pre-wrap;">${message}</p>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          <strong>From:</strong> ${userEmail || 'Anonymous'}
        </p>
        
        ${route ? `<p style="color: #666; font-size: 14px;"><strong>Route:</strong> ${route}</p>` : ''}
        
        ${deviceInfo}
        
        <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px;">
          Sent from Forged Operator Feedback System
        </p>
      </div>
    `;

    const { error } = await resend.emails.send({
      from: "Forged Operator <noreply@mail.forgedoperator.com>",
      to: ["dmedine57@gmail.com"],
      subject: `[FO Feedback] ${typeLabel}`,
      html: emailHtml,
    });

    if (error) {
      console.error("Resend error:", error);
      throw error;
    }

    console.log("Feedback notification sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error) {
    console.error("Error sending feedback notification:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
