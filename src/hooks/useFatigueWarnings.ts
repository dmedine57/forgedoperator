import { useMemo } from 'react';
import { useTrainingData } from './useTrainingData';
import { useRunningData } from './useRunningData';
import { useCyclingData } from './useCyclingData';
import { useCrossFitData } from './useCrossFitData';
import { RUN_TEMPLATES, RunSessionType } from '@/lib/runTemplates';
import { BIKE_TEMPLATES, BikeSessionType } from '@/lib/cyclingTemplates';
import { CrossFitPlanKey } from '@/lib/crossfitTemplates';

/**
 * Tuned fatigue weights reflecting physiological load differences
 */
const STRAIN_WEIGHTS = {
  // Lifting (base weights)
  lift_upper: 2.0,
  lift_lower: 2.5,
  lift_full_body: 3.0,
  lift_peak_bonus: 0.5, // Add during peak variant
  
  // Running
  easy_run: 1.5,
  intervals: 2.5,
  long_run: 3.0,
  // Time Trials
  assessment_1mi: 3.5,
  assessment_2mi: 3.5,
  assessment_3mi: 3.5,
  tt_5k: 3.5,
  tt_10k: 3.5,
  tt_half: 3.5,
  
  // Cycling
  endurance_ride: 1.5,
  tempo_ride: 2.0,
  intervals_ride: 2.5,
  quality_ride: 2.5,
  threshold_ride: 2.5,
  long_ride: 3.0,
  bike_tt_20min: 3.5,
  bike_tt_40k: 3.5,
  bike_century_event: 3.5,
  bike_sportive_50mi: 3.5,
  
  // CrossFit (by variant)
  crossfit_base_camp_v1: 3.0,       // Variant A
  crossfit_forge_fire_v1: 3.5,      // Variant B
  crossfit_operator_engine_v1: 4.0, // Variant C
  crossfit_peak_test_v1: 4.5,       // Variant D
};

/**
 * Stack penalties for combined modalities
 */
const STACK_PENALTIES = {
  crossfit_any_modality: 1.0,       // CrossFit + any other modality same day
  crossfit_within_48h: 0.5,         // 2 CrossFit sessions within 48h (on second)
  crossfit_lower_within_24h: 0.75,  // CrossFit + Lower Lift within 24h
};

/**
 * Fatigue decay rates per day (for rolling calculations)
 */
const DECAY_RATES = {
  lifting: 1.0,
  running: 0.8,
  cycling: 0.9,
  crossfit: 0.7,
};

/**
 * Get modality category for a session type
 */
function getModality(sessionType: string): 'lifting' | 'running' | 'cycling' | 'crossfit' {
  if (sessionType.startsWith('lift_')) return 'lifting';
  if (sessionType.startsWith('crossfit_') || sessionType.startsWith('cf_')) return 'crossfit';
  if (sessionType.includes('run') || sessionType.includes('intervals') && !sessionType.includes('ride')) return 'running';
  if (sessionType.includes('ride') || sessionType.includes('bike') || sessionType.includes('endurance')) return 'cycling';
  // Default by keyword check
  if (['easy_run', 'long_run', 'assessment_1mi', 'assessment_2mi', 'assessment_3mi', 'tt_5k', 'tt_10k', 'tt_half'].includes(sessionType)) return 'running';
  return 'lifting';
}

export interface DayStrain {
  dayIndex: number;
  dayName: string;
  totalStrain: number;
  contributors: Array<{
    type: string;
    label: string;
    strain: number;
    modality: 'lifting' | 'running' | 'cycling' | 'crossfit';
  }>;
  hasCrossFit: boolean;
  hasLowerLift: boolean;
}

export interface FatigueWarning {
  type: 'high_load_day' | 'fatigue_risk' | 'accumulated_fatigue' | 'stack_penalty';
  severity: 'warning' | 'alert' | 'critical';
  title: string;
  message: string;
  threshold: number;
  actual: number;
  days: number; // Rolling window (1, 2, or 3)
  contributors: Array<{
    type: string;
    label: string;
    strain: number;
    dayName?: string;
  }>;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Determine if an exercise is lower or upper body based on name
 */
function isLowerBodyExercise(name: string): boolean {
  const lowerKeywords = ['squat', 'deadlift', 'rdl', 'leg press', 'lunge', 'split squat', 'hip thrust', 'hamstring', 'calf', 'leg curl', 'leg extension'];
  const nameLower = name.toLowerCase();
  return lowerKeywords.some(kw => nameLower.includes(kw));
}

/**
 * Determine if workout is full body (has both upper and lower exercises)
 */
function isFullBodyWorkout(items: Array<{ name?: string }> | undefined): boolean {
  if (!items) return false;
  const hasLower = items.some(item => item.name && isLowerBodyExercise(item.name));
  const hasUpper = items.some(item => item.name && !isLowerBodyExercise(item.name));
  return hasLower && hasUpper;
}

/**
 * Hook to calculate fatigue warnings based on scheduled missions
 */
export function useFatigueWarnings() {
  const { workouts, trainingBlock } = useTrainingData();
  const { runPlanEnabled, isRunDay, getRunSessionForDayIndex, liftPlanEnabled } = useRunningData();
  const { bikePlanEnabled, isBikeDay, getBikeSessionForDayIndex } = useCyclingData();
  const { crossfitPlanEnabled, isCrossFitDay, planKey: crossfitPlanKey } = useCrossFitData();
  
  const trainingDays = trainingBlock?.training_days || [];
  const isPeakVariant = trainingBlock?.variant_cycle === 3; // D variant for lifting

  /**
   * Calculate strain for a specific day with decay applied for rolling windows
   */
  const getDayStrain = useMemo(() => {
    return (dayIndex: number, daysAgo: number = 0): DayStrain => {
      const contributors: DayStrain['contributors'] = [];
      let hasCrossFit = false;
      let hasLowerLift = false;
      
      // Check for lifting workout
      if (liftPlanEnabled) {
        const workout = workouts.find(w => w.day_index === dayIndex);
        if (workout) {
          const isFullBody = isFullBodyWorkout(workout.items);
          const hasLowerExercises = workout.items?.some(item => 
            item.name && isLowerBodyExercise(item.name)
          );
          
          let liftType: keyof typeof STRAIN_WEIGHTS;
          let label: string;
          
          if (isFullBody) {
            liftType = 'lift_full_body';
            label = 'Full Body Lift';
          } else if (hasLowerExercises) {
            liftType = 'lift_lower';
            label = 'Lower Body Lift';
            hasLowerLift = true;
          } else {
            liftType = 'lift_upper';
            label = 'Upper Body Lift';
          }
          
          let strain = STRAIN_WEIGHTS[liftType];
          
          // Add peak variant bonus
          if (isPeakVariant) {
            strain += STRAIN_WEIGHTS.lift_peak_bonus;
          }
          
          // Apply decay for days ago
          if (daysAgo > 0) {
            strain = Math.max(0, strain - (DECAY_RATES.lifting * daysAgo));
          }
          
          contributors.push({
            type: liftType,
            label,
            strain,
            modality: 'lifting',
          });
        }
      }
      
      // Check for CrossFit session
      if (crossfitPlanEnabled && isCrossFitDay(dayIndex)) {
        hasCrossFit = true;
        const cfKey = crossfitPlanKey as keyof typeof STRAIN_WEIGHTS;
        let strain = STRAIN_WEIGHTS[cfKey] || 3.0;
        
        // Apply decay for days ago
        if (daysAgo > 0) {
          strain = Math.max(0, strain - (DECAY_RATES.crossfit * daysAgo));
        }
        
        contributors.push({
          type: crossfitPlanKey,
          label: 'CrossFit Mission',
          strain,
          modality: 'crossfit',
        });
      }
      
      // Check for run session
      if (runPlanEnabled && isRunDay(dayIndex)) {
        const sessionType = getRunSessionForDayIndex(dayIndex);
        if (sessionType && STRAIN_WEIGHTS[sessionType as keyof typeof STRAIN_WEIGHTS]) {
          const template = RUN_TEMPLATES[sessionType];
          let strain = STRAIN_WEIGHTS[sessionType as keyof typeof STRAIN_WEIGHTS];
          
          // Apply decay for days ago
          if (daysAgo > 0) {
            strain = Math.max(0, strain - (DECAY_RATES.running * daysAgo));
          }
          
          contributors.push({
            type: sessionType,
            label: template?.title || sessionType,
            strain,
            modality: 'running',
          });
        }
      }
      
      // Check for bike session
      if (bikePlanEnabled && isBikeDay(dayIndex)) {
        const bikeInfo = getBikeSessionForDayIndex(dayIndex);
        const sessionType = bikeInfo?.sessionType;
        if (sessionType && STRAIN_WEIGHTS[sessionType as keyof typeof STRAIN_WEIGHTS]) {
          const template = BIKE_TEMPLATES[sessionType];
          let strain = STRAIN_WEIGHTS[sessionType as keyof typeof STRAIN_WEIGHTS];
          
          // Apply decay for days ago
          if (daysAgo > 0) {
            strain = Math.max(0, strain - (DECAY_RATES.cycling * daysAgo));
          }
          
          contributors.push({
            type: sessionType,
            label: template?.title || sessionType,
            strain,
            modality: 'cycling',
          });
        }
      }
      
      // Calculate base total
      let totalStrain = contributors.reduce((sum, c) => sum + c.strain, 0);
      
      // Apply stack penalties (only for current day, not decayed days)
      if (daysAgo === 0) {
        // CrossFit + any other modality same day
        if (hasCrossFit && contributors.length > 1) {
          totalStrain += STACK_PENALTIES.crossfit_any_modality;
        }
        
        // CrossFit + Lower Lift same day (additional penalty)
        if (hasCrossFit && hasLowerLift) {
          totalStrain += STACK_PENALTIES.crossfit_lower_within_24h;
        }
      }
      
      return {
        dayIndex,
        dayName: DAY_NAMES[dayIndex],
        totalStrain,
        contributors,
        hasCrossFit,
        hasLowerLift,
      };
    };
  }, [workouts, liftPlanEnabled, isPeakVariant, runPlanEnabled, isRunDay, getRunSessionForDayIndex, bikePlanEnabled, isBikeDay, getBikeSessionForDayIndex, crossfitPlanEnabled, isCrossFitDay, crossfitPlanKey]);

  /**
   * Get strain for multiple consecutive days (rolling window) with decay
   */
  const getRollingStrain = useMemo(() => {
    return (startDayIndex: number, windowSize: number): { 
      total: number; 
      days: DayStrain[];
      crossfitWithin48h: boolean;
    } => {
      const days: DayStrain[] = [];
      let total = 0;
      let crossfitCount = 0;
      let crossfitWithin48h = false;
      
      for (let i = 0; i < windowSize; i++) {
        const dayIndex = (startDayIndex - i + 7) % 7; // Go backwards, wrap around week
        const dayStrain = getDayStrain(dayIndex, i); // Apply decay based on days ago
        days.push(dayStrain);
        total += dayStrain.totalStrain;
        
        // Track CrossFit sessions for 48h penalty
        if (dayStrain.hasCrossFit) {
          crossfitCount++;
        }
      }
      
      // Apply CrossFit within 48h penalty
      if (windowSize >= 2 && crossfitCount >= 2) {
        crossfitWithin48h = true;
        total += STACK_PENALTIES.crossfit_within_48h;
      }
      
      // Check for CrossFit + Lower Lift within 24h (adjacent days)
      if (windowSize >= 2) {
        const yesterday = days[1]; // Previous day
        const today = days[0]; // Current day
        
        if ((yesterday?.hasCrossFit && today?.hasLowerLift) || 
            (today?.hasCrossFit && yesterday?.hasLowerLift)) {
          total += STACK_PENALTIES.crossfit_lower_within_24h;
        }
      }
      
      return { total, days, crossfitWithin48h };
    };
  }, [getDayStrain]);

  /**
   * Get all warnings for a specific day
   */
  const getWarningsForDay = useMemo(() => {
    return (dayIndex: number): FatigueWarning[] => {
      const warnings: FatigueWarning[] = [];
      
      // Check same-day (score >= 6)
      const today = getDayStrain(dayIndex, 0);
      if (today.totalStrain >= 6) {
        warnings.push({
          type: 'high_load_day',
          severity: 'warning',
          title: 'HIGH LOAD DAY',
          message: 'Consider reducing intensity on one session.',
          threshold: 6,
          actual: today.totalStrain,
          days: 1,
          contributors: today.contributors.map(c => ({ ...c })),
        });
      }
      
      // Check 2-day rolling sum (>= 10)
      const twoDay = getRollingStrain(dayIndex, 2);
      if (twoDay.total >= 10) {
        const allContributors = twoDay.days.flatMap(d => 
          d.contributors.map(c => ({ ...c, dayName: d.dayName }))
        );
        warnings.push({
          type: 'fatigue_risk',
          severity: 'alert',
          title: 'FATIGUE RISK',
          message: twoDay.crossfitWithin48h 
            ? 'High consecutive load + multiple CrossFit sessions. Prioritize recovery.'
            : 'Prioritize recovery. High consecutive load detected.',
          threshold: 10,
          actual: twoDay.total,
          days: 2,
          contributors: allContributors,
        });
      }
      
      // Check 3-day rolling sum (>= 14)
      const threeDay = getRollingStrain(dayIndex, 3);
      if (threeDay.total >= 14) {
        const allContributors = threeDay.days.flatMap(d => 
          d.contributors.map(c => ({ ...c, dayName: d.dayName }))
        );
        warnings.push({
          type: 'accumulated_fatigue',
          severity: 'critical',
          title: 'ACCUMULATED FATIGUE',
          message: 'Adjust training before performance drops.',
          threshold: 14,
          actual: threeDay.total,
          days: 3,
          contributors: allContributors,
        });
      }
      
      return warnings;
    };
  }, [getDayStrain, getRollingStrain]);

  /**
   * Get the most severe warning for a day (for display priority)
   */
  const getMostSevereWarning = useMemo(() => {
    return (dayIndex: number): FatigueWarning | null => {
      const warnings = getWarningsForDay(dayIndex);
      if (warnings.length === 0) return null;
      
      // Priority: accumulated_fatigue > fatigue_risk > high_load_day
      const critical = warnings.find(w => w.type === 'accumulated_fatigue');
      if (critical) return critical;
      
      const alert = warnings.find(w => w.type === 'fatigue_risk');
      if (alert) return alert;
      
      return warnings[0];
    };
  }, [getWarningsForDay]);

  /**
   * Check if any day in the week has warnings
   */
  const getWeekWarnings = useMemo(() => {
    return (): Map<number, FatigueWarning | null> => {
      const weekWarnings = new Map<number, FatigueWarning | null>();
      for (let i = 0; i < 7; i++) {
        weekWarnings.set(i, getMostSevereWarning(i));
      }
      return weekWarnings;
    };
  }, [getMostSevereWarning]);

  return {
    getDayStrain,
    getRollingStrain,
    getWarningsForDay,
    getMostSevereWarning,
    getWeekWarnings,
  };
}
