import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface SetLogData {
  setIndex: number;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  isComplete: boolean;
}

export interface ExerciseLogData {
  exerciseKey?: string;
  exerciseName: string;
  slotKey?: string;
  orderIndex: number;
  sets: SetLogData[];
}

export interface StrengthLogPayload {
  sessionDate: string;
  programKey?: string;
  workoutId?: string;
  dayIndex?: number;
  notes?: string;
  rpe?: number;
  exercises: ExerciseLogData[];
}

export interface StrengthLog {
  id: string;
  user_id: string;
  session_date: string;
  program_key?: string;
  workout_id?: string;
  day_index?: number;
  notes?: string;
  rpe?: number;
  created_at: string;
  exercises?: StrengthLogExercise[];
}

export interface StrengthLogExercise {
  id: string;
  strength_log_id: string;
  exercise_key?: string;
  exercise_name: string;
  slot_key?: string;
  order_index: number;
  sets?: StrengthLogSet[];
}

export interface StrengthLogSet {
  id: string;
  strength_log_exercise_id: string;
  set_index: number;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  is_complete: boolean;
}

export function useStrengthLogs() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create a full strength log with exercises and sets
  const createStrengthLog = useCallback(async (
    payload: StrengthLogPayload
  ): Promise<{ success: boolean; logId?: string; error?: string }> => {
    if (!supabase || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Insert the main strength_log
      const { data: logData, error: logError } = await supabase
        .from('strength_logs')
        .insert({
          user_id: user.id,
          session_date: payload.sessionDate,
          program_key: payload.programKey,
          workout_id: payload.workoutId,
          day_index: payload.dayIndex,
          notes: payload.notes,
          rpe: payload.rpe
        })
        .select()
        .single();

      if (logError || !logData) {
        throw new Error(logError?.message || 'Failed to create strength log');
      }

      // 2. Insert exercises
      const exerciseInserts = payload.exercises.map(ex => ({
        strength_log_id: logData.id,
        user_id: user.id,
        exercise_key: ex.exerciseKey,
        exercise_name: ex.exerciseName,
        slot_key: ex.slotKey,
        order_index: ex.orderIndex
      }));

      const { data: exerciseData, error: exerciseError } = await supabase
        .from('strength_log_exercises')
        .insert(exerciseInserts)
        .select();

      if (exerciseError || !exerciseData) {
        // Rollback: delete the log
        await supabase.from('strength_logs').delete().eq('id', logData.id);
        throw new Error(exerciseError?.message || 'Failed to create exercise logs');
      }

      // 3. Insert sets for each exercise
      const setInserts: Array<{
        strength_log_exercise_id: string;
        user_id: string;
        set_index: number;
        weight: number | null;
        reps: number | null;
        rpe: number | null;
        is_complete: boolean;
      }> = [];

      payload.exercises.forEach((ex, exIndex) => {
        const exerciseRecord = exerciseData[exIndex];
        if (exerciseRecord) {
          ex.sets.forEach(set => {
            setInserts.push({
              strength_log_exercise_id: exerciseRecord.id,
              user_id: user.id,
              set_index: set.setIndex,
              weight: set.weight,
              reps: set.reps,
              rpe: set.rpe,
              is_complete: set.isComplete
            });
          });
        }
      });

      if (setInserts.length > 0) {
        const { error: setError } = await supabase
          .from('strength_log_sets')
          .insert(setInserts);

        if (setError) {
          // Rollback: delete the log (cascade will delete exercises and sets)
          await supabase.from('strength_logs').delete().eq('id', logData.id);
          throw new Error(setError.message || 'Failed to create set logs');
        }
      }

      setLoading(false);
      return { success: true, logId: logData.id };
    } catch (err: any) {
      setLoading(false);
      setError(err.message);
      return { success: false, error: err.message };
    }
  }, [user]);

  // Get a strength log with exercises and sets for a specific date
  const getStrengthLogForDate = useCallback(async (
    sessionDate: string,
    dayIndex?: number
  ): Promise<StrengthLog | null> => {
    if (!supabase || !user) return null;

    try {
      let query = supabase
        .from('strength_logs')
        .select(`
          *,
          strength_log_exercises (
            *,
            strength_log_sets (*)
          )
        `)
        .eq('user_id', user.id)
        .eq('session_date', sessionDate);

      if (dayIndex !== undefined) {
        query = query.eq('day_index', dayIndex);
      }

      const { data, error } = await query.maybeSingle();

      if (error || !data) return null;

      // Transform the nested data
      return {
        ...data,
        exercises: data.strength_log_exercises?.map((ex: any) => ({
          ...ex,
          sets: ex.strength_log_sets || []
        }))
      };
    } catch (err) {
      console.error('Error fetching strength log:', err);
      return null;
    }
  }, [user]);

  // Get previous week's log for an exercise (for "copy last week" feature)
  const getPreviousExerciseLog = useCallback(async (
    exerciseName: string,
    slotKey?: string
  ): Promise<StrengthLogExercise | null> => {
    if (!supabase || !user) return null;

    try {
      let query = supabase
        .from('strength_log_exercises')
        .select(`
          *,
          strength_log_sets (*),
          strength_logs!inner (user_id)
        `)
        .eq('exercise_name', exerciseName)
        .eq('strength_logs.user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (slotKey) {
        query = query.eq('slot_key', slotKey);
      }

      const { data, error } = await query.maybeSingle();

      if (error || !data) return null;

      return {
        ...data,
        sets: data.strength_log_sets || []
      };
    } catch (err) {
      console.error('Error fetching previous exercise log:', err);
      return null;
    }
  }, [user]);

  // Calculate volume and stats for analytics
  const calculateExerciseStats = useCallback((exercise: StrengthLogExercise) => {
    const completedSets = exercise.sets?.filter(s => s.is_complete) || [];
    const totalVolume = completedSets.reduce((sum, set) => {
      return sum + ((set.weight || 0) * (set.reps || 0));
    }, 0);
    const totalReps = completedSets.reduce((sum, set) => sum + (set.reps || 0), 0);
    const maxWeight = Math.max(...completedSets.map(s => s.weight || 0), 0);
    const avgRpe = completedSets.length > 0
      ? completedSets.filter(s => s.rpe).reduce((sum, s) => sum + (s.rpe || 0), 0) / completedSets.filter(s => s.rpe).length
      : null;

    return {
      totalVolume,
      totalReps,
      maxWeight,
      avgRpe,
      completedSets: completedSets.length,
      totalSets: exercise.sets?.length || 0
    };
  }, []);

  return {
    createStrengthLog,
    getStrengthLogForDate,
    getPreviousExerciseLog,
    calculateExerciseStats,
    loading,
    error
  };
}
