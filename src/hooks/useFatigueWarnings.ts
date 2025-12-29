import { useMemo } from 'react';
import { useTrainingData } from './useTrainingData';
import { useRunningData } from './useRunningData';
import { useCyclingData } from './useCyclingData';
import { RUN_TEMPLATES, RunSessionType } from '@/lib/runTemplates';
import { BIKE_TEMPLATES, BikeSessionType } from '@/lib/cyclingTemplates';

/**
 * Strain scores for different mission types
 */
const STRAIN_SCORES = {
  // Lifting
  lift_lower: 3,
  lift_upper: 2,
  
  // Running
  easy_run: 1,
  intervals: 3,
  long_run: 3,
  
  // Assessments/Time Trials (high stress)
  assessment_1mi: 4,
  assessment_2mi: 4,
  assessment_3mi: 4,
  tt_5k: 4,
  tt_10k: 4,
  tt_half: 4,
  
  // Cycling
  endurance_ride: 2,
  intervals_ride: 3,
  quality_ride: 3,
  long_ride: 3,
  threshold_ride: 3,
  tempo_ride: 2,
  bike_tt_20min: 4,
  bike_tt_40k: 4,
  bike_century_event: 4,
  bike_sportive_50mi: 4,
};

export interface DayStrain {
  dayIndex: number;
  dayName: string;
  totalStrain: number;
  contributors: Array<{
    type: string;
    label: string;
    strain: number;
  }>;
}

export interface FatigueWarning {
  type: 'high_load_day' | 'fatigue_risk' | 'accumulated_fatigue';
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
 * Hook to calculate fatigue warnings based on scheduled missions
 */
export function useFatigueWarnings() {
  const { workouts, trainingBlock } = useTrainingData();
  const { runPlanEnabled, isRunDay, getRunSessionForDayIndex, liftPlanEnabled } = useRunningData();
  const { bikePlanEnabled, isBikeDay, getBikeSessionForDayIndex } = useCyclingData();
  
  const trainingDays = trainingBlock?.training_days || [];

  /**
   * Calculate strain for a specific day
   */
  const getDayStrain = useMemo(() => {
    return (dayIndex: number): DayStrain => {
      const contributors: DayStrain['contributors'] = [];
      
      // Check for lifting workout
      if (liftPlanEnabled) {
        const workout = workouts.find(w => w.day_index === dayIndex);
        if (workout) {
          // Determine if lower or upper based on workout items
          const hasLowerExercises = workout.items?.some(item => 
            item.name && isLowerBodyExercise(item.name)
          );
          
          const liftType = hasLowerExercises ? 'lift_lower' : 'lift_upper';
          const strain = STRAIN_SCORES[liftType];
          
          contributors.push({
            type: liftType,
            label: hasLowerExercises ? 'Lower Body Lift' : 'Upper Body Lift',
            strain,
          });
        }
      }
      
      // Check for run session
      if (runPlanEnabled && isRunDay(dayIndex)) {
        const sessionType = getRunSessionForDayIndex(dayIndex);
        if (sessionType && STRAIN_SCORES[sessionType as keyof typeof STRAIN_SCORES]) {
          const template = RUN_TEMPLATES[sessionType];
          const strain = STRAIN_SCORES[sessionType as keyof typeof STRAIN_SCORES];
          
          contributors.push({
            type: sessionType,
            label: template?.title || sessionType,
            strain,
          });
        }
      }
      
      // Check for bike session
      if (bikePlanEnabled && isBikeDay(dayIndex)) {
        const bikeInfo = getBikeSessionForDayIndex(dayIndex);
        const sessionType = bikeInfo?.sessionType;
        if (sessionType && STRAIN_SCORES[sessionType as keyof typeof STRAIN_SCORES]) {
          const template = BIKE_TEMPLATES[sessionType];
          const strain = STRAIN_SCORES[sessionType as keyof typeof STRAIN_SCORES];
          
          contributors.push({
            type: sessionType,
            label: template?.title || sessionType,
            strain,
          });
        }
      }
      
      const totalStrain = contributors.reduce((sum, c) => sum + c.strain, 0);
      
      return {
        dayIndex,
        dayName: DAY_NAMES[dayIndex],
        totalStrain,
        contributors,
      };
    };
  }, [workouts, liftPlanEnabled, runPlanEnabled, isRunDay, getRunSessionForDayIndex]);

  /**
   * Get strain for multiple consecutive days (rolling window)
   */
  const getRollingStrain = useMemo(() => {
    return (startDayIndex: number, windowSize: number): { 
      total: number; 
      days: DayStrain[] 
    } => {
      const days: DayStrain[] = [];
      let total = 0;
      
      for (let i = 0; i < windowSize; i++) {
        const dayIndex = (startDayIndex - i + 7) % 7; // Go backwards, wrap around week
        const dayStrain = getDayStrain(dayIndex);
        days.push(dayStrain);
        total += dayStrain.totalStrain;
      }
      
      return { total, days };
    };
  }, [getDayStrain]);

  /**
   * Get all warnings for a specific day
   */
  const getWarningsForDay = useMemo(() => {
    return (dayIndex: number): FatigueWarning[] => {
      const warnings: FatigueWarning[] = [];
      
      // Check same-day (score >= 6)
      const today = getDayStrain(dayIndex);
      if (today.totalStrain >= 6) {
        warnings.push({
          type: 'high_load_day',
          severity: 'warning',
          title: 'HIGH LOAD DAY',
          message: 'Consider reducing intensity on one session.',
          threshold: 6,
          actual: today.totalStrain,
          days: 1,
          contributors: today.contributors,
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
          message: 'Prioritize recovery. High consecutive load detected.',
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
