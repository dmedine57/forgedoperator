/**
 * Running Plans v1 Templates and Progression Logic
 * 3-day/week running program that overlays on conditioning days
 * Supports multiple plan types with week-specific prescriptions
 */

export type RunSessionType = 'easy_run' | 'intervals' | 'long_run' | 'assessment_3mi' | 'assessment_1mi' | 'tt_5k' | 'assessment_2mi' | 'tt_10k' | 'tt_half';
export type RunPlanKey = 'run_base_3' | 'run_tac_3mi_v1' | 'run_5k_v1' | 'run_10k_v1' | 'run_half_v1';

export interface RunTemplate {
  type: RunSessionType;
  title: string;
  duration: string;
  rpe: string;
  instruction: string;
  structure?: string;
  isAssessment?: boolean;
}

export interface RunPlanPrescription {
  duration: string;
  structure?: string;
  rpe?: string;
}

export interface RunPlanWeek {
  easy_run: RunPlanPrescription;
  intervals: RunPlanPrescription;
  long_run: RunPlanPrescription;
  hasAssessment?: boolean;
  assessmentType?: 'assessment_3mi' | 'assessment_1mi' | 'tt_5k' | 'assessment_2mi' | 'tt_10k' | 'tt_half';
  assessmentRequired?: boolean;
}

export interface RunPlan {
  key: RunPlanKey;
  name: string;
  description: string;
  weeks: RunPlanWeek[];
  hasAssessment?: boolean;
}

export interface RunProgress {
  session_type: RunSessionType;
  last_duration_min?: number;
  last_reps?: number;
  suggested_duration_min: number;
  suggested_reps?: number;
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
  time_seconds?: number; // For timed assessments (mm:ss converted to seconds)
  created_at: string;
}

// Base templates (used as fallback and for titles/instructions)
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
  assessment_3mi: {
    type: 'assessment_3mi',
    title: '3-Mile Assessment',
    duration: '3 miles (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 3 miles as fast as possible. Record your time. This is your benchmark.',
    isAssessment: true,
  },
  assessment_1mi: {
    type: 'assessment_1mi',
    title: '1-Mile Assessment',
    duration: '1 mile (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 1 mile as fast as possible. Record your time. Use this to gauge your current speed.',
    isAssessment: true,
  },
  tt_5k: {
    type: 'tt_5k',
    title: '5K Time Trial',
    duration: '5K / 3.1 miles (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 5K (3.1 miles) as fast as possible. This is your culminating test. Leave nothing behind.',
    isAssessment: true,
  },
  assessment_2mi: {
    type: 'assessment_2mi',
    title: '2-Mile Assessment',
    duration: '2 miles (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 2 miles as fast as possible. Record your time. Use this to gauge your aerobic threshold.',
    isAssessment: true,
  },
  tt_10k: {
    type: 'tt_10k',
    title: '10K Time Trial',
    duration: '10K / 6.2 miles (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 10K (6.2 miles) as fast as possible. This is your culminating endurance test. Pace smart, finish strong.',
    isAssessment: true,
  },
  tt_half: {
    type: 'tt_half',
    title: 'Half Marathon Time Trial',
    duration: '13.1 miles (timed)',
    rpe: 'MAX EFFORT',
    instruction: 'Run 13.1 miles as fast as possible. This is your ultimate endurance test. Pace conservatively early, finish strong.',
    isAssessment: true,
  },
};

// Running Base plan - uses progression-based prescriptions
export const RUN_BASE_PLAN: RunPlan = {
  key: 'run_base_3',
  name: 'Running Base',
  description: 'Progressive aerobic foundation with auto-adjusting targets',
  weeks: [], // Empty = uses progression logic instead of fixed weeks
};

// Tactical 3-Mile plan - fixed 4-week cycle with Week 4 assessment
export const RUN_TAC_3MI_PLAN: RunPlan = {
  key: 'run_tac_3mi_v1',
  name: 'Tactical 3-Mile',
  description: '4-week cycle preparing for 3-mile assessment',
  hasAssessment: true,
  weeks: [
    // Week 1
    {
      easy_run: { duration: '25 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '40 min', rpe: 'RPE 5–6' },
    },
    // Week 2
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '10×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '45 min', rpe: 'RPE 5–6' },
    },
    // Week 3
    {
      easy_run: { duration: '30–35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '24 min', structure: '6×60s hard / 120s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 4 (Deload / Assessment Week)
    {
      easy_run: { duration: '20–25 min', rpe: 'RPE 4' },
      intervals: { duration: '18 min', structure: '6×30s hard / 90s easy', rpe: 'RPE 7–8' },
      long_run: { duration: '35–40 min', rpe: 'RPE 5' },
      hasAssessment: true,
      assessmentType: 'assessment_3mi',
      assessmentRequired: true,
    },
  ],
};

// 5K Plan v1 - 8-week progressive build to 5K time trial
export const RUN_5K_PLAN: RunPlan = {
  key: 'run_5k_v1',
  name: '5K Plan (8 weeks)',
  description: '8-week progressive build to 5K time trial',
  hasAssessment: true,
  weeks: [
    // Week 1
    {
      easy_run: { duration: '25 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '40 min', rpe: 'RPE 5–6' },
    },
    // Week 2
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '10×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '45 min', rpe: 'RPE 5–6' },
    },
    // Week 3
    {
      easy_run: { duration: '30–35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '24 min', structure: '6×60s hard / 120s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 4 (Optional 1-Mile Assessment)
    {
      easy_run: { duration: '25 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '40 min', rpe: 'RPE 5–6' },
      hasAssessment: true,
      assessmentType: 'assessment_1mi',
      assessmentRequired: false, // Optional
    },
    // Week 5
    {
      easy_run: { duration: '35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '25 min', structure: '5×2:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '55 min', rpe: 'RPE 5–6' },
    },
    // Week 6
    {
      easy_run: { duration: '35–40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '28 min', structure: '6×2:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '60 min', rpe: 'RPE 5–6' },
    },
    // Week 7
    {
      easy_run: { duration: '30–35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '24 min', structure: '8×60s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 8 (Required 5K Time Trial)
    {
      easy_run: { duration: '20–25 min', rpe: 'RPE 4' },
      intervals: { duration: '18 min', structure: '6×30s hard / 90s easy', rpe: 'RPE 7–8' },
      long_run: { duration: '35–40 min', rpe: 'RPE 5' },
      hasAssessment: true,
      assessmentType: 'tt_5k',
      assessmentRequired: true,
    },
  ],
};

// 10K Plan v1 - 10-week progressive build to 10K time trial
export const RUN_10K_PLAN: RunPlan = {
  key: 'run_10k_v1',
  name: '10K Plan (10 weeks)',
  description: '10-week progressive build to 10K time trial',
  hasAssessment: true,
  weeks: [
    // Week 1
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '45 min', rpe: 'RPE 5–6' },
    },
    // Week 2
    {
      easy_run: { duration: '35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '10×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 3
    {
      easy_run: { duration: '35–40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '24 min', structure: '6×60s hard / 120s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '55 min', rpe: 'RPE 5–6' },
    },
    // Week 4 (Optional 2-Mile Assessment)
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '45 min', rpe: 'RPE 5–6' },
      hasAssessment: true,
      assessmentType: 'assessment_2mi',
      assessmentRequired: false,
    },
    // Week 5
    {
      easy_run: { duration: '40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '25 min', structure: '4×3:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '60 min', rpe: 'RPE 5–6' },
    },
    // Week 6
    {
      easy_run: { duration: '40–45 min', rpe: 'RPE 4–5' },
      intervals: { duration: '28 min', structure: '5×3:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '65 min', rpe: 'RPE 5–6' },
    },
    // Week 7
    {
      easy_run: { duration: '45 min', rpe: 'RPE 4–5' },
      intervals: { duration: '30 min', structure: '3×5:00 hard / 3:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '70 min', rpe: 'RPE 5–6' },
    },
    // Week 8
    {
      easy_run: { duration: '40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '26 min', structure: '6×90s hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '60 min', rpe: 'RPE 5–6' },
    },
    // Week 9
    {
      easy_run: { duration: '30–35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '6×60s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 10 (Required 10K Time Trial)
    {
      easy_run: { duration: '20–25 min', rpe: 'RPE 4' },
      intervals: { duration: '18 min', structure: '6×30s hard / 90s easy', rpe: 'RPE 7–8' },
      long_run: { duration: '40 min', rpe: 'RPE 5' },
      hasAssessment: true,
      assessmentType: 'tt_10k',
      assessmentRequired: true,
    },
  ],
};

// Half Marathon Plan v1 - 12-week progressive build to half marathon
export const RUN_HALF_PLAN: RunPlan = {
  key: 'run_half_v1',
  name: 'Half Marathon (12 weeks)',
  description: '12-week progressive build to half marathon',
  hasAssessment: true,
  weeks: [
    // Week 1
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
    },
    // Week 2
    {
      easy_run: { duration: '35 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '10×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '55 min', rpe: 'RPE 5–6' },
    },
    // Week 3
    {
      easy_run: { duration: '40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '24 min', structure: '6×60s hard / 120s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '60 min', rpe: 'RPE 5–6' },
    },
    // Week 4 (Optional 5K TT)
    {
      easy_run: { duration: '30 min', rpe: 'RPE 4–5' },
      intervals: { duration: '20 min', structure: '8×30s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '50 min', rpe: 'RPE 5–6' },
      hasAssessment: true,
      assessmentType: 'tt_5k',
      assessmentRequired: false,
    },
    // Week 5
    {
      easy_run: { duration: '45 min', rpe: 'RPE 4–5' },
      intervals: { duration: '25 min', structure: '4×3:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '65 min', rpe: 'RPE 5–6' },
    },
    // Week 6
    {
      easy_run: { duration: '45 min', rpe: 'RPE 4–5' },
      intervals: { duration: '28 min', structure: '5×3:00 hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '70 min', rpe: 'RPE 5–6' },
    },
    // Week 7
    {
      easy_run: { duration: '50 min', rpe: 'RPE 4–5' },
      intervals: { duration: '30 min', structure: '3×8:00 tempo / 3:00 easy', rpe: 'RPE 7–8' },
      long_run: { duration: '75 min', rpe: 'RPE 5–6' },
    },
    // Week 8 (Optional 10K TT)
    {
      easy_run: { duration: '40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '26 min', structure: '6×90s hard / 2:00 easy', rpe: 'RPE 8–9' },
      long_run: { duration: '65 min', rpe: 'RPE 5–6' },
      hasAssessment: true,
      assessmentType: 'tt_10k',
      assessmentRequired: false,
    },
    // Week 9
    {
      easy_run: { duration: '55 min', rpe: 'RPE 4–5' },
      intervals: { duration: '35 min', structure: '2×12:00 tempo / 4:00 easy', rpe: 'RPE 7–8' },
      long_run: { duration: '80 min', rpe: 'RPE 5–6' },
    },
    // Week 10
    {
      easy_run: { duration: '50 min', rpe: 'RPE 4–5' },
      intervals: { duration: '30 min', structure: '3×6:00 tempo / 3:00 easy', rpe: 'RPE 7–8' },
      long_run: { duration: '85 min', rpe: 'RPE 5–6' },
    },
    // Week 11 (Taper)
    {
      easy_run: { duration: '40 min', rpe: 'RPE 4–5' },
      intervals: { duration: '22 min', structure: '6×60s hard / 90s easy', rpe: 'RPE 8–9' },
      long_run: { duration: '70 min', rpe: 'RPE 5' },
    },
    // Week 12 (Required Half Marathon TT)
    {
      easy_run: { duration: '25 min', rpe: 'RPE 4' },
      intervals: { duration: '18 min', structure: '6×30s hard / 90s easy', rpe: 'RPE 7–8' },
      long_run: { duration: '30 min', rpe: 'RPE 4' },
      hasAssessment: true,
      assessmentType: 'tt_half',
      assessmentRequired: true,
    },
  ],
};

export const RUN_PLANS: Record<RunPlanKey, RunPlan> = {
  run_base_3: RUN_BASE_PLAN,
  run_tac_3mi_v1: RUN_TAC_3MI_PLAN,
  run_5k_v1: RUN_5K_PLAN,
  run_10k_v1: RUN_10K_PLAN,
  run_half_v1: RUN_HALF_PLAN,
};

/**
 * Get assessment info for current week
 */
export function getAssessmentInfo(planKey: RunPlanKey, weekNumber: number): {
  hasAssessment: boolean;
  assessmentType?: 'assessment_3mi' | 'assessment_1mi' | 'tt_5k' | 'assessment_2mi' | 'tt_10k' | 'tt_half';
  isRequired: boolean;
} {
  const plan = RUN_PLANS[planKey];
  if (!plan || plan.weeks.length === 0 || !plan.hasAssessment) {
    return { hasAssessment: false, isRequired: false };
  }
  
  const weekIndex = (weekNumber - 1) % plan.weeks.length;
  const week = plan.weeks[weekIndex];
  
  if (!week?.hasAssessment) {
    return { hasAssessment: false, isRequired: false };
  }
  
  return {
    hasAssessment: true,
    assessmentType: week.assessmentType,
    isRequired: week.assessmentRequired ?? false,
  };
}

/**
 * Check if current week has assessment available
 */
export function isAssessmentWeek(planKey: RunPlanKey, weekNumber: number): boolean {
  const plan = RUN_PLANS[planKey];
  if (!plan || plan.weeks.length === 0 || !plan.hasAssessment) return false;
  
  const weekIndex = (weekNumber - 1) % plan.weeks.length;
  return plan.weeks[weekIndex]?.hasAssessment === true;
}

/**
 * Get prescription for a session based on plan and week
 */
export function getPlanPrescription(
  planKey: RunPlanKey,
  sessionType: RunSessionType,
  weekNumber: number
): RunPlanPrescription | null {
  const plan = RUN_PLANS[planKey];
  
  if (!plan || plan.weeks.length === 0) {
    return null; // Use default progression logic
  }
  
  // Cycle through weeks (1-indexed to 0-indexed, modulo for cycling)
  const weekIndex = (weekNumber - 1) % plan.weeks.length;
  const week = plan.weeks[weekIndex];
  
  return week?.[sessionType] || null;
}

// Order for assigning to selected run days
export const RUN_SESSION_ORDER: RunSessionType[] = ['easy_run', 'intervals', 'long_run'];

// Default starting values
export const DEFAULT_RUN_PROGRESS: Record<RunSessionType, { duration_min: number; reps?: number }> = {
  easy_run: { duration_min: 20 },
  intervals: { duration_min: 20, reps: 6 },
  long_run: { duration_min: 30 },
  assessment_3mi: { duration_min: 25 },
  assessment_1mi: { duration_min: 8 },
  tt_5k: { duration_min: 30 },
  assessment_2mi: { duration_min: 15 },
  tt_10k: { duration_min: 55 },
  tt_half: { duration_min: 120 },
};

// Progression caps
export const PROGRESSION_CAPS: Record<RunSessionType, { max_duration: number; max_reps?: number }> = {
  easy_run: { max_duration: 45 },
  intervals: { max_duration: 30, max_reps: 12 },
  long_run: { max_duration: 75 },
  assessment_3mi: { max_duration: 60 },
  assessment_1mi: { max_duration: 20 },
  tt_5k: { max_duration: 60 },
  assessment_2mi: { max_duration: 30 },
  tt_10k: { max_duration: 90 },
  tt_half: { max_duration: 180 },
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
