import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalRecord {
  exerciseName: string;
  weight: number;
  reps: number;
  date: string;
  estimated1RM: number;
}

export interface ExercisePRData {
  exerciseName: string;
  heaviestLifts: {
    reps: number;
    weight: number;
    date: string;
  }[];
  estimated1RM: number;
  ytdData: {
    date: string;
    weight: number;
    estimated1RM: number;
  }[];
}

// Brzycki formula: 1RM = weight × (36 / (37 - reps))
export function calculateBrzycki1RM(weight: number, reps: number): number {
  if (reps <= 0 || reps >= 37) return weight;
  return Math.round(weight * (36 / (37 - reps)));
}

// Calculate percentage of 1RM
export function calculate1RMPercentage(oneRepMax: number, percentage: number): number {
  return Math.round(oneRepMax * (percentage / 100));
}

export function usePersonalRecords() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<string[]>([]);

  // Fetch all unique exercises the user has logged
  const fetchExercises = useCallback(async () => {
    if (!supabase || !user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('strength_log_exercises')
        .select('exercise_name')
        .eq('user_id', user.id);

      if (error) throw error;

      // Get unique exercise names sorted alphabetically
      const uniqueExercises = [...new Set(data?.map(d => d.exercise_name) || [])].sort();
      setExercises(uniqueExercises);
    } catch (err) {
      console.error('Error fetching exercises:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch PR data for a specific exercise
  const fetchExercisePRs = useCallback(async (exerciseName: string): Promise<ExercisePRData | null> => {
    if (!supabase || !user) return null;

    try {
      // Get all sets for this exercise
      const { data: exercises, error: exerciseError } = await supabase
        .from('strength_log_exercises')
        .select(`
          id,
          exercise_name,
          created_at,
          strength_logs!inner (
            session_date,
            user_id
          ),
          strength_log_sets (
            weight,
            reps,
            is_complete
          )
        `)
        .eq('exercise_name', exerciseName)
        .eq('strength_logs.user_id', user.id)
        .order('created_at', { ascending: false });

      if (exerciseError) throw exerciseError;
      if (!exercises || exercises.length === 0) return null;

      // Process data to find heaviest lifts per rep range
      const setsByReps: Map<number, { weight: number; date: string }[]> = new Map();
      const ytdDataMap: Map<string, { weight: number; estimated1RM: number }> = new Map();

      const currentYear = new Date().getFullYear();
      const ytdStart = new Date(currentYear, 0, 1);

      exercises.forEach((ex: any) => {
        const sessionDate = ex.strength_logs?.session_date || ex.created_at.split('T')[0];
        const sets = ex.strength_log_sets || [];

        sets.forEach((set: any) => {
          if (!set.is_complete || !set.weight || !set.reps) return;

          // Track by reps for heaviest lifts
          if (!setsByReps.has(set.reps)) {
            setsByReps.set(set.reps, []);
          }
          setsByReps.get(set.reps)!.push({ weight: set.weight, date: sessionDate });

          // Track YTD data
          const setDate = new Date(sessionDate);
          if (setDate >= ytdStart) {
            const existing = ytdDataMap.get(sessionDate);
            const estimated1RM = calculateBrzycki1RM(set.weight, set.reps);
            
            if (!existing || estimated1RM > existing.estimated1RM) {
              ytdDataMap.set(sessionDate, { 
                weight: set.weight, 
                estimated1RM 
              });
            }
          }
        });
      });

      // Get heaviest lift for each rep range (1-5 reps)
      const heaviestLifts: { reps: number; weight: number; date: string }[] = [];
      for (let reps = 1; reps <= 5; reps++) {
        const liftsAtReps = setsByReps.get(reps) || [];
        if (liftsAtReps.length > 0) {
          const heaviest = liftsAtReps.reduce((max, lift) => 
            lift.weight > max.weight ? lift : max
          );
          heaviestLifts.push({ reps, ...heaviest });
        }
      }

      // Sort heaviest lifts by weight descending
      heaviestLifts.sort((a, b) => b.weight - a.weight);

      // Calculate overall estimated 1RM from best lift
      let estimated1RM = 0;
      setsByReps.forEach((lifts, reps) => {
        lifts.forEach(lift => {
          const est = calculateBrzycki1RM(lift.weight, reps);
          if (est > estimated1RM) estimated1RM = est;
        });
      });

      // Convert YTD data to array sorted by date
      const ytdData = Array.from(ytdDataMap.entries())
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      return {
        exerciseName,
        heaviestLifts: heaviestLifts.slice(0, 3), // Top 3 heaviest
        estimated1RM,
        ytdData
      };
    } catch (err) {
      console.error('Error fetching exercise PRs:', err);
      return null;
    }
  }, [user]);

  // Add a manual PR entry
  const addManualPR = useCallback(async (exerciseName: string, weight: number, reps: number): Promise<boolean> => {
    if (!supabase || !user) return false;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Create a strength log for today
      const { data: logData, error: logError } = await supabase
        .from('strength_logs')
        .insert({
          user_id: user.id,
          session_date: today,
          program_key: 'manual_pr',
          notes: 'Manual PR entry'
        })
        .select('id')
        .single();

      if (logError) throw logError;

      // Create the exercise entry
      const { data: exerciseData, error: exerciseError } = await supabase
        .from('strength_log_exercises')
        .insert({
          user_id: user.id,
          strength_log_id: logData.id,
          exercise_name: exerciseName,
          order_index: 0
        })
        .select('id')
        .single();

      if (exerciseError) throw exerciseError;

      // Create the set entry
      const { error: setError } = await supabase
        .from('strength_log_sets')
        .insert({
          user_id: user.id,
          strength_log_exercise_id: exerciseData.id,
          set_index: 0,
          weight,
          reps,
          is_complete: true
        });

      if (setError) throw setError;

      return true;
    } catch (err) {
      console.error('Error adding manual PR:', err);
      return false;
    }
  }, [user]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  return {
    exercises,
    loading,
    fetchExercises,
    fetchExercisePRs,
    addManualPR,
    calculateBrzycki1RM,
    calculate1RMPercentage
  };
}
