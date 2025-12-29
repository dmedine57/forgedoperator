/**
 * Running Base v1 Templates and Progression Logic
 * 3-day/week running program that overlays on conditioning days
 */

export type RunSessionType = 'easy_run' | 'intervals' | 'long_run';

export interface RunTemplate {
  type: RunSessionType;
  title: string;
  duration: string;
  rpe: string;
  instruction: string;
  structure?: string;
}

export interface RunProgress {
  session_type: RunSessionType;
  last_duration_min?: number;
  last_reps?: number; // for intervals
  suggested_duration_min: number;
  suggested_reps?: number; // for intervals
  completions_since_increase: number;
  updated_at: string;
}

export interface RunLog {
  id: string;
  session_date: string;
  session_type: RunSessionType;
  duration_min?: number;
  distance_mi?: number;
  rpe?: number;
  notes?: string;
  created_at: string;
}

// Run session templates - assigned in order of selected days
export const RUN_TEMPLATES: Record<RunSessionType, RunTemplate> = {
  easy_run: {
    type: 'easy_run',
    title: 'Easy Run',
    duration: '20–30 min',
    rpe: 'RPE 4–5',
    instruction: 'Maintain a conversational pace. Nasal breathing preferred. Finish feeling capable of more.',
  },
  intervals: {
    type: 'intervals',
    title: 'Run Intervals',
    duration: '20–25 min total',
    rpe: 'RPE 8–9 on hard',
    instruction: 'Push hard during work intervals. Fully recover between efforts. Quality over quantity.',
    structure: '6–10 rounds of 30s hard / 90s easy',
  },
  long_run: {
    type: 'long_run',
    title: 'Long Run',
    duration: '30–45 min',
    rpe: 'RPE 5–6',
    instruction: 'Steady aerobic effort. Build endurance. Pace should feel sustainable throughout.',
  },
};

// Order for assigning to selected run days
export const RUN_SESSION_ORDER: RunSessionType[] = ['easy_run', 'intervals', 'long_run'];

// Default starting values
export const DEFAULT_RUN_PROGRESS: Record<RunSessionType, { duration_min: number; reps?: number }> = {
  easy_run: { duration_min: 20 },
  intervals: { duration_min: 20, reps: 6 },
  long_run: { duration_min: 30 },
};

// Progression caps
export const PROGRESSION_CAPS: Record<RunSessionType, { max_duration: number; max_reps?: number }> = {
  easy_run: { max_duration: 45 },
  intervals: { max_duration: 30, max_reps: 12 },
  long_run: { max_duration: 75 },
};

/**
 * Calculate suggested next values after completion
 * Easy: +5 min every 2 completions (cap 45)
 * Long: +5-10 min every completion (cap 75)  
 * Intervals: +1 rep every 2 completions (cap 12)
 */
export function calculateNextProgression(
  sessionType: RunSessionType,
  currentProgress: RunProgress
): { suggested_duration_min: number; suggested_reps?: number } {
  const caps = PROGRESSION_CAPS[sessionType];
  const completions = currentProgress.completions_since_increase + 1;

  switch (sessionType) {
    case 'easy_run': {
      let nextDuration = currentProgress.suggested_duration_min;
      // Increase every 2 completions
      if (completions >= 2) {
        nextDuration = Math.min(nextDuration + 5, caps.max_duration);
      }
      return { suggested_duration_min: nextDuration };
    }

    case 'long_run': {
      // Increase every completion (+5-10 min, we'll use +5 for consistency)
      const nextDuration = Math.min(
        currentProgress.suggested_duration_min + 5,
        caps.max_duration
      );
      return { suggested_duration_min: nextDuration };
    }

    case 'intervals': {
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
 * Get the run session type for a given day based on run day order
 */
export function getRunSessionForDay(runDays: number[], targetDay: number): RunSessionType | null {
  const dayPosition = runDays.indexOf(targetDay);
  if (dayPosition === -1) return null;
  
  // Assign in order: first run day = easy_run, second = intervals, third = long_run
  return RUN_SESSION_ORDER[dayPosition] || null;
}
