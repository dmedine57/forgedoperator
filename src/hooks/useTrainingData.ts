import { useState, useEffect, useCallback } from 'react';
import { supabase, TrainingBlock, Workout, WorkoutItem, WorkoutLog } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

// Seed data for "Strength Base (Upper/Lower)" block
const UPPER_A_EXERCISES = [
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7-8', rest_seconds: 180 },
  { name: 'Barbell Row', sets: 4, reps: '6-8', intensity: 'RPE 7-8', rest_seconds: 180 },
  { name: 'Overhead Press', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 120 },
  { name: 'Pull-ups', sets: 3, reps: '6-10', intensity: 'RPE 7-8', rest_seconds: 120 },
  { name: 'Dumbbell Curls', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 90 },
  { name: 'Tricep Pushdowns', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 90 },
];

const UPPER_B_EXERCISES = [
  { name: 'Incline Dumbbell Press', sets: 4, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 150 },
  { name: 'Cable Rows', sets: 4, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 150 },
  { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 120 },
  { name: 'Lat Pulldown', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 120 },
  { name: 'Hammer Curls', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 90 },
  { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 90 },
];

const LOWER_A_EXERCISES = [
  { name: 'Back Squat', sets: 4, reps: '5-6', intensity: 'RPE 7-8', rest_seconds: 180 },
  { name: 'Romanian Deadlift', sets: 4, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150 },
  { name: 'Leg Press', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 120 },
  { name: 'Leg Curl', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 90 },
  { name: 'Calf Raises', sets: 4, reps: '12-15', intensity: 'RPE 7', rest_seconds: 60 },
];

const LOWER_B_EXERCISES = [
  { name: 'Deadlift', sets: 4, reps: '4-6', intensity: 'RPE 7-8', rest_seconds: 180 },
  { name: 'Front Squat', sets: 3, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150 },
  { name: 'Walking Lunges', sets: 3, reps: '10-12 each', intensity: 'RPE 7', rest_seconds: 120 },
  { name: 'Hip Thrust', sets: 3, reps: '10-12', intensity: 'RPE 7', rest_seconds: 120 },
  { name: 'Leg Extension', sets: 3, reps: '12-15', intensity: 'RPE 7', rest_seconds: 90 },
  { name: 'Seated Calf Raises', sets: 4, reps: '12-15', intensity: 'RPE 7', rest_seconds: 60 },
];

const WORKOUT_TEMPLATES = [
  { day_index: 1, title: 'Lower A', exercises: LOWER_A_EXERCISES },
  { day_index: 2, title: 'Upper A', exercises: UPPER_A_EXERCISES },
  { day_index: 4, title: 'Lower B', exercises: LOWER_B_EXERCISES },
  { day_index: 5, title: 'Upper B', exercises: UPPER_B_EXERCISES },
];

export interface WorkoutWithItems extends Workout {
  items: WorkoutItem[];
}

export function useTrainingData() {
  const { user } = useAuth();
  const [trainingBlock, setTrainingBlock] = useState<TrainingBlock | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          rest_seconds: ex.rest_seconds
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
    refetch: fetchTrainingData
  };
}
