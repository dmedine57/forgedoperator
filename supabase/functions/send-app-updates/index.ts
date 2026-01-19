import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ChangelogEntry {
  id: string;
  version: string | null;
  title: string;
  description: string | null;
  created_at: string;
}

async function getRecentUpdates(): Promise<ChangelogEntry[]> {
  // Get updates from the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const { data, error } = await supabase
    .from('app_changelog')
    .select('id, version, title, description, created_at')
    .eq('published', true)
    .gte('created_at', sevenDaysAgo.toISOString())
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching changelog:", error);
    return [];
  }

  return data || [];
}

async function getAllUserEmails(): Promise<{ email: string; fullName: string | null }[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('email, full_name')
    .not('email', 'is', null);

  if (error) {
    console.error("Error fetching profiles:", error);
    return [];
  }

  return data?.map(p => ({ email: p.email!, fullName: p.full_name })) || [];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function generateEmailHtml(updates: ChangelogEntry[]): string {
  const hasUpdates = updates.length > 0;
  
  const updateItems = hasUpdates 
    ? updates.map(update => `
        <div style="background: #2a2a2a; padding: 16px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid #e74c3c;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
            ${update.version ? `<span style="background: #e74c3c; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${update.version}</span>` : ''}
            <span style="color: #888; font-size: 12px;">${formatDate(update.created_at)}</span>
          </div>
          <h3 style="margin: 0 0 8px 0; color: #fff; font-size: 16px;">${update.title}</h3>
          ${update.description ? `<p style="margin: 0; color: #ccc; font-size: 14px; line-height: 1.5;">${update.description}</p>` : ''}
        </div>
      `).join('')
    : `
        <div style="background: #2a2a2a; padding: 24px; border-radius: 8px; text-align: center;">
          <p style="color: #888; font-size: 16px; margin: 0 0 12px 0;">📭 No new updates this week</p>
          <p style="color: #666; font-size: 14px; margin: 0;">We're working hard behind the scenes. Stay tuned for upcoming features!</p>
        </div>
      `;

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #ffffff; padding: 30px; border-radius: 12px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #e74c3c; margin: 0; font-size: 28px;">🚀 WEEKLY UPDATE</h1>
        <p style="color: #888; margin: 10px 0 0 0;">${hasUpdates ? 'Recent Updates to Forged Operator' : 'Your Weekly Check-In'}</p>
      </div>
      
      <div style="margin-bottom: 20px;">
        ${updateItems}
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <a href="https://forgedoperator.com" style="display: inline-block; background: #e74c3c; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Launch App →
        </a>
      </div>

      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #333;">
        <p style="color: #666; font-size: 12px; margin: 0;">
          You're receiving this because you're a Forged Operator user.<br>
          Keep crushing it! 💪
        </p>
      </div>
    </div>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting app updates email job...");
    
    // Check for recent updates
    const updates = await getRecentUpdates();
    
    console.log(`Found ${updates.length} updates in the last 7 days`);

    // Get all users
    const users = await getAllUserEmails();
    console.log(`Sending weekly update to ${users.length} users`);

    const html = generateEmailHtml(updates);
    const emailResults: { email: string; success: boolean; error?: string }[] = [];

    // Send to each user with rate limiting (600ms delay)
    for (const user of users) {
      try {
        const subject = updates.length > 0 
          ? `🚀 What's New - ${updates.length} Update${updates.length > 1 ? 's' : ''} This Week`
          : `📬 Forged Operator Weekly Check-In`;
        
        await resend.emails.send({
          from: "Forged Operator <noreply@mail.forgedoperator.com>",
          to: [user.email],
          subject,
          html,
        });
        console.log(`Sent update email to ${user.email}`);
        emailResults.push({ email: user.email, success: true });
        
        // Rate limit: 600ms delay between emails
        await new Promise(resolve => setTimeout(resolve, 600));
      } catch (error: any) {
        console.error(`Failed to send to ${user.email}:`, error);
        emailResults.push({ email: user.email, success: false, error: error.message });
      }
    }

    const successCount = emailResults.filter(r => r.success).length;
    console.log(`Sent ${successCount}/${users.length} update emails successfully`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        updateCount: updates.length,
        usersNotified: successCount,
        results: emailResults 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-app-updates:", error);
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