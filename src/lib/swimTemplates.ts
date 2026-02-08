/**
 * Swim Templates and Program Logic
 * 1600m Swim Program — 2-day and 3-day options
 * 8-week progressive build to continuous 1600m
 */

export type SwimSessionType =
  | 'technique_intervals'
  | 'endurance_swim'
  | 'intervals_swim'
  | 'test_1600m';

export type SwimPlanKey = 'swim_1600_2d' | 'swim_1600_3d';

export interface SwimTemplate {
  type: SwimSessionType;
  title: string;
  duration: string;
  rpe: string;
  instruction: string;
}

export interface SwimPlanPrescription {
  warmup: string;
  drillSet?: string;
  mainSet: string;
  cooldown?: string;
  totalDistance: string;
  rpe: string;
}

export interface SwimPlanWeek {
  sessions: SwimPlanPrescription[];
  isTestWeek?: boolean;
}

export interface SwimPlan {
  key: SwimPlanKey;
  name: string;
  description: string;
  weeks: number;
  daysPerWeek: number;
  weekPrescriptions: Record<number, SwimPlanWeek>;
}

export interface SwimLog {
  id: string;
  session_date: string;
  session_type: SwimSessionType;
  duration_min?: number;
  distance_m?: number;
  time_seconds?: number;
  rpe?: number;
  notes?: string;
  week_number?: number;
  created_at: string;
}

// Base templates for session types
export const SWIM_TEMPLATES: Record<SwimSessionType, SwimTemplate> = {
  technique_intervals: {
    type: 'technique_intervals',
    title: 'Technique + Intervals',
    duration: '35–50 min',
    rpe: 'RPE 5–7',
    instruction: 'Focus on smooth, efficient strokes. Drill sets build technique; main set builds capacity.',
  },
  endurance_swim: {
    type: 'endurance_swim',
    title: 'Endurance Swim',
    duration: '30–50 min',
    rpe: 'RPE 4–6',
    instruction: 'Continuous distance at a steady, sustainable pace. Build confidence and aerobic capacity.',
  },
  intervals_swim: {
    type: 'intervals_swim',
    title: 'Swim Intervals',
    duration: '35–50 min',
    rpe: 'RPE 6–7',
    instruction: 'Structured repeats with controlled rest. Focus on holding pace and smooth turns.',
  },
  test_1600m: {
    type: 'test_1600m',
    title: '1600m Test Swim',
    duration: '1600m continuous',
    rpe: 'RPE 7–8',
    instruction: 'Swim 1600m continuously. Pace yourself — start conservative, finish strong. Record your time.',
  },
};

// Plan definitions
export const SWIM_PLANS: Record<SwimPlanKey, SwimPlan> = {
  swim_1600_2d: {
    key: 'swim_1600_2d',
    name: '1600m Swim (2-day)',
    description: 'Minimum effective dose — technique + endurance, 2 days/week',
    weeks: 8,
    daysPerWeek: 2,
    weekPrescriptions: {
      1: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 catch-up / fingertip drag', mainSet: '6×100 easy–moderate, 30s rest', cooldown: '100 easy', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '2×400 easy–moderate', cooldown: '100 easy', totalDistance: '~1,100m', rpe: 'RPE 4–5' },
        ],
      },
      2: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 catch-up / fingertip drag', mainSet: '6×100 easy–moderate, 30s rest', cooldown: '100 easy', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '2×400 easy–moderate', cooldown: '100 easy', totalDistance: '~1,100m', rpe: 'RPE 4–5' },
        ],
      },
      3: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 drills', mainSet: '8×100 steady', cooldown: '100 easy', totalDistance: '~1,400m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '1×600 continuous + 1×400 easy', totalDistance: '~1,200m', rpe: 'RPE 5' },
        ],
      },
      4: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 drills', mainSet: '8×100 steady', cooldown: '100 easy', totalDistance: '~1,400m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '1×600 continuous + 1×400 easy', totalDistance: '~1,200m', rpe: 'RPE 5' },
        ],
      },
      5: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '5×200 moderate', totalDistance: '~1,600m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×800 continuous', cooldown: '200 easy', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
        ],
      },
      6: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '5×200 moderate', totalDistance: '~1,600m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×800 continuous', cooldown: '200 easy', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
        ],
      },
      7: {
        sessions: [
          { warmup: '200 easy', mainSet: '4×100 steady + 4×200 moderate', totalDistance: '~1,600m', rpe: 'RPE 6–7' },
          { warmup: 'Light warm-up', mainSet: '1600m continuous', totalDistance: '1,600m', rpe: 'RPE 7–8' },
        ],
        isTestWeek: true,
      },
      8: {
        sessions: [
          { warmup: '200 easy', mainSet: '4×100 steady + 4×200 moderate', totalDistance: '~1,600m', rpe: 'RPE 6–7' },
          { warmup: 'Light warm-up', mainSet: '1600m continuous — MISSION COMPLETE', totalDistance: '1,600m', rpe: 'RPE 7–8' },
        ],
        isTestWeek: true,
      },
    },
  },
  swim_1600_3d: {
    key: 'swim_1600_3d',
    name: '1600m Swim (3-day)',
    description: 'Faster progression — technique, intervals, and endurance, 3 days/week',
    weeks: 8,
    daysPerWeek: 3,
    weekPrescriptions: {
      1: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '4×100 easy', totalDistance: '~1,000m', rpe: 'RPE 4–5' },
          { warmup: '200 easy', mainSet: '6×100 steady + 4×50 strong', totalDistance: '~1,200m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '2×400 continuous', totalDistance: '~1,000m', rpe: 'RPE 4–5' },
        ],
      },
      2: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '4×100 easy', totalDistance: '~1,000m', rpe: 'RPE 4–5' },
          { warmup: '200 easy', mainSet: '6×100 steady + 4×50 strong', totalDistance: '~1,200m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '2×400 continuous', totalDistance: '~1,000m', rpe: 'RPE 4–5' },
        ],
      },
      3: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '6×100 easy', totalDistance: '~1,200m', rpe: 'RPE 5' },
          { warmup: '200 easy', mainSet: '8×100 steady + 4×50 strong', totalDistance: '~1,400m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×600 continuous + 200 easy', totalDistance: '~1,000m', rpe: 'RPE 5' },
        ],
      },
      4: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '6×100 easy', totalDistance: '~1,200m', rpe: 'RPE 5' },
          { warmup: '200 easy', mainSet: '8×100 steady + 4×50 strong', totalDistance: '~1,400m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×800 continuous', totalDistance: '~1,000m', rpe: 'RPE 5' },
        ],
      },
      5: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '4×200 moderate', totalDistance: '~1,300m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '5×200 steady', totalDistance: '~1,200m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×1000 continuous + 200 easy', totalDistance: '~1,400m', rpe: 'RPE 5–6' },
        ],
      },
      6: {
        sessions: [
          { warmup: '200 easy', drillSet: '6×50 drills', mainSet: '4×200 moderate', totalDistance: '~1,300m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '6×200 steady', totalDistance: '~1,400m', rpe: 'RPE 6–7' },
          { warmup: '200 easy', mainSet: '1×1200 continuous', totalDistance: '~1,400m', rpe: 'RPE 5–6' },
        ],
      },
      7: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 drills', mainSet: '4×200 moderate', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '4×300 moderate', totalDistance: '~1,400m', rpe: 'RPE 6–7' },
          { warmup: 'Light warm-up', mainSet: '1600m continuous', totalDistance: '1,600m', rpe: 'RPE 7–8' },
        ],
        isTestWeek: true,
      },
      8: {
        sessions: [
          { warmup: '200 easy', drillSet: '4×50 drills', mainSet: '4×200 moderate', totalDistance: '~1,200m', rpe: 'RPE 5–6' },
          { warmup: '200 easy', mainSet: '4×300 moderate', totalDistance: '~1,400m', rpe: 'RPE 6–7' },
          { warmup: 'Light warm-up', mainSet: '1600m continuous — MISSION COMPLETE', totalDistance: '1,600m', rpe: 'RPE 7–8' },
        ],
        isTestWeek: true,
      },
    },
  },
};

// Session order for day mapping
export const SWIM_SESSION_ORDER_2DAY: SwimSessionType[] = ['technique_intervals', 'endurance_swim'];
export const SWIM_SESSION_ORDER_3DAY: SwimSessionType[] = ['technique_intervals', 'intervals_swim', 'endurance_swim'];

/**
 * Get session type for a day index based on plan
 */
export function getSwimSessionForDay(
  swimDays: number[],
  targetDay: number,
  weekNumber: number,
  planKey: SwimPlanKey
): { sessionType: SwimSessionType; prescription: SwimPlanPrescription | null; weekNumber: number } | null {
  const dayPosition = swimDays.indexOf(targetDay);
  if (dayPosition === -1) return null;

  const plan = SWIM_PLANS[planKey];
  if (!plan) return null;

  const effectiveWeek = Math.min(weekNumber, plan.weeks);
  const weekData = plan.weekPrescriptions[effectiveWeek];

  // Check if it's a test week and this is the last session
  const isLastSession = dayPosition === swimDays.length - 1;
  const isTestWeek = weekData?.isTestWeek && isLastSession;

  let sessionType: SwimSessionType;
  if (isTestWeek) {
    sessionType = 'test_1600m';
  } else {
    const order = planKey === 'swim_1600_2d' ? SWIM_SESSION_ORDER_2DAY : SWIM_SESSION_ORDER_3DAY;
    sessionType = order[dayPosition] || 'endurance_swim';
  }

  const prescription = weekData?.sessions?.[dayPosition] || null;

  return { sessionType, prescription, weekNumber: effectiveWeek };
}
