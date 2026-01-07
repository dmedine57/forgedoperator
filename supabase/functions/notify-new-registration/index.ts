import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

interface BulkSendPayload {
  action: "send_welcome_to_all";
}

const getWelcomeEmailHtml = () => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #1a1a1a; color: #e5e5e5; padding: 40px 30px;">
    <h1 style="color: #ffffff; font-size: 28px; margin-bottom: 24px; font-weight: 700;">
      Welcome to Forged Operator.
    </h1>
    
    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; color: #e5e5e5;">
      You're officially onboard, and we're glad you're here.
    </p>

    <div style="text-align: center; margin-bottom: 32px;">
      <a href="https://forgedoperator.com" style="display: inline-block; background-color: #f59e0b; color: #1a1a1a; padding: 14px 32px; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 6px;">
        Launch Forged Operator
      </a>
    </div>
    
    <p style="font-size: 16px; line-height: 1.6; margin-bottom: 32px; color: #a3a3a3;">
      Since Forged Operator is still in an early release phase, a few quick steps will help you get the best experience and allow us to improve the app quickly based on real feedback.
    </p>
    
    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <h2 style="color: #ffffff; font-size: 18px; margin-bottom: 12px; font-weight: 600;">
        Step 1: Complete Your Onboarding
      </h2>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 12px;">
        When you first log in, you'll be guided through a short onboarding flow. This sets your goals, availability, and training focus so the app can build the right Battle Rhythm for you.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; font-style: italic;">
        Take your time and answer honestly—this drives everything that follows.
      </p>
    </div>
    
    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <h2 style="color: #ffffff; font-size: 18px; margin-bottom: 12px; font-weight: 600;">
        Step 2: Install the App to Your Phone
      </h2>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 16px;">
        Forged Operator works best when installed like a native app.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; margin-bottom: 8px;">
        To do this:
      </p>
      <ul style="font-size: 15px; line-height: 1.8; color: #a3a3a3; padding-left: 20px; margin-bottom: 16px;">
        <li>Go to the <strong style="color: #e5e5e5;">Profile</strong> section inside the app</li>
        <li>Look for the <strong style="color: #e5e5e5;">Install App</strong> button</li>
        <li>Follow the prompt to add Forged Operator to your home screen</li>
      </ul>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3;">
        Once installed, it will open full-screen like a normal app and be easier to access daily.
      </p>
    </div>
    
    <div style="background-color: #262626; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
      <h2 style="color: #ffffff; font-size: 18px; margin-bottom: 12px; font-weight: 600;">
        Step 3: Where to Leave Feedback
      </h2>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 16px;">
        Your feedback matters—especially at this stage.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; margin-bottom: 8px;">
        To send feedback:
      </p>
      <ul style="font-size: 15px; line-height: 1.8; color: #a3a3a3; padding-left: 20px; margin-bottom: 16px;">
        <li>Open the <strong style="color: #e5e5e5;">Profile</strong> section</li>
        <li>Tap <strong style="color: #e5e5e5;">Feedback</strong></li>
        <li>Share what you noticed, liked, or think could be improved</li>
      </ul>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3;">
        If something feels confusing, slow, or broken, that's exactly the kind of input we're looking for.
      </p>
    </div>
    
    <div style="background-color: #3b2a1a; border-left: 4px solid #f59e0b; border-radius: 4px; padding: 20px; margin-bottom: 32px;">
      <h3 style="color: #fbbf24; font-size: 16px; margin-bottom: 8px; font-weight: 600;">
        If You Notice a Glitch or Issue
      </h3>
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; margin-bottom: 8px;">
        If possible, please take a screenshot of the issue before submitting feedback. Screenshots help us diagnose and fix problems much faster.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3;">
        Even a quick note like "this screen didn't load" or "this button didn't work" is helpful.
      </p>
    </div>
    
    <div style="border-top: 1px solid #404040; padding-top: 24px; margin-top: 32px;">
      <p style="font-size: 15px; line-height: 1.6; color: #e5e5e5; margin-bottom: 20px;">
        Thanks again for being part of Forged Operator—especially as an early user. Your input is directly shaping how this system evolves.
      </p>
      <p style="font-size: 15px; line-height: 1.6; color: #a3a3a3; margin-bottom: 8px;">
        Train with discipline.<br/>
        Build sustainable performance.
      </p>
      <p style="font-size: 15px; color: #737373; margin-top: 24px;">
        — The Forged Operator Team
      </p>
    </div>
  </div>
`;

const sendWelcomeToAll = async (): Promise<Response> => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, email, full_name")
    .not("email", "is", null);

  if (error) {
    console.error("Error fetching profiles:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  console.log(`Found ${profiles?.length || 0} users with emails`);

  const results = [];
  const welcomeHtml = getWelcomeEmailHtml();

  for (const profile of profiles || []) {
    if (!profile.email) continue;

    try {
      const emailResponse = await resend.emails.send({
        from: "Forged Operator <noreply@mail.forgedoperator.com>",
        to: [profile.email],
        subject: "Welcome to Forged Operator",
        html: welcomeHtml,
      });

      console.log(`Welcome email sent to ${profile.email}:`, emailResponse);
      results.push({ email: profile.email, success: true, response: emailResponse });
      
      // Rate limit: wait 600ms between emails to stay under 2 req/sec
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
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    
    console.log("Received payload:", JSON.stringify(payload, null, 2));
    
    // Check if this is a bulk send request
    if (payload.action === "send_welcome_to_all") {
      console.log("Bulk send welcome emails requested");
      return await sendWelcomeToAll();
    }
    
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

    // Send admin notification
    const adminEmailResponse = await resend.emails.send({
      from: "Forged Operator <noreply@mail.forgedoperator.com>",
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

    console.log("Admin notification sent:", adminEmailResponse);

    // Send welcome email to new user
    let welcomeEmailResponse = null;
    if (email) {
      welcomeEmailResponse = await resend.emails.send({
        from: "Forged Operator <noreply@mail.forgedoperator.com>",
        to: [email],
        subject: "Welcome to Forged Operator",
        html: getWelcomeEmailHtml(),
      });

      console.log("Welcome email sent:", welcomeEmailResponse);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      adminEmail: adminEmailResponse,
      welcomeEmail: welcomeEmailResponse 
    }), {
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
