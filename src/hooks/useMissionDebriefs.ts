import { useState, useCallback } from 'react';
import { supabase, MissionDebrief } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface DebriefMetrics {
  totalExercises: number;
  totalReps: number;
  totalVolume: number;
  avgRpe: number | null;
}

export function useMissionDebriefs() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const calculateMetrics = (
    performances: Array<{ weight: number | null; reps: number | null; rpe: number | null }>
  ): DebriefMetrics => {
    let totalExercises = 0;
    let totalReps = 0;
    let totalVolume = 0;
    let rpeSum = 0;
    let rpeCount = 0;

    for (const perf of performances) {
      totalExercises++;
      if (perf.reps !== null) {
        totalReps += perf.reps;
        if (perf.weight !== null) {
          totalVolume += perf.weight * perf.reps;
        }
      }
      if (perf.rpe !== null) {
        rpeSum += perf.rpe;
        rpeCount++;
      }
    }

    return {
      totalExercises,
      totalReps,
      totalVolume,
      avgRpe: rpeCount > 0 ? Math.round((rpeSum / rpeCount) * 10) / 10 : null
    };
  };

  const createDebrief = async (
    workoutLogId: string,
    workoutTitle: string,
    metrics: DebriefMetrics,
    notes?: string
  ): Promise<{ data: MissionDebrief | null; error: Error | null }> => {
    if (!supabase || !user) return { data: null, error: new Error('Not authenticated') };

    const { data, error } = await supabase
      .from('mission_debriefs')
      .upsert({
        user_id: user.id,
        workout_log_id: workoutLogId,
        workout_title: workoutTitle,
        total_exercises: metrics.totalExercises,
        total_reps: metrics.totalReps,
        total_volume: metrics.totalVolume,
        avg_rpe: metrics.avgRpe,
        notes: notes || null
      }, {
        onConflict: 'user_id,workout_log_id'
      })
      .select()
      .single();

    if (error) return { data: null, error };
    return { data, error: null };
  };

  const updateDebriefNotes = async (debriefId: string, notes: string): Promise<{ error: Error | null }> => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    const { error } = await supabase
      .from('mission_debriefs')
      .update({ notes })
      .eq('id', debriefId)
      .eq('user_id', user.id);

    return { error: error || null };
  };

  const getMissionHistory = async (workoutTitle: string, limit = 5): Promise<MissionDebrief[]> => {
    if (!supabase || !user) return [];

    const { data, error } = await supabase
      .from('mission_debriefs')
      .select('*')
      .eq('user_id', user.id)
      .eq('workout_title', workoutTitle)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data;
  };

  const getRecentDebriefs = async (limit = 10): Promise<MissionDebrief[]> => {
    if (!supabase || !user) return [];

    const { data, error } = await supabase
      .from('mission_debriefs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data;
  };

  const getTrendsData = useCallback(async () => {
    if (!supabase || !user) return { volume7d: 0, volume28d: 0, missionsThisWeek: 0 };

    setLoading(true);

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    const twentyEightDaysAgo = new Date(now);
    twentyEightDaysAgo.setDate(now.getDate() - 28);
    
    // Get start of current week (Sunday)
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    try {
      // Fetch all debriefs from last 28 days
      const { data, error } = await supabase
        .from('mission_debriefs')
        .select('total_volume, created_at')
        .eq('user_id', user.id)
        .gte('created_at', twentyEightDaysAgo.toISOString())
        .order('created_at', { ascending: false });

      if (error || !data) {
        setLoading(false);
        return { volume7d: 0, volume28d: 0, missionsThisWeek: 0 };
      }

      let volume7d = 0;
      let volume28d = 0;
      let missionsThisWeek = 0;

      for (const debrief of data) {
        const createdAt = new Date(debrief.created_at);
        volume28d += debrief.total_volume || 0;
        
        if (createdAt >= sevenDaysAgo) {
          volume7d += debrief.total_volume || 0;
        }
        if (createdAt >= weekStart) {
          missionsThisWeek++;
        }
      }

      setLoading(false);
      return { volume7d, volume28d, missionsThisWeek };
    } catch {
      setLoading(false);
      return { volume7d: 0, volume28d: 0, missionsThisWeek: 0 };
    }
  }, [user]);

  const resetMissionHistory = async (): Promise<{ error: Error | null }> => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    try {
      await supabase.from('mission_debriefs').delete().eq('user_id', user.id);
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Failed to reset mission history') };
    }
  };

  return {
    loading,
    calculateMetrics,
    createDebrief,
    updateDebriefNotes,
    getMissionHistory,
    getRecentDebriefs,
    getTrendsData,
    resetMissionHistory
  };
}
