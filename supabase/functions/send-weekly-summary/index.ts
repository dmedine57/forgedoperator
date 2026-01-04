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

interface UserStats {
  userId: string;
  email: string;
  fullName: string | null;
  workoutsCompleted: number;
  runsCompleted: number;
  bikesCompleted: number;
  crossfitCompleted: number;
  conditioningCompleted: number;
  totalVolume: number;
  totalReps: number;
  avgRpe: number | null;
}

async function getWeeklyStats(): Promise<UserStats[]> {
  // Get date range for last 7 days
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  const startStr = startDate.toISOString().split('T')[0];
  const endStr = endDate.toISOString().split('T')[0];

  console.log(`Fetching stats from ${startStr} to ${endStr}`);

  // Get all users with profiles
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, email, full_name');

  if (profilesError) {
    console.error("Error fetching profiles:", profilesError);
    return [];
  }

  const userStats: UserStats[] = [];

  for (const profile of profiles || []) {
    if (!profile.email) continue;

    // Fetch workout logs (strength training)
    const { data: workoutLogs } = await supabase
      .from('workout_logs')
      .select('id')
      .eq('user_id', profile.id)
      .gte('completed_at', startStr)
      .lte('completed_at', endStr);

    // Fetch mission debriefs for volume/reps stats
    const { data: debriefs } = await supabase
      .from('mission_debriefs')
      .select('total_volume, total_reps, avg_rpe')
      .eq('user_id', profile.id)
      .gte('created_at', startStr)
      .lte('created_at', endStr);

    // Fetch run logs
    const { data: runLogs } = await supabase
      .from('run_logs')
      .select('id')
      .eq('user_id', profile.id)
      .gte('session_date', startStr)
      .lte('session_date', endStr);

    // Fetch bike logs
    const { data: bikeLogs } = await supabase
      .from('bike_logs')
      .select('id')
      .eq('user_id', profile.id)
      .gte('session_date', startStr)
      .lte('session_date', endStr);

    // Fetch crossfit logs
    const { data: crossfitLogs } = await supabase
      .from('crossfit_logs')
      .select('id')
      .eq('user_id', profile.id)
      .gte('session_date', startStr)
      .lte('session_date', endStr);

    // Fetch conditioning logs
    const { data: conditioningLogs } = await supabase
      .from('conditioning_logs')
      .select('id')
      .eq('user_id', profile.id)
      .gte('session_date', startStr)
      .lte('session_date', endStr);

    // Calculate totals from debriefs
    const totalVolume = debriefs?.reduce((sum, d) => sum + (d.total_volume || 0), 0) || 0;
    const totalReps = debriefs?.reduce((sum, d) => sum + (d.total_reps || 0), 0) || 0;
    const rpeValues = debriefs?.filter(d => d.avg_rpe).map(d => d.avg_rpe) || [];
    const avgRpe = rpeValues.length > 0 
      ? rpeValues.reduce((sum, r) => sum + r, 0) / rpeValues.length 
      : null;

    const totalSessions = 
      (workoutLogs?.length || 0) + 
      (runLogs?.length || 0) + 
      (bikeLogs?.length || 0) + 
      (crossfitLogs?.length || 0) + 
      (conditioningLogs?.length || 0);

    // Only include users with activity
    if (totalSessions > 0) {
      userStats.push({
        userId: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        workoutsCompleted: workoutLogs?.length || 0,
        runsCompleted: runLogs?.length || 0,
        bikesCompleted: bikeLogs?.length || 0,
        crossfitCompleted: crossfitLogs?.length || 0,
        conditioningCompleted: conditioningLogs?.length || 0,
        totalVolume,
        totalReps,
        avgRpe,
      });
    }
  }

  return userStats;
}

function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M lbs`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K lbs`;
  }
  return `${volume.toFixed(0)} lbs`;
}

function generateUserEmailHtml(stats: UserStats): string {
  const name = stats.fullName || "Operator";
  const totalSessions = 
    stats.workoutsCompleted + 
    stats.runsCompleted + 
    stats.bikesCompleted + 
    stats.crossfitCompleted + 
    stats.conditioningCompleted;

  const sessionBreakdown = [];
  if (stats.workoutsCompleted > 0) sessionBreakdown.push(`${stats.workoutsCompleted} Strength`);
  if (stats.runsCompleted > 0) sessionBreakdown.push(`${stats.runsCompleted} Run`);
  if (stats.bikesCompleted > 0) sessionBreakdown.push(`${stats.bikesCompleted} Bike`);
  if (stats.crossfitCompleted > 0) sessionBreakdown.push(`${stats.crossfitCompleted} CrossFit`);
  if (stats.conditioningCompleted > 0) sessionBreakdown.push(`${stats.conditioningCompleted} Conditioning`);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #ffffff; padding: 30px; border-radius: 12px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #e74c3c; margin: 0; font-size: 28px;">⚔️ WEEKLY SITREP</h1>
        <p style="color: #888; margin: 10px 0 0 0;">Your Performance Summary</p>
      </div>
      
      <div style="background: #2a2a2a; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <p style="margin: 0 0 15px 0; font-size: 18px;">Outstanding work, <strong>${name}</strong>!</p>
        <p style="margin: 0; color: #ccc;">Here's your mission summary for the past 7 days:</p>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 20px;">
        <div style="flex: 1; min-width: 120px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 36px; font-weight: bold; color: #e74c3c;">${totalSessions}</div>
          <div style="color: #888; font-size: 12px; text-transform: uppercase;">Missions</div>
        </div>
        <div style="flex: 1; min-width: 120px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 36px; font-weight: bold; color: #3498db;">${formatVolume(stats.totalVolume)}</div>
          <div style="color: #888; font-size: 12px; text-transform: uppercase;">Volume</div>
        </div>
        <div style="flex: 1; min-width: 120px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 36px; font-weight: bold; color: #2ecc71;">${stats.totalReps.toLocaleString()}</div>
          <div style="color: #888; font-size: 12px; text-transform: uppercase;">Total Reps</div>
        </div>
      </div>

      ${stats.avgRpe ? `
      <div style="background: #2a2a2a; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center;">
        <span style="color: #888;">Average Effort: </span>
        <strong style="color: #f39c12;">RPE ${stats.avgRpe.toFixed(1)}</strong>
      </div>
      ` : ''}

      ${sessionBreakdown.length > 0 ? `
      <div style="background: #2a2a2a; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <div style="color: #888; font-size: 12px; text-transform: uppercase; margin-bottom: 10px;">Session Breakdown</div>
        <div style="color: #fff;">${sessionBreakdown.join(' • ')}</div>
      </div>
      ` : ''}

      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #333;">
        <p style="color: #888; font-size: 12px; margin: 0;">
          Keep pushing forward, Operator. 💪<br>
          <span style="color: #666;">Forged Operator</span>
        </p>
      </div>
    </div>
  `;
}

function generateAdminEmailHtml(allStats: UserStats[]): string {
  const totalUsers = allStats.length;
  const totalSessions = allStats.reduce((sum, s) => 
    sum + s.workoutsCompleted + s.runsCompleted + s.bikesCompleted + s.crossfitCompleted + s.conditioningCompleted, 0);
  const totalVolume = allStats.reduce((sum, s) => sum + s.totalVolume, 0);
  const totalReps = allStats.reduce((sum, s) => sum + s.totalReps, 0);

  const userRows = allStats
    .sort((a, b) => {
      const aSessions = a.workoutsCompleted + a.runsCompleted + a.bikesCompleted + a.crossfitCompleted + a.conditioningCompleted;
      const bSessions = b.workoutsCompleted + b.runsCompleted + b.bikesCompleted + b.crossfitCompleted + b.conditioningCompleted;
      return bSessions - aSessions;
    })
    .map(s => {
      const sessions = s.workoutsCompleted + s.runsCompleted + s.bikesCompleted + s.crossfitCompleted + s.conditioningCompleted;
      return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #333;">${s.fullName || s.email}</td>
          <td style="padding: 10px; border-bottom: 1px solid #333; text-align: center;">${sessions}</td>
          <td style="padding: 10px; border-bottom: 1px solid #333; text-align: right;">${formatVolume(s.totalVolume)}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background: #1a1a1a; color: #ffffff; padding: 30px; border-radius: 12px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #e74c3c; margin: 0; font-size: 28px;">📊 ADMIN WEEKLY REPORT</h1>
        <p style="color: #888; margin: 10px 0 0 0;">Platform Activity Summary</p>
      </div>
      
      <div style="display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 30px;">
        <div style="flex: 1; min-width: 100px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 32px; font-weight: bold; color: #9b59b6;">${totalUsers}</div>
          <div style="color: #888; font-size: 11px; text-transform: uppercase;">Active Users</div>
        </div>
        <div style="flex: 1; min-width: 100px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 32px; font-weight: bold; color: #e74c3c;">${totalSessions}</div>
          <div style="color: #888; font-size: 11px; text-transform: uppercase;">Total Sessions</div>
        </div>
        <div style="flex: 1; min-width: 100px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 32px; font-weight: bold; color: #3498db;">${formatVolume(totalVolume)}</div>
          <div style="color: #888; font-size: 11px; text-transform: uppercase;">Total Volume</div>
        </div>
        <div style="flex: 1; min-width: 100px; background: #2a2a2a; padding: 20px; border-radius: 8px; text-align: center;">
          <div style="font-size: 32px; font-weight: bold; color: #2ecc71;">${totalReps.toLocaleString()}</div>
          <div style="color: #888; font-size: 11px; text-transform: uppercase;">Total Reps</div>
        </div>
      </div>

      ${totalUsers > 0 ? `
      <div style="background: #2a2a2a; padding: 20px; border-radius: 8px;">
        <h3 style="margin: 0 0 15px 0; color: #fff;">User Leaderboard</h3>
        <table style="width: 100%; border-collapse: collapse; color: #ccc;">
          <thead>
            <tr style="color: #888; font-size: 12px; text-transform: uppercase;">
              <th style="padding: 10px; text-align: left; border-bottom: 1px solid #444;">User</th>
              <th style="padding: 10px; text-align: center; border-bottom: 1px solid #444;">Sessions</th>
              <th style="padding: 10px; text-align: right; border-bottom: 1px solid #444;">Volume</th>
            </tr>
          </thead>
          <tbody>
            ${userRows}
          </tbody>
        </table>
      </div>
      ` : `
      <div style="background: #2a2a2a; padding: 30px; border-radius: 8px; text-align: center;">
        <p style="color: #888; margin: 0;">No user activity this week.</p>
      </div>
      `}

      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #333;">
        <p style="color: #666; font-size: 12px; margin: 0;">Forged Operator Admin Report</p>
      </div>
    </div>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting weekly summary email job...");
    
    const userStats = await getWeeklyStats();
    console.log(`Found ${userStats.length} users with activity this week`);

    const emailResults: { user: string; success: boolean; error?: string }[] = [];

    // Send personalized emails to each active user
    for (const stats of userStats) {
      try {
        const html = generateUserEmailHtml(stats);
        await resend.emails.send({
          from: "Forged Operator <noreply@mail.forgedoperator.com>",
          to: [stats.email],
          subject: "⚔️ Your Weekly SITREP - Forged Operator",
          html,
        });
        console.log(`Sent weekly summary to ${stats.email}`);
        emailResults.push({ user: stats.email, success: true });
      } catch (error: any) {
        console.error(`Failed to send to ${stats.email}:`, error);
        emailResults.push({ user: stats.email, success: false, error: error.message });
      }
    }

    // Send admin summary
    try {
      const adminHtml = generateAdminEmailHtml(userStats);
      await resend.emails.send({
        from: "Forged Operator <noreply@mail.forgedoperator.com>",
        to: ["dmedine57@gmail.com"],
        subject: `📊 Weekly Admin Report - ${userStats.length} Active Users`,
        html: adminHtml,
      });
      console.log("Sent admin summary to dmedine57@gmail.com");
      emailResults.push({ user: "admin", success: true });
    } catch (error: any) {
      console.error("Failed to send admin summary:", error);
      emailResults.push({ user: "admin", success: false, error: error.message });
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        usersProcessed: userStats.length,
        results: emailResults 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-weekly-summary:", error);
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
