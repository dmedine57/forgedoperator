import { useState, useEffect, useCallback } from 'react';
import { supabase, ExerciseProgress } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

// Determine if exercise is upper or lower body for percent increment
const LOWER_BODY_KEYWORDS = ['squat', 'deadlift', 'rdl', 'leg press', 'lunge', 'split squat', 'hip thrust', 'hamstring', 'calf'];

function isLowerBodyExercise(name: string): boolean {
  const lower = name.toLowerCase();
  return LOWER_BODY_KEYWORDS.some(keyword => lower.includes(keyword));
}

// Round UP to the next 5 lb increment
function roundToNext5(weight: number): number {
  return Math.ceil(weight / 5) * 5;
}

// Parse rep range like "6-8" into {low, high}
export function parseRepRange(reps: string): { low: number; high: number } | null {
  if (!reps) return null;
  
  // Handle ranges like "6-8", "8-10"
  const rangeMatch = reps.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (rangeMatch) {
    return { low: parseInt(rangeMatch[1]), high: parseInt(rangeMatch[2]) };
  }
  
  // Handle single numbers like "10"
  const singleMatch = reps.match(/^(\d+)$/);
  if (singleMatch) {
    const num = parseInt(singleMatch[1]);
    return { low: num, high: num };
  }
  
  // Handle "10/leg" format
  const perLegMatch = reps.match(/(\d+)\s*\/\s*leg/i);
  if (perLegMatch) {
    const num = parseInt(perLegMatch[1]);
    return { low: num, high: num };
  }
  
  return null;
}

export interface ExercisePerformance {
  exerciseName: string;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  targetReps: string; // original rep range from workout item
}

export interface ProgressionResult {
  exerciseName: string;
  newSuggestedWeight: number;
  newStreak: number;
  outcome: 'increase' | 'hold' | 'decrease';
}

export function useProgression() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<Map<string, ExerciseProgress>>(new Map());
  const [loading, setLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('exercise_progress')
      .select('*')
      .eq('user_id', user.id);

    if (!error && data) {
      const map = new Map<string, ExerciseProgress>();
      data.forEach(row => map.set(row.exercise_name, row));
      setProgressData(map);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const getSuggestedWeight = (exerciseName: string): number => {
    return progressData.get(exerciseName)?.suggested_weight || 0;
  };

  const getLastExecution = (exerciseName: string): ExerciseProgress | null => {
    return progressData.get(exerciseName) || null;
  };

  const getExerciseHistory = async (exerciseName: string, limit = 10) => {
    if (!supabase || !user) return [];

    const { data, error } = await supabase
      .from('exercise_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('exercise_name', exerciseName)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data;
  };

  const processProgression = async (
    workoutLogId: string,
    performances: ExercisePerformance[]
  ): Promise<ProgressionResult[]> => {
    if (!supabase || !user) return [];

    const results: ProgressionResult[] = [];

    // Insert exercise logs
    const exerciseLogs = performances.map(p => ({
      workout_log_id: workoutLogId,
      user_id: user.id,
      exercise_name: p.exerciseName,
      weight: p.weight,
      reps: p.reps,
      rpe: p.rpe
    }));

    await supabase.from('exercise_logs').insert(exerciseLogs);

    // Process each exercise for progression
    for (const perf of performances) {
      const current = progressData.get(perf.exerciseName);
      const repRange = parseRepRange(perf.targetReps);
      
      let suggestedWeight = current?.suggested_weight || perf.weight || 0;
      let streak = current?.streak_success || 0;
      let outcome: 'increase' | 'hold' | 'decrease' = 'hold';

      if (repRange && perf.reps !== null) {
        const isLower = isLowerBodyExercise(perf.exerciseName);
        const percentIncrease = isLower ? 0.05 : 0.025; // Lower: +5%, Upper: +2.5%

        // Success: hit top of range with RPE <= 8 (or no RPE recorded)
        if (perf.reps >= repRange.high && (perf.rpe === null || perf.rpe <= 8)) {
          streak += 1;
          if (streak >= 2) {
            const currentWeight = perf.weight || suggestedWeight;
            const newWeight = currentWeight * (1 + percentIncrease);
            suggestedWeight = roundToNext5(newWeight);
            streak = 0;
            outcome = 'increase';
          } else {
            outcome = 'hold';
          }
        }
        // Partial: hit minimum but RPE >= 9 - hold weight
        else if (perf.reps >= repRange.low && perf.rpe !== null && perf.rpe >= 9) {
          streak = 0;
          outcome = 'hold';
        }
        // Fail: didn't hit minimum reps - decrease by 5%
        else if (perf.reps < repRange.low) {
          const currentWeight = perf.weight || suggestedWeight;
          const newWeight = currentWeight * 0.95;
          suggestedWeight = roundToNext5(newWeight);
          streak = 0;
          outcome = 'decrease';
        }
      }

      // Upsert exercise_progress
      const { error } = await supabase
        .from('exercise_progress')
        .upsert({
          user_id: user.id,
          exercise_name: perf.exerciseName,
          suggested_weight: suggestedWeight,
          last_weight: perf.weight,
          last_reps: perf.reps,
          last_rpe: perf.rpe,
          last_completed_at: new Date().toISOString(),
          streak_success: streak,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,exercise_name'
        });

      if (!error) {
        results.push({
          exerciseName: perf.exerciseName,
          newSuggestedWeight: suggestedWeight,
          newStreak: streak,
          outcome
        });
      }
    }

    // Refresh progress data
    await fetchProgress();

    return results;
  };

  const resetProgressionData = async () => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    try {
      await supabase.from('exercise_logs').delete().eq('user_id', user.id);
      await supabase.from('exercise_progress').delete().eq('user_id', user.id);
      setProgressData(new Map());
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Failed to reset progression data') };
    }
  };

  return {
    progressData,
    loading,
    getSuggestedWeight,
    getLastExecution,
    getExerciseHistory,
    processProgression,
    resetProgressionData,
    refetch: fetchProgress
  };
}
