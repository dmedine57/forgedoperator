import { useState, useEffect, useCallback } from 'react';
import { supabase, TrainingBlock, Workout, WorkoutItem, WorkoutLog } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

// Seed data for "Strength Base (Upper/Lower)" block
// Lower A - Monday
const LOWER_A_EXERCISES = [
  { name: 'Back Squat', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'No barbell: goblet squat or leg press.' },
  { name: 'Romanian Deadlift', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: 'DB RDL ok.' },
  { name: 'Walking Lunge', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Leg Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: 'Band curl ok.' },
  { name: 'Calf Raise', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  { name: 'Core Circuit', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + dead bug 10/side + side plank 30s/side.' },
];

// Upper A - Tuesday
const UPPER_A_EXERCISES = [
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'DB bench ok.' },
  { name: 'Pull-ups / Lat Pulldown', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'DB Incline Press', sets: 3, reps: '8-10', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Row (cable or DB)', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Arms Superset', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl + triceps pressdown.' },
];

// Lower B - Thursday
const LOWER_B_EXERCISES = [
  { name: 'Deadlift (or Trap Bar)', sets: 4, reps: '4-6', intensity: 'RPE 7-8', rest_seconds: 180, notes: 'If new to deadlift: trap bar or RDL.' },
  { name: 'Front Squat or Leg Press', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Hip Thrust', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Split Squat', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Hamstring Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Hanging knee raise 10 + pallof press 12/side.' },
];

// Upper B - Friday
const UPPER_B_EXERCISES = [
  { name: 'Overhead Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Barbell Row', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Dips or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null },
  { name: 'Chest-supported Row', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Face Pulls', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Arms Finisher', sets: 2, reps: '12-15', intensity: 'burn', rest_seconds: 60, notes: 'Hammer curl + overhead triceps extension.' },
];

// Day indices: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
const WORKOUT_TEMPLATES = [
  { day_index: 1, title: 'Lower A', exercises: LOWER_A_EXERCISES },
  { day_index: 2, title: 'Upper A', exercises: UPPER_A_EXERCISES },
  { day_index: 4, title: 'Lower B', exercises: LOWER_B_EXERCISES },
  { day_index: 5, title: 'Upper B', exercises: UPPER_B_EXERCISES },
];

export interface WorkoutWithItems extends Workout {
  items: WorkoutItem[];
}

export interface DeloadInfo {
  isDeloadWeek: boolean;
  currentWeek: number;
  deloadWeek: number;
  deloadEnabled: boolean;
}

// Calculate current week number from start date
export function calculateCurrentWeek(startDate: string | null, totalWeeks: number): number {
  if (!startDate) return 1;
  
  const start = new Date(startDate);
  const today = new Date();
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const weekNumber = Math.floor(diffDays / 7) + 1;
  
  // Clamp to 1..totalWeeks
  return Math.max(1, Math.min(weekNumber, totalWeeks));
}

// Calculate deload-adjusted sets (40% reduction, min 1)
export function getDeloadSets(originalSets: number): number {
  return Math.max(1, Math.round(originalSets * 0.6));
}

// Calculate deload-adjusted weight (10% reduction, rounded up to next 5)
export function getDeloadWeight(originalWeight: number): number {
  const reduced = originalWeight * 0.9;
  return Math.ceil(reduced / 5) * 5;
}

// DEV-only week override (stored in memory, not DB)
let devWeekOverride: number | null = null;

export function setDevWeekOverride(week: number | null) {
  devWeekOverride = week;
}

export function getDevWeekOverride(): number | null {
  return devWeekOverride;
}

export function useTrainingData() {
  const { user } = useAuth();
  const [trainingBlock, setTrainingBlock] = useState<TrainingBlock | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weekOverride, setWeekOverride] = useState<number | null>(devWeekOverride);

  // Calculate deload info from training block
  const getDeloadInfo = useCallback((): DeloadInfo => {
    if (!trainingBlock) {
      return { isDeloadWeek: false, currentWeek: 1, deloadWeek: 4, deloadEnabled: true };
    }
    
    // Use override if set, otherwise calculate from date
    const currentWeek = weekOverride !== null 
      ? Math.max(1, Math.min(weekOverride, trainingBlock.weeks))
      : calculateCurrentWeek(trainingBlock.start_date, trainingBlock.weeks);
    const isDeloadWeek = trainingBlock.deload_enabled && currentWeek === trainingBlock.deload_week;
    
    return {
      isDeloadWeek,
      currentWeek,
      deloadWeek: trainingBlock.deload_week,
      deloadEnabled: trainingBlock.deload_enabled
    };
  }, [trainingBlock, weekOverride]);

  // Set week override (DEV only)
  const setTestWeekOverride = useCallback((week: number | null) => {
    setWeekOverride(week);
    setDevWeekOverride(week);
  }, []);

  const updateDeloadSettings = async (deloadEnabled: boolean, deloadWeek: number) => {
    if (!supabase || !user || !trainingBlock) return { error: new Error('Not authenticated or no block') };

    const { error } = await supabase
      .from('training_blocks')
      .update({ deload_enabled: deloadEnabled, deload_week: deloadWeek })
      .eq('id', trainingBlock.id);

    if (!error) {
      setTrainingBlock(prev => prev ? { ...prev, deload_enabled: deloadEnabled, deload_week: deloadWeek } : null);
    }

    return { error };
  };

  const fetchTrainingData = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    try {
      // Fetch user's training blocks
      const { data: blocks, error: blocksError } = await supabase
        .from('training_blocks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (blocksError) throw blocksError;

      if (blocks && blocks.length > 0) {
        setTrainingBlock(blocks[0]);
        
        // Fetch workouts for this block
        const { data: workoutData, error: workoutsError } = await supabase
          .from('workouts')
          .select('*')
          .eq('block_id', blocks[0].id)
          .order('day_index', { ascending: true });

        if (workoutsError) throw workoutsError;

        if (workoutData && workoutData.length > 0) {
          // Fetch items for all workouts
          const { data: itemsData, error: itemsError } = await supabase
            .from('workout_items')
            .select('*')
            .in('workout_id', workoutData.map(w => w.id))
            .order('order_index', { ascending: true });

          if (itemsError) throw itemsError;

          const workoutsWithItems: WorkoutWithItems[] = workoutData.map(workout => ({
            ...workout,
            items: (itemsData || []).filter(item => item.workout_id === workout.id)
          }));

          setWorkouts(workoutsWithItems);
        }
      } else {
        // No training block exists - create one
        await createInitialTrainingBlock();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch training data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createInitialTrainingBlock = async () => {
    if (!supabase || !user) return;

    try {
      // Get start of current week (Sunday)
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const startDateStr = weekStart.toISOString().split('T')[0];

      // Create training block
      const { data: block, error: blockError } = await supabase
        .from('training_blocks')
        .insert({
          user_id: user.id,
          modality: 'lift',
          title: 'Strength Base (Upper/Lower)',
          start_date: startDateStr,
          weeks: 4
        })
        .select()
        .single();

      if (blockError) throw blockError;

      setTrainingBlock(block);

      // Create workouts and items
      const createdWorkouts: WorkoutWithItems[] = [];

      for (const template of WORKOUT_TEMPLATES) {
        const { data: workout, error: workoutError } = await supabase
          .from('workouts')
          .insert({
            block_id: block.id,
            user_id: user.id,
            day_index: template.day_index,
            title: template.title
          })
          .select()
          .single();

        if (workoutError) throw workoutError;

        // Insert exercises
        const itemsToInsert = template.exercises.map((ex, index) => ({
          workout_id: workout.id,
          user_id: user.id,
          order_index: index,
          item_type: 'exercise',
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          intensity: ex.intensity,
          rest_seconds: ex.rest_seconds,
          notes: ex.notes
        }));

        const { data: items, error: itemsError } = await supabase
          .from('workout_items')
          .insert(itemsToInsert)
          .select();

        if (itemsError) throw itemsError;

        createdWorkouts.push({
          ...workout,
          items: items || []
        });
      }

      setWorkouts(createdWorkouts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create training block');
    }
  };

  const getWorkoutForDay = (dayIndex: number): WorkoutWithItems | null => {
    return workouts.find(w => w.day_index === dayIndex) || null;
  };

  const logWorkoutCompletion = async (workoutId: string, rpe?: number, notes?: string) => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    const { data, error } = await supabase
      .from('workout_logs')
      .insert({
        workout_id: workoutId,
        user_id: user.id,
        rpe,
        notes
      })
      .select()
      .single();

    return { data, error };
  };

  const getWorkoutLogs = async (workoutId: string): Promise<WorkoutLog[]> => {
    if (!supabase || !user) return [];

    const { data, error } = await supabase
      .from('workout_logs')
      .select('*')
      .eq('workout_id', workoutId)
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (error) {
      console.error('Error fetching workout logs:', error);
      return [];
    }

    return data || [];
  };

  const resetTrainingData = async () => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    try {
      // Delete in order: logs, items, workouts, blocks (foreign key constraints)
      await supabase.from('workout_logs').delete().eq('user_id', user.id);
      await supabase.from('workout_items').delete().eq('user_id', user.id);
      await supabase.from('workouts').delete().eq('user_id', user.id);
      await supabase.from('training_blocks').delete().eq('user_id', user.id);

      setTrainingBlock(null);
      setWorkouts([]);
      
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Failed to reset training data') };
    }
  };

  useEffect(() => {
    fetchTrainingData();
  }, [fetchTrainingData]);

  return {
    trainingBlock,
    workouts,
    loading,
    error,
    getWorkoutForDay,
    logWorkoutCompletion,
    getWorkoutLogs,
    resetTrainingData,
    refetch: fetchTrainingData,
    getDeloadInfo,
    updateDeloadSettings,
    weekOverride,
    setTestWeekOverride
  };
}
