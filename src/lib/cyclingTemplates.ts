/**
 * Cycling Base v1 Templates and Progression Logic
 * 2-day/week cycling program that overlays on conditioning days
 */

export type BikeSessionType = 'endurance_ride' | 'intervals_ride';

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
  rpe?: number;
  notes?: string;
  created_at: string;
}

// Base templates
export const BIKE_TEMPLATES: Record<BikeSessionType, BikeTemplate> = {
  endurance_ride: {
    type: 'endurance_ride',
    title: 'Endurance Ride',
    duration: '30–60 min',
    rpe: 'RPE 4–5',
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
};

// Order for assigning to selected bike days
export const BIKE_SESSION_ORDER: BikeSessionType[] = ['endurance_ride', 'intervals_ride'];

// Default starting values
export const DEFAULT_BIKE_PROGRESS: Record<BikeSessionType, { duration_min: number; reps?: number }> = {
  endurance_ride: { duration_min: 30 },
  intervals_ride: { duration_min: 25, reps: 6 },
};

// Progression caps
export const PROGRESSION_CAPS: Record<BikeSessionType, { max_duration: number; max_reps?: number }> = {
  endurance_ride: { max_duration: 60 },
  intervals_ride: { max_duration: 40, max_reps: 10 },
};

/**
 * Calculate suggested next values after completion
 * Endurance: +5 min every 2 completions (cap 60)
 * Intervals: +1 rep every 2 completions (cap 10)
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
      // Increase every 2 completions
      if (completions >= 2) {
        nextDuration = Math.min(nextDuration + 5, caps.max_duration);
      }
      return { suggested_duration_min: nextDuration };
    }

    case 'intervals_ride': {
      let nextReps = currentProgress.suggested_reps || 6;
      // Increase every 2 completions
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
 * Get the bike session type for a given day based on bike day order
 */
export function getBikeSessionForDay(bikeDays: number[], targetDay: number): BikeSessionType | null {
  const dayPosition = bikeDays.indexOf(targetDay);
  if (dayPosition === -1) return null;
  
  // Assign in order: first bike day = endurance_ride, second = intervals_ride
  return BIKE_SESSION_ORDER[dayPosition] || null;
}
