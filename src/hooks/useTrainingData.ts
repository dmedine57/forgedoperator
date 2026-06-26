import { useState, useEffect, useCallback } from 'react';
import { 
  supabase, 
  TrainingBlock, 
  Workout, 
  WorkoutItem, 
  WorkoutLog,
  TrainingPhase,
  getTrainingPhase,
  getPhaseVariantCycle,
  isTransitionDeload,
  getPhaseInfo
} from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { 
  TemplateKey, 
  PROGRAM_TEMPLATES, 
  WORKOUT_TEMPLATES, 
  DEFAULT_TRAINING_DAYS,
  getWorkoutLabels,
  resolveExerciseVariants,
  getWorkoutTemplatesForBlock
} from '@/lib/programTemplates';

export interface WorkoutWithItems extends Workout {
  items: WorkoutItem[];
}

export interface DeloadInfo {
  isDeloadWeek: boolean;
  isTransitionDeload: boolean; // Pre-peak or post-peak deload
  currentWeek: number;
  deloadWeek: number;
  deloadEnabled: boolean;
  phase: TrainingPhase;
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

// Calculate end_date from start_date + (weeks * 7 - 1 day)
export function calculateEndDate(startDate: string, weeks: number): string {
  const start = new Date(startDate);
  const end = new Date(start);
  end.setDate(start.getDate() + (weeks * 7) - 1);
  return end.toISOString().split('T')[0];
}

// Get next Monday from a given date
export function getNextMonday(fromDate: Date = new Date()): string {
  const date = new Date(fromDate);
  const day = date.getDay();
  const daysUntilMonday = day === 0 ? 1 : (8 - day);
  date.setDate(date.getDate() + daysUntilMonday);
  return date.toISOString().split('T')[0];
}

// Check if block is past its end date
export function isBlockCompleted(endDate: string | null): boolean {
  if (!endDate) return false;
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today > end;
}

// Calculate deload-adjusted sets (40% reduction for standard, 25% for transition, min 1)
export function getDeloadSets(originalSets: number, isTransitionDeload: boolean = false): number {
  const multiplier = isTransitionDeload ? 0.75 : 0.6; // 25% vs 40% reduction
  return Math.max(1, Math.round(originalSets * multiplier));
}

// Calculate deload-adjusted weight (10% reduction for standard, 12% for transition, rounded up to next 5)
export function getDeloadWeight(originalWeight: number, isTransitionDeload: boolean = false): number {
  const multiplier = isTransitionDeload ? 0.88 : 0.9; // 12% vs 10% reduction
  const reduced = originalWeight * multiplier;
  return Math.ceil(reduced / 5) * 5;
}

// Get deload RPE cap (7 for transition deloads)
export function getDeloadRpeCap(isTransitionDeload: boolean): number | null {
  return isTransitionDeload ? 7 : null;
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
  const [completedWorkoutIds, setCompletedWorkoutIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weekOverride, setWeekOverride] = useState<number | null>(devWeekOverride);
  const [newBlockBanner, setNewBlockBanner] = useState(false);
  const [variantUpdateBanner, setVariantUpdateBanner] = useState(false);

  // Calculate deload info from training block
  const getDeloadInfo = useCallback((): DeloadInfo => {
    if (!trainingBlock) {
      return { 
        isDeloadWeek: false, 
        isTransitionDeload: false,
        currentWeek: 1, 
        deloadWeek: 4, 
        deloadEnabled: true,
        phase: 'base_a'
      };
    }
    
    // Use override if set, otherwise calculate from date
    const currentWeek = weekOverride !== null 
      ? Math.max(1, Math.min(weekOverride, trainingBlock.weeks))
      : calculateCurrentWeek(trainingBlock.start_date, trainingBlock.weeks);
    
    // Calculate training phase based on block sequence
    const phase = getTrainingPhase(trainingBlock.block_sequence || 0, currentWeek);
    const phaseIsTransition = isTransitionDeload(phase);

    // Standard deload (week 4 of each block)
    const standardDeload = trainingBlock.deload_enabled && currentWeek === trainingBlock.deload_week;

    // Transition-deload phases (pre/post peak) previously flagged every week of the
    // 4-week block as a deload, which left users feeling stuck. Only apply the deload
    // on the actual deload week — the phase still drives variant selection separately.
    const isDeloadWeek = standardDeload;
    const transitionDeload = phaseIsTransition && standardDeload;
    
    return {
      isDeloadWeek,
      isTransitionDeload: transitionDeload,
      currentWeek,
      deloadWeek: trainingBlock.deload_week,
      deloadEnabled: trainingBlock.deload_enabled,
      phase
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

  // Update variant cycle for manual variant selection.
  // Resets the block to week 1 starting next Monday and re-aligns block_sequence
  // so the training phase matches the chosen variant (clears any pre/post-peak
  // deload labeling and gets users out of a stale deload state).
  const updateVariantCycle = async (newVariant: number) => {
    if (!supabase || !user || !trainingBlock) return { error: new Error('Not authenticated or no block') };

    // Variant -> base position in the 10-block phase cycle
    // 0=base_a, 1=base_b, 2=base_c, 3=peak
    const variantToBaseSeq: Record<number, number> = { 0: 0, 1: 2, 2: 4, 3: 7 };
    const baseSeq = variantToBaseSeq[newVariant] ?? 0;
    const currentSeq = trainingBlock.block_sequence || 0;
    const currentCycle = Math.floor(currentSeq / 10);
    // Keep monotonic: stay in current cycle if the aligned seq is ahead, else bump a cycle
    let newSequence = currentCycle * 10 + baseSeq;
    if (newSequence <= currentSeq) newSequence += 10;

    const newStart = getNextMonday();
    const newEnd = calculateEndDate(newStart, trainingBlock.weeks || 4);

    const { error } = await supabase
      .from('training_blocks')
      .update({
        variant_cycle: newVariant,
        block_sequence: newSequence,
        start_date: newStart,
        end_date: newEnd,
      })
      .eq('id', trainingBlock.id);

    if (!error) {
      setTrainingBlock(prev => prev ? {
        ...prev,
        variant_cycle: newVariant,
        block_sequence: newSequence,
        start_date: newStart,
        end_date: newEnd,
      } : null);
    }

    return { error };
  };

  // Update training days and reassign workouts
  const updateTrainingDays = async (newDays: number[]) => {
    if (!supabase || !user || !trainingBlock) return { error: new Error('Not authenticated or no block') };

    // Get workout labels based on current template
    const templateKey = (trainingBlock.template_key || 'ul_4') as TemplateKey;
    const workoutLabels = getWorkoutLabels(templateKey);

    // Update training_blocks.training_days
    const { error: blockError } = await supabase
      .from('training_blocks')
      .update({ training_days: newDays })
      .eq('id', trainingBlock.id);

    if (blockError) return { error: blockError };

    // Reassign existing workouts by title mapping
    const titleToNewDayIndex: Record<string, number> = {};
    workoutLabels.forEach((label, i) => {
      titleToNewDayIndex[label] = newDays[i];
    });

    for (const workout of workouts) {
      const newDayIndex = titleToNewDayIndex[workout.title || ''];
      if (newDayIndex !== undefined && newDayIndex !== workout.day_index) {
        await supabase
          .from('workouts')
          .update({ day_index: newDayIndex })
          .eq('id', workout.id);
      }
    }

    // Update local state
    setTrainingBlock(prev => prev ? { ...prev, training_days: newDays } : null);
    setWorkouts(prev => prev.map(w => {
      const newDayIndex = titleToNewDayIndex[w.title || ''];
      return newDayIndex !== undefined ? { ...w, day_index: newDayIndex } : w;
    }));

    return { error: null };
  };

  // Create a new training block (for rollover or initial)
  const createTrainingBlock = async (
    templateKey: TemplateKey = 'ul_4',
    trainingDays?: number[],
    startDate?: string,
    blockSequence: number = 1,
    variantCycle: number = 0
  ) => {
    if (!supabase || !user) return null;

    try {
      const template = PROGRAM_TEMPLATES[templateKey];

      // Beachin (af_4) alternates phases per user. Count COMPLETED prior af_4 blocks to pick phase.
      // 1st block → Phase 1, 2nd → Phase 2, 3rd → Phase 1, etc.
      let afPhase: 1 | 2 = 1;
      if (templateKey === 'af_4') {
        const { count: priorAfCount } = await supabase
          .from('training_blocks')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('template_key', 'af_4')
          .eq('status', 'completed');
        afPhase = ((priorAfCount || 0) % 2 === 0) ? 1 : 2;
      }

      const workoutTemplates = getWorkoutTemplatesForBlock(templateKey, afPhase);
      const days = trainingDays || DEFAULT_TRAINING_DAYS[templateKey];

      // Use provided start date or get next Monday
      const blockStartDate = startDate || getNextMonday();
      const endDate = calculateEndDate(blockStartDate, 4);


      // Create training block with variant tracking
      const { data: block, error: blockError } = await supabase
        .from('training_blocks')
        .insert({
          user_id: user.id,
          modality: 'lift',
          title: template.title,
          start_date: blockStartDate,
          end_date: endDate,
          weeks: 4,
          training_days: days,
          status: 'active',
          template_key: templateKey,
          variant_cycle: variantCycle,
          block_sequence: blockSequence
        })
        .select()
        .single();

      if (blockError) throw blockError;

      // Create workouts using training_days mapping with resolved variants
      const createdWorkouts: WorkoutWithItems[] = [];

      for (let i = 0; i < workoutTemplates.length; i++) {
        const wTemplate = workoutTemplates[i];
        const dayIndex = days[i];

        const { data: workout, error: workoutError } = await supabase
          .from('workouts')
          .insert({
            block_id: block.id,
            user_id: user.id,
            day_index: dayIndex,
            title: wTemplate.title
          })
          .select()
          .single();

        if (workoutError) throw workoutError;

        // Resolve exercise variants based on variant cycle
        const resolvedExercises = resolveExerciseVariants(wTemplate.exercises, variantCycle);

        // Insert exercises with resolved variants
        const itemsToInsert = resolvedExercises.map((ex, index) => ({
          workout_id: workout.id,
          user_id: user.id,
          order_index: index,
          item_type: ex.item_type || 'exercise',
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          intensity: ex.intensity,
          rest_seconds: ex.rest_seconds,
          notes: ex.notes,
          slot_key: ex.slot_key || null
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

      return { block, workouts: createdWorkouts };
    } catch (err) {
      console.error('Error creating training block:', err);
      return null;
    }
  };

  // Handle block rollover with phase-based variant rotation
  const handleBlockRollover = async (completedBlock: TrainingBlock) => {
    if (!supabase || !user) return null;

    // Mark old block as completed
    await supabase
      .from('training_blocks')
      .update({ status: 'completed' })
      .eq('id', completedBlock.id);

    // Calculate new block sequence
    const newBlockSequence = (completedBlock.block_sequence || 1) + 1;
    
    // Get the new phase and calculate variant cycle from it
    const newPhase = getTrainingPhase(newBlockSequence, 1);
    const newVariantCycle = getPhaseVariantCycle(newPhase);
    
    // Determine if we should show the variant update banner
    const oldPhase = getTrainingPhase(completedBlock.block_sequence || 0, 1);
    const phaseChanged = oldPhase !== newPhase;

    // Create new block with same template_key and training_days, starting next Monday
    const templateKey = (completedBlock.template_key || 'ul_4') as TemplateKey;
    const trainingDays = completedBlock.training_days || DEFAULT_TRAINING_DAYS[templateKey];
    
    const result = await createTrainingBlock(
      templateKey,
      trainingDays,
      getNextMonday(),
      newBlockSequence,
      newVariantCycle
    );

    if (result) {
      setTrainingBlock(result.block);
      setWorkouts(result.workouts);
      setNewBlockBanner(true);
      
      // Show variant update banner if phase changed
      if (phaseChanged) {
        setVariantUpdateBanner(true);
        setTimeout(() => setVariantUpdateBanner(false), 7000);
      }
      
      // Auto-hide new block banner after 5 seconds
      setTimeout(() => setNewBlockBanner(false), 5000);
    }

    return result;
  };
  
  // Switch program template (creates new block)
  const switchProgram = async (newTemplateKey: TemplateKey, trainingDays: number[]) => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };

    // Get current block sequence and variant cycle to carry over
    const currentBlockSequence = trainingBlock?.block_sequence || 0;
    const currentVariantCycle = trainingBlock?.variant_cycle || 0;

    // Mark current block as completed if exists
    if (trainingBlock) {
      await supabase
        .from('training_blocks')
        .update({ status: 'completed' })
        .eq('id', trainingBlock.id);
    }

    // Create new block with new template (keep variant cycle)
    const result = await createTrainingBlock(
      newTemplateKey, 
      trainingDays, 
      getNextMonday(),
      currentBlockSequence + 1,
      currentVariantCycle
    );
    
    if (result) {
      setTrainingBlock(result.block);
      setWorkouts(result.workouts);
      return { error: null, block: result.block };
    }
    
    return { error: new Error('Failed to create new block') };
  };

  // Fetch completion status for workouts in the current week
  const fetchWeekCompletions = useCallback(async (workoutIds: string[]) => {
    if (!supabase || !user || workoutIds.length === 0) return;
    
    // Get start of current week (Sunday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - dayOfWeek);
    weekStart.setHours(0, 0, 0, 0);
    
    const { data: logs } = await supabase
      .from('workout_logs')
      .select('workout_id, completed_at')
      .eq('user_id', user.id)
      .in('workout_id', workoutIds)
      .gte('completed_at', weekStart.toISOString());
    
    if (logs) {
      const completedIds = new Set(logs.map(l => l.workout_id));
      setCompletedWorkoutIds(completedIds);
    }
  }, [user]);

  const fetchTrainingData = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    try {
      // Fetch active training block
      const { data: blocks, error: blocksError } = await supabase
        .from('training_blocks')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1);

      if (blocksError) throw blocksError;

      if (blocks && blocks.length > 0) {
        const block = blocks[0] as TrainingBlock;
        
        // Check if block needs rollover
        if (isBlockCompleted(block.end_date)) {
          await handleBlockRollover(block);
          return;
        }

        setTrainingBlock(block);
        
        // Fetch workouts for this block
        const { data: workoutData, error: workoutsError } = await supabase
          .from('workouts')
          .select('*')
          .eq('block_id', block.id)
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
          
          // Fetch completion status for this week's workouts
          await fetchWeekCompletions(workoutData.map(w => w.id));
        }
      } else {
        // No active training block - check for any completed ones or create new
        const { data: completedBlocks } = await supabase
          .from('training_blocks')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'completed')
          .order('created_at', { ascending: false })
          .limit(1);

        // Create initial block (use template_key and training_days from last completed block if available)
        const lastBlock = completedBlocks?.[0];
        const templateKey = (lastBlock?.template_key || 'ul_4') as TemplateKey;
        const lastDays = lastBlock?.training_days || DEFAULT_TRAINING_DAYS[templateKey];
        const lastBlockSequence = lastBlock?.block_sequence || 0;
        const lastVariantCycle = lastBlock?.variant_cycle || 0;
        
        const result = await createTrainingBlock(
          templateKey, 
          lastDays, 
          undefined,
          lastBlockSequence + 1,
          lastVariantCycle
        );
        
        if (result) {
          setTrainingBlock(result.block);
          setWorkouts(result.workouts);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch training data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getWorkoutForDay = (dayIndex: number): WorkoutWithItems | null => {
    return workouts.find(w => w.day_index === dayIndex) || null;
  };

  // Check if a workout is completed this week
  const isWorkoutCompleted = useCallback((workoutId: string): boolean => {
    return completedWorkoutIds.has(workoutId);
  }, [completedWorkoutIds]);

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
      // Clear ALL user-owned training artifacts so Week indicators reset cleanly.
      // Delete in order where FKs exist.
      await supabase.from('session_completions').delete().eq('user_id', user.id);

      // Modality logs (drive Week completion badges)
      await supabase.from('run_logs').delete().eq('user_id', user.id);
      await supabase.from('bike_logs').delete().eq('user_id', user.id);
      await supabase.from('crossfit_logs').delete().eq('user_id', user.id);
      await supabase.from('conditioning_logs').delete().eq('user_id', user.id);

      // Strength training structure/logs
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

  const dismissNewBlockBanner = () => setNewBlockBanner(false);
  const dismissVariantUpdateBanner = () => setVariantUpdateBanner(false);
  
  // Get current variant cycle for UI display - use stored variant_cycle from DB
  const getVariantCycle = (): number => {
    // Use the stored variant_cycle from the training block (allows manual override)
    return trainingBlock?.variant_cycle ?? 0;
  };
  
  // Get current training phase
  const getTrainingPhaseInfo = () => {
    const deloadInfo = getDeloadInfo();
    return getPhaseInfo(deloadInfo.phase);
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
    isWorkoutCompleted,
    logWorkoutCompletion,
    getWorkoutLogs,
    resetTrainingData,
    refetch: fetchTrainingData,
    getDeloadInfo,
    updateDeloadSettings,
    updateVariantCycle,
    weekOverride,
    switchProgram,
    setTestWeekOverride,
    updateTrainingDays,
    newBlockBanner,
    dismissNewBlockBanner,
    variantUpdateBanner,
    dismissVariantUpdateBanner,
    getVariantCycle,
    getTrainingPhaseInfo
  };
}
