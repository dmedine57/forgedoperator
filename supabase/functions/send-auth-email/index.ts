import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// The secret from Supabase comes as "v1,whsec_xxxxx" - we need just the base64 part after whsec_
const rawSecret = Deno.env.get("SEND_EMAIL_HOOK_SECRET") as string;
const hookSecret = rawSecret.includes("whsec_") 
  ? rawSecret.split("whsec_")[1] 
  : rawSecret;

// Email templates
const getEmailTemplate = (
  type: string,
  token: string,
  tokenHash: string,
  redirectTo: string,
  supabaseUrl: string,
  emailActionType: string
) => {
  // Route through the app's own /auth/confirm page instead of Supabase's GET /verify endpoint.
  // GET /verify gets prefetched by email security scanners (Yahoo, Outlook ATP, etc.) which
  // consumes the one-time token before the user ever clicks. Bouncing through a client-side
  // page that calls verifyOtp() requires JS, which scanners don't run, so the token survives.
  const appBase = (redirectTo || "").replace(/\/+$/, "") || supabaseUrl;
  const nextPath = emailActionType === "recovery" ? "/login#type=recovery" : "/";
  const verifyLink = `${appBase}/auth/confirm?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(emailActionType)}&next=${encodeURIComponent(nextPath)}`;
  
  const baseStyles = `
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #0a0a0a; margin: 0; padding: 40px 20px; }
    .container { max-width: 480px; margin: 0 auto; background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a2a2a; }
    .logo { text-align: center; margin-bottom: 32px; }
    .logo-text { font-size: 24px; font-weight: 700; color: #f97316; letter-spacing: -0.5px; }
    h1 { color: #ffffff; font-size: 28px; font-weight: 700; margin: 0 0 16px 0; text-align: center; }
    p { color: #a3a3a3; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0; text-align: center; }
    .button { display: block; width: 100%; padding: 16px 24px; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; text-align: center; box-sizing: border-box; }
    .button:hover { background: linear-gradient(135deg, #fb923c 0%, #f97316 100%); }
    .code { display: block; background: #262626; border: 1px solid #404040; border-radius: 8px; padding: 16px; font-family: monospace; font-size: 24px; letter-spacing: 4px; color: #f97316; text-align: center; margin: 24px 0; }
    .divider { border: none; border-top: 1px solid #2a2a2a; margin: 32px 0; }
    .footer { color: #737373; font-size: 14px; text-align: center; }
    .footer a { color: #f97316; text-decoration: none; }
  `;

  const templates: Record<string, { subject: string; html: string }> = {
    signup: {
      subject: "Confirm Your Forged Operator Account",
      html: `
        <!DOCTYPE html>
        <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <div class="logo"><span class="logo-text">FORGED OPERATOR</span></div>
            <h1>Welcome, Operator</h1>
            <p>You're one step away from accessing your personalized training program. Confirm your email to activate your account.</p>
            <a href="${verifyLink}" class="button">Confirm Email Address</a>
            <hr class="divider">
            <p style="font-size: 14px;">Or use this verification code:</p>
            <code class="code">${token}</code>
            <p class="footer">If you didn't create this account, you can safely ignore this email.</p>
          </div>
        </body>
        </html>
      `,
    },
    recovery: {
      subject: "Reset Your Forged Operator Password",
      html: `
        <!DOCTYPE html>
        <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <div class="logo"><span class="logo-text">FORGED OPERATOR</span></div>
            <h1>Password Reset</h1>
            <p>We received a request to reset your password. Click the button below to choose a new password.</p>
            <a href="${verifyLink}" class="button">Reset Password</a>
            <hr class="divider">
            <p style="font-size: 14px;">Or use this reset code:</p>
            <code class="code">${token}</code>
            <p class="footer">If you didn't request this, you can safely ignore this email. Your password won't be changed.</p>
          </div>
        </body>
        </html>
      `,
    },
    magiclink: {
      subject: "Your Forged Operator Login Link",
      html: `
        <!DOCTYPE html>
        <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <div class="logo"><span class="logo-text">FORGED OPERATOR</span></div>
            <h1>Magic Login Link</h1>
            <p>Click the button below to log in to your Forged Operator account. This link expires in 1 hour.</p>
            <a href="${verifyLink}" class="button">Log In to Forged Operator</a>
            <hr class="divider">
            <p style="font-size: 14px;">Or use this login code:</p>
            <code class="code">${token}</code>
            <p class="footer">If you didn't request this, you can safely ignore this email.</p>
          </div>
        </body>
        </html>
      `,
    },
    email_change: {
      subject: "Confirm Your New Email Address",
      html: `
        <!DOCTYPE html>
        <html>
        <head><style>${baseStyles}</style></head>
        <body>
          <div class="container">
            <div class="logo"><span class="logo-text">FORGED OPERATOR</span></div>
            <h1>Confirm Email Change</h1>
            <p>You've requested to change your email address. Click below to confirm this new email.</p>
            <a href="${verifyLink}" class="button">Confirm New Email</a>
            <hr class="divider">
            <p style="font-size: 14px;">Or use this confirmation code:</p>
            <code class="code">${token}</code>
            <p class="footer">If you didn't request this change, please contact support immediately.</p>
          </div>
        </body>
        </html>
      `,
    },
  };

  // Default to signup template if type not found
  return templates[type] || templates.signup;
};

serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);

  console.log("Received auth email hook request");

  try {
    const wh = new Webhook(hookSecret);
    const {
      user,
      email_data: { token, token_hash, redirect_to, email_action_type },
    } = wh.verify(payload, headers) as {
      user: { email: string };
      email_data: {
        token: string;
        token_hash: string;
        redirect_to: string;
        email_action_type: string;
      };
    };

    console.log(`Processing ${email_action_type} email for ${user.email}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const template = getEmailTemplate(
      email_action_type,
      token,
      token_hash,
      redirect_to,
      supabaseUrl,
      email_action_type
    );

    const { data, error } = await resend.emails.send({
      from: "Forged Operator <noreply@mail.forgedoperator.com>",
      to: [user.email],
      subject: template.subject,
      html: template.html,
    });

    if (error) {
      console.error("Resend error:", error);
      throw error;
    }

    console.log(`Auth email sent successfully to ${user.email}:`, data);

    return new Response(JSON.stringify({}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in send-auth-email:", error);
    return new Response(
      JSON.stringify({
        error: {
          http_code: error.code || 500,
          message: error.message,
        },
      }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
