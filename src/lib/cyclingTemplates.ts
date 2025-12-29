/**
 * Cycling Templates and Progression Logic
 * Supports base 2-day plan and event plans (Century 12-week)
 */

export type BikeSessionType = 
  | 'endurance_ride' 
  | 'intervals_ride' 
  | 'quality_ride' 
  | 'long_ride'
  | 'bike_tt_20min'
  | 'bike_century_event';

export type BikePlanKey = 'bike_base_2' | 'bike_century_12w_v1';

export interface BikeTemplate {
  type: BikeSessionType;
  title: string;
  duration: string;
  rpe: string;
  instruction: string;
  structure?: string;
}

export interface BikeProgress {
  session_type: BikeSessionType;
  last_duration_min?: number;
  last_reps?: number;
  suggested_duration_min: number;
  suggested_reps?: number;
  completions_since_increase: number;
  updated_at: string;
}

export interface BikeLog {
  id: string;
  session_date: string;
  session_type: BikeSessionType;
  duration_min?: number;
  distance_mi?: number;
  time_seconds?: number; // For TT/event
  rpe?: number;
  notes?: string;
  week_number?: number;
  created_at: string;
}

export interface BikePlanDefinition {
  key: BikePlanKey;
  name: string;
  description: string;
  weeks: number;
  minDays: number;
  maxDays: number;
  defaultDays: number;
}

export interface WeeklyBikePrescription {
  quality: {
    duration_min: number;
    structure: string;
    rpe: string;
  };
  long: {
    duration_min: number;
    rpe: string;
  };
  endurance?: {
    duration_min: number;
    rpe: string;
  };
  benchmark?: {
    type: 'bike_tt_20min';
    optional: boolean;
  };
  event?: {
    type: 'bike_century_event';
    distance_mi: number;
    optional: boolean;
  };
}

// Plan definitions
export const BIKE_PLANS: Record<BikePlanKey, BikePlanDefinition> = {
  bike_base_2: {
    key: 'bike_base_2',
    name: 'Cycling Base',
    description: '2-day base building with endurance and intervals',
    weeks: 0, // Ongoing
    minDays: 2,
    maxDays: 2,
    defaultDays: 2,
  },
  bike_century_12w_v1: {
    key: 'bike_century_12w_v1',
    name: '12-Week Century Plan',
    description: 'Build to 100 miles with structured quality and long rides',
    weeks: 12,
    minDays: 2,
    maxDays: 3,
    defaultDays: 2,
  },
};

// Base templates (for bike_base_2)
export const BIKE_TEMPLATES: Record<BikeSessionType, BikeTemplate> = {
  endurance_ride: {
    type: 'endurance_ride',
    title: 'Endurance Ride',
    duration: '45–75 min',
    rpe: 'RPE 3–4',
    instruction: 'Maintain a steady, conversational pace. Focus on smooth pedaling and aerobic base building. Finish feeling capable of more.',
  },
  intervals_ride: {
    type: 'intervals_ride',
    title: 'Intervals Ride',
    duration: '25–35 min total',
    rpe: 'RPE 8–9 on hard',
    instruction: 'Push hard during work intervals. Fully recover between efforts. Quality over quantity.',
    structure: '6–10 rounds of 30s hard / 90s easy',
  },
  quality_ride: {
    type: 'quality_ride',
    title: 'Quality Ride',
    duration: '40–70 min',
    rpe: 'RPE 7–9 on intervals',
    instruction: 'Structured intensity work. Execute intervals with focus and recover fully between efforts.',
  },
  long_ride: {
    type: 'long_ride',
    title: 'Long Ride',
    duration: '75–180 min',
    rpe: 'RPE 4–5',
    instruction: 'Build endurance at a steady, sustainable pace. Stay fueled and hydrated. This is your foundation.',
  },
  bike_tt_20min: {
    type: 'bike_tt_20min',
    title: '20-Min Time Trial',
    duration: '20 min all-out',
    rpe: 'RPE 9–10',
    instruction: 'Benchmark effort. After warm-up, ride as hard as you can sustain for 20 minutes. Record your time and distance.',
  },
  bike_century_event: {
    type: 'bike_century_event',
    title: 'Century Event Ride',
    duration: '100 miles',
    rpe: 'RPE 6–7 sustained',
    instruction: 'The main event. Pace yourself for the full 100 miles. Pausing is allowed — log total elapsed time.',
  },
};

// Century Plan v1 weekly prescriptions
export const CENTURY_PLAN_WEEKS: Record<number, WeeklyBikePrescription> = {
  1: {
    quality: { duration_min: 45, structure: '6×2:00 hard / 2:00 easy', rpe: 'RPE 8' },
    long: { duration_min: 75, rpe: 'RPE 4–5' },
    endurance: { duration_min: 45, rpe: 'RPE 3–4' },
  },
  2: {
    quality: { duration_min: 50, structure: '5×3:00 hard / 2:00 easy', rpe: 'RPE 8' },
    long: { duration_min: 90, rpe: 'RPE 4–5' },
    endurance: { duration_min: 50, rpe: 'RPE 3–4' },
  },
  3: {
    quality: { duration_min: 55, structure: '3×6:00 tempo / 3:00 easy', rpe: 'RPE 7–8' },
    long: { duration_min: 105, rpe: 'RPE 4–5' },
    endurance: { duration_min: 55, rpe: 'RPE 3–4' },
  },
  4: {
    quality: { duration_min: 40, structure: '6×30s hard / 90s easy', rpe: 'RPE 8–9' },
    long: { duration_min: 75, rpe: 'RPE 4–5' },
    endurance: { duration_min: 45, rpe: 'RPE 3–4' },
    benchmark: { type: 'bike_tt_20min', optional: true },
  },
  5: {
    quality: { duration_min: 60, structure: '4×5:00 tempo / 3:00 easy', rpe: 'RPE 7–8' },
    long: { duration_min: 120, rpe: 'RPE 4–5' },
    endurance: { duration_min: 55, rpe: 'RPE 3–4' },
  },
  6: {
    quality: { duration_min: 60, structure: '6×3:00 hard / 2:00 easy', rpe: 'RPE 8' },
    long: { duration_min: 135, rpe: 'RPE 4–5' },
    endurance: { duration_min: 60, rpe: 'RPE 3–4' },
  },
  7: {
    quality: { duration_min: 65, structure: '2×12:00 tempo / 5:00 easy', rpe: 'RPE 7–8' },
    long: { duration_min: 150, rpe: 'RPE 4–5' },
    endurance: { duration_min: 60, rpe: 'RPE 3–4' },
  },
  8: {
    quality: { duration_min: 45, structure: 'Easy with a few pickups', rpe: 'RPE 5–6' },
    long: { duration_min: 105, rpe: 'RPE 4–5' },
    endurance: { duration_min: 50, rpe: 'RPE 3–4' },
  },
  9: {
    quality: { duration_min: 70, structure: '3×10:00 tempo / 5:00 easy', rpe: 'RPE 7–8' },
    long: { duration_min: 165, rpe: 'RPE 4–5' },
    endurance: { duration_min: 65, rpe: 'RPE 3–4' },
  },
  10: {
    quality: { duration_min: 70, structure: '8×2:00 hard / 2:00 easy', rpe: 'RPE 8' },
    long: { duration_min: 180, rpe: 'RPE 4–5' },
    endurance: { duration_min: 70, rpe: 'RPE 3–4' },
  },
  11: {
    quality: { duration_min: 60, structure: '2×15:00 tempo / 6:00 easy', rpe: 'RPE 7–8' },
    long: { duration_min: 150, rpe: 'RPE 4–5' },
    endurance: { duration_min: 60, rpe: 'RPE 3–4' },
  },
  12: {
    quality: { duration_min: 40, structure: 'Easy + 4×30s fast', rpe: 'RPE 5–6' },
    long: { duration_min: 60, rpe: 'RPE 4' }, // Taper week, replaced by event
    endurance: { duration_min: 45, rpe: 'RPE 3–4' },
    event: { type: 'bike_century_event', distance_mi: 100, optional: false },
  },
};

// Session order for day mapping
export const BIKE_SESSION_ORDER_2DAY: BikeSessionType[] = ['quality_ride', 'long_ride'];
export const BIKE_SESSION_ORDER_3DAY: BikeSessionType[] = ['endurance_ride', 'quality_ride', 'long_ride'];

// Legacy order for base plan
export const BIKE_SESSION_ORDER: BikeSessionType[] = ['endurance_ride', 'intervals_ride'];

// Default starting values
export const DEFAULT_BIKE_PROGRESS: Record<BikeSessionType, { duration_min: number; reps?: number }> = {
  endurance_ride: { duration_min: 45 },
  intervals_ride: { duration_min: 25, reps: 6 },
  quality_ride: { duration_min: 45 },
  long_ride: { duration_min: 75 },
  bike_tt_20min: { duration_min: 20 },
  bike_century_event: { duration_min: 300 },
};

// Progression caps (for base plan)
export const PROGRESSION_CAPS: Record<BikeSessionType, { max_duration: number; max_reps?: number }> = {
  endurance_ride: { max_duration: 75 },
  intervals_ride: { max_duration: 40, max_reps: 10 },
  quality_ride: { max_duration: 75 },
  long_ride: { max_duration: 180 },
  bike_tt_20min: { max_duration: 20 },
  bike_century_event: { max_duration: 600 },
};

/**
 * Calculate suggested next values after completion (for base plan)
 */
export function calculateNextProgression(
  sessionType: BikeSessionType,
  currentProgress: BikeProgress
): { suggested_duration_min: number; suggested_reps?: number } {
  const caps = PROGRESSION_CAPS[sessionType];
  const completions = currentProgress.completions_since_increase + 1;

  switch (sessionType) {
    case 'endurance_ride': {
      let nextDuration = currentProgress.suggested_duration_min;
      if (completions >= 2) {
        nextDuration = Math.min(nextDuration + 5, caps.max_duration);
      }
      return { suggested_duration_min: nextDuration };
    }

    case 'intervals_ride': {
      let nextReps = currentProgress.suggested_reps || 6;
      if (completions >= 2) {
        nextReps = Math.min(nextReps + 1, caps.max_reps!);
      }
      return {
        suggested_duration_min: currentProgress.suggested_duration_min,
        suggested_reps: nextReps,
      };
    }

    default:
      return { suggested_duration_min: currentProgress.suggested_duration_min };
  }
}

/**
 * Get the bike session type for a given day based on bike day order (base plan)
 */
export function getBikeSessionForDay(bikeDays: number[], targetDay: number): BikeSessionType | null {
  const dayPosition = bikeDays.indexOf(targetDay);
  if (dayPosition === -1) return null;
  return BIKE_SESSION_ORDER[dayPosition] || null;
}

/**
 * Get the bike session type for event plans
 */
export function getBikeSessionForEventPlan(
  bikeDays: number[],
  targetDay: number,
  weekNumber: number,
  planKey: BikePlanKey
): { sessionType: BikeSessionType; prescription: WeeklyBikePrescription | null } | null {
  const dayPosition = bikeDays.indexOf(targetDay);
  if (dayPosition === -1) return null;

  if (planKey === 'bike_base_2') {
    const sessionType = BIKE_SESSION_ORDER[dayPosition];
    return sessionType ? { sessionType, prescription: null } : null;
  }

  if (planKey === 'bike_century_12w_v1') {
    const prescription = CENTURY_PLAN_WEEKS[weekNumber] || CENTURY_PLAN_WEEKS[1];
    const sessionOrder = bikeDays.length === 3 ? BIKE_SESSION_ORDER_3DAY : BIKE_SESSION_ORDER_2DAY;
    const sessionType = sessionOrder[dayPosition];
    
    // Week 12: replace long ride with century event on last day
    if (weekNumber === 12 && dayPosition === bikeDays.length - 1) {
      return { sessionType: 'bike_century_event', prescription };
    }
    
    return sessionType ? { sessionType, prescription } : null;
  }

  return null;
}

/**
 * Check if a week has a benchmark option
 */
export function weekHasBenchmark(weekNumber: number): { type: BikeSessionType; optional: boolean } | null {
  const prescription = CENTURY_PLAN_WEEKS[weekNumber];
  if (prescription?.benchmark) {
    return { type: prescription.benchmark.type, optional: prescription.benchmark.optional };
  }
  return null;
}

/**
 * Check if a week has an event
 */
export function weekHasEvent(weekNumber: number): { type: BikeSessionType; optional: boolean; distance_mi: number } | null {
  const prescription = CENTURY_PLAN_WEEKS[weekNumber];
  if (prescription?.event) {
    return { 
      type: prescription.event.type, 
      optional: prescription.event.optional,
      distance_mi: prescription.event.distance_mi,
    };
  }
  return null;
}
