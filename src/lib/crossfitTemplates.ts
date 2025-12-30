/**
 * CrossFit Program Templates
 * Base Camp (Variant A): Focus on movement quality, aerobic base, moderate strength
 * 4-day/week program, 60-75 min sessions
 * 
 * This is SEPARATE from traditional lifting - does NOT share progression
 */

export type CrossFitPlanKey = 'crossfit_base_camp_v1';
export type CrossFitSessionType = 'cf_day_1' | 'cf_day_2' | 'cf_day_3' | 'cf_day_4';
export type CrossFitScoreType = 'rounds_reps' | 'time' | 'completion' | 'intervals';
export type ScaleOption = 'rx' | 'scaled' | 'limited';

export interface CrossFitExercise {
  name: string;
  reps: string;
  notes?: string;
  scaledOption?: string;
  limitedOption?: string;
}

export interface CrossFitMetcon {
  name: string;
  timeFrame: string;
  type: 'amrap' | 'for_time' | 'emom' | 'intervals';
  scoreType: CrossFitScoreType;
  rxExercises: CrossFitExercise[];
  scaledNotes: string;
  limitedNotes: string;
}

export interface CrossFitStrengthBlock {
  name: string;
  sets: string;
  reps: string;
  intensity: string;
  notes?: string;
  scaledOption?: string;
}

export interface CrossFitSkillBlock {
  name: string;
  sets: string;
  reps: string;
  notes?: string;
  scaledOption?: string;
}

export interface CrossFitSession {
  dayNumber: number;
  title: string;
  focus: string;
  duration: string;
  warmup: CrossFitExercise[];
  skillPrimer?: CrossFitSkillBlock[];
  strength?: CrossFitStrengthBlock[];
  metcon: CrossFitMetcon;
  cooldown: CrossFitExercise[];
}

export interface CrossFitWeek {
  weekNumber: number;
  sessions: CrossFitSession[];
  progressionNotes?: string;
}

export interface CrossFitPlan {
  key: CrossFitPlanKey;
  name: string;
  variant: string;
  description: string;
  frequency: number;
  blockLength: number;
  sessionDuration: string;
  goals: string[];
  weeks: CrossFitWeek[];
}

// ============================================================
// SHARED WARMUP & COOLDOWN FOR CROSSFIT
// ============================================================

const CF_GENERAL_WARMUP: CrossFitExercise[] = [
  { name: 'Row / Bike / Jump Rope', reps: '3 min', notes: 'Easy pace to raise heart rate' },
  { name: 'Arm Circles + Leg Swings', reps: '1 min', notes: '30s forward, 30s backward' },
  { name: 'Inchworms', reps: '5 reps', notes: 'Walk hands out to plank, walk back' },
  { name: 'World\'s Greatest Stretch', reps: '3/side', notes: 'Deep hip flexor stretch with rotation' },
  { name: 'PVC Pass-Throughs', reps: '10 reps', notes: 'Shoulder mobility' },
  { name: 'Air Squats', reps: '10 reps', notes: 'Full depth, controlled' },
];

const CF_OLYMPIC_WARMUP: CrossFitExercise[] = [
  ...CF_GENERAL_WARMUP,
  { name: 'Muscle Clean (empty bar)', reps: '5 reps', notes: 'Focus on bar path' },
  { name: 'Front Squats (empty bar)', reps: '5 reps', notes: 'Upright torso' },
  { name: 'Clean Pulls', reps: '5 reps', notes: 'Extension through hips' },
];

const CF_GYMNASTICS_WARMUP: CrossFitExercise[] = [
  ...CF_GENERAL_WARMUP,
  { name: 'Scapular Pull-ups', reps: '10 reps', notes: 'Active hang to engaged' },
  { name: 'Hollow Holds', reps: '3×15s', notes: 'Tight core, lower back pressed down' },
  { name: 'Arch Holds', reps: '3×15s', notes: 'Controlled extension' },
];

const CF_COOLDOWN: CrossFitExercise[] = [
  { name: 'Easy Row / Bike', reps: '3 min', notes: 'Zone 1, nasal breathing' },
  { name: 'Foam Roll', reps: '2 min', notes: 'Target worked areas' },
  { name: 'Couch Stretch', reps: '60s/side', notes: 'Deep hip flexor stretch' },
  { name: 'Pigeon Stretch', reps: '60s/side', notes: 'Hip opener' },
  { name: 'Child\'s Pose', reps: '60s', notes: 'Arms extended, deep breathing' },
  { name: 'Box Breathing', reps: '2 min', notes: '4s in, 4s hold, 4s out, 4s hold' },
];

// ============================================================
// WEEK 1-4 SESSION DEFINITIONS (Base Camp Variant A)
// ============================================================

const createWeekSessions = (weekNum: number): CrossFitSession[] => {
  // Slight progressions by week
  const cleanReps = weekNum <= 2 ? '3' : '2';
  const cleanSets = weekNum <= 2 ? '5' : '6';
  const squatReps = weekNum === 1 ? '5' : weekNum === 2 ? '4' : weekNum === 3 ? '4' : '3';
  const squatSets = weekNum === 1 ? '4' : '5';
  const dlReps = weekNum === 1 ? '5' : weekNum === 2 ? '4' : weekNum === 3 ? '3' : '3';
  const dlSets = weekNum === 1 ? '4' : '5';
  const amrapTime = weekNum <= 2 ? '10' : weekNum === 3 ? '12' : '14';
  const longMetconTime = weekNum === 1 ? '18' : weekNum === 2 ? '20' : weekNum === 3 ? '22' : '25';

  return [
    // Day 1: Olympic Technique + Short Engine
    {
      dayNumber: 1,
      title: 'Olympic Technique + Short Engine',
      focus: 'Clean technique work at submaximal loads, followed by a short metabolic effort',
      duration: '60-70 min',
      warmup: CF_OLYMPIC_WARMUP,
      skillPrimer: [
        { name: 'High Hang Clean', sets: '3', reps: '3', notes: 'Focus on fast elbows, full catch' },
        { name: 'Hang Clean (above knee)', sets: '2', reps: '3', notes: 'Speed through the middle' },
      ],
      strength: [
        { 
          name: 'Power Clean', 
          sets: cleanSets, 
          reps: cleanReps, 
          intensity: 'RPE 6-7', 
          notes: 'Build across sets. Focus on speed and positions, not max load.',
          scaledOption: 'DB Power Clean'
        },
      ],
      metcon: {
        name: 'Base Engine',
        timeFrame: `${amrapTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Power Clean', reps: weekNum <= 2 ? '7' : '9', notes: '95/65 lb', scaledOption: '65/45 lb', limitedOption: 'DB Clean 35/25' },
          { name: 'Pull-ups', reps: '7', scaledOption: 'Ring Rows', limitedOption: 'Bent Over Rows' },
          { name: 'Wall Balls', reps: weekNum <= 2 ? '10' : '14', notes: '20/14 lb', scaledOption: '14/10 lb', limitedOption: 'Goblet Squats' },
        ],
        scaledNotes: 'Reduce barbell weight, sub ring rows for pull-ups',
        limitedNotes: 'Use dumbbells for cleans, bent over rows, goblet squats',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 2: Squat Strength + Mixed Modal
    {
      dayNumber: 2,
      title: 'Squat Strength + Mixed Modal',
      focus: 'Back squat building at moderate intensity, followed by mixed modal conditioning',
      duration: '65-75 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Goblet Squat Hold', sets: '2', reps: '30s', notes: 'Deep position, vertical torso' },
        { name: 'Paused Back Squat (empty bar)', sets: '2', reps: '5', notes: '2s pause at bottom' },
      ],
      strength: [
        { 
          name: 'Back Squat', 
          sets: squatSets, 
          reps: squatReps, 
          intensity: 'RPE 7-8', 
          notes: 'Build across sets. Week ' + weekNum + ' of 4.',
          scaledOption: 'Goblet Squat'
        },
      ],
      metcon: {
        name: 'Mixed Modal',
        timeFrame: '14-16 min AMRAP',
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Row / Run', reps: '250m / 200m', limitedOption: 'Bike 400m' },
          { name: 'Box Jumps', reps: '12', notes: '24/20 in', scaledOption: 'Box Step-ups', limitedOption: 'Air Squats x20' },
          { name: 'Push Press', reps: '9', notes: '95/65 lb', scaledOption: '65/45 lb', limitedOption: 'DB Push Press 35/25' },
          { name: 'Pull-ups', reps: '6', scaledOption: 'Banded Pull-ups', limitedOption: 'Ring Rows' },
        ],
        scaledNotes: 'Lower box height, reduce barbell weight, add band for pull-ups',
        limitedNotes: 'Bike instead of row/run, step-ups or air squats, DB movements',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 3: Gymnastics Skill + Intervals
    {
      dayNumber: 3,
      title: 'Gymnastics Skill + Intervals',
      focus: 'Strict gymnastics strength progression, followed by interval conditioning',
      duration: '60-70 min',
      warmup: CF_GYMNASTICS_WARMUP,
      skillPrimer: [
        { name: 'Strict Pull-up Negatives', sets: '3', reps: '3-5', notes: '3-5s lowering', scaledOption: 'Banded Strict Pull-ups' },
        { name: 'Ring Dip Negatives or Dips', sets: '3', reps: '3-5', notes: '3s lowering', scaledOption: 'Box Dips' },
      ],
      strength: [
        { 
          name: 'Strict Gymnastics Work', 
          sets: '4', 
          reps: 'Max quality reps', 
          intensity: 'Controlled', 
          notes: 'Choose: Strict pull-ups, HSPUs, muscle-up progressions. Focus on form over volume.',
          scaledOption: 'Banded variations or negatives'
        },
      ],
      metcon: {
        name: 'Interval Conditioning',
        timeFrame: '5-6 rounds',
        type: 'intervals',
        scoreType: 'intervals',
        rxExercises: [
          { name: 'Row / Bike / Run', reps: '400m / 500m / 300m', notes: ':90-2:00 work' },
          { name: 'Rest', reps: ':90-2:00', notes: 'Track avg pace across rounds' },
        ],
        scaledNotes: 'Reduce distance or extend rest as needed',
        limitedNotes: 'Use available cardio equipment. Jump rope 100 singles if no machine.',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 4: Hinge Strength + Longer Metcon
    {
      dayNumber: 4,
      title: 'Hinge Strength + Longer Metcon',
      focus: 'Deadlift at submaximal loads with speed emphasis, followed by a longer mixed-modal piece',
      duration: '65-75 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Romanian Deadlift (empty bar)', sets: '2', reps: '8', notes: 'Hamstring stretch emphasis' },
        { name: 'Kettlebell Swings', sets: '2', reps: '10', notes: 'Hip snap' },
      ],
      strength: [
        { 
          name: 'Deadlift', 
          sets: dlSets, 
          reps: dlReps, 
          intensity: 'RPE ≤8', 
          notes: 'Speed off the floor. Reset each rep. Week ' + weekNum + ' of 4.',
          scaledOption: 'Trap Bar Deadlift or DB RDL'
        },
      ],
      metcon: {
        name: 'Endurance Chipper',
        timeFrame: `${longMetconTime} min (for time or cap)`,
        type: 'for_time',
        scoreType: 'time',
        rxExercises: [
          { name: 'Run', reps: '800m', limitedOption: 'Row 1000m or Bike 1600m' },
          { name: 'Kettlebell Swings', reps: '30', notes: '53/35 lb', scaledOption: '35/26 lb', limitedOption: 'DB Swings' },
          { name: 'Burpees', reps: '20', scaledOption: 'Step-back Burpees' },
          { name: 'Thrusters', reps: '15', notes: '75/55 lb', scaledOption: '55/35 lb', limitedOption: 'DB Thrusters 30/20' },
          { name: 'Toes-to-Bar', reps: '15', scaledOption: 'Hanging Knee Raises', limitedOption: 'V-ups' },
          { name: 'Run', reps: '400m', limitedOption: 'Row 500m or Bike 800m' },
        ],
        scaledNotes: 'Reduce weights, modify gymnastics movements',
        limitedNotes: 'Substitute running for rowing/biking, use DBs for barbell movements',
      },
      cooldown: CF_COOLDOWN,
    },
  ];
};

// ============================================================
// CROSSFIT BASE CAMP PLAN (VARIANT A)
// ============================================================

export const CROSSFIT_BASE_CAMP_PLAN: CrossFitPlan = {
  key: 'crossfit_base_camp_v1',
  name: 'CrossFit Base Camp',
  variant: 'A',
  description: 'Foundation building with emphasis on movement quality, aerobic base, and moderate strength',
  frequency: 4,
  blockLength: 4,
  sessionDuration: '60-75 min',
  goals: [
    'Develop movement proficiency across CrossFit domains',
    'Build aerobic capacity without excessive intensity',
    'Establish strength baselines with submax loading',
    'Learn scaling and modification strategies',
  ],
  weeks: [
    { weekNumber: 1, sessions: createWeekSessions(1), progressionNotes: 'Foundation week. Focus on form and pacing.' },
    { weekNumber: 2, sessions: createWeekSessions(2), progressionNotes: 'Slight load increases. Maintain movement quality.' },
    { weekNumber: 3, sessions: createWeekSessions(3), progressionNotes: 'Increased density and volume. Push pacing slightly.' },
    { weekNumber: 4, sessions: createWeekSessions(4), progressionNotes: 'Peak volume. Reduce rest periods where possible.' },
  ],
};

export const CROSSFIT_PLANS: Record<CrossFitPlanKey, CrossFitPlan> = {
  crossfit_base_camp_v1: CROSSFIT_BASE_CAMP_PLAN,
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Get session for a specific day and week
 */
export function getCrossFitSession(
  planKey: CrossFitPlanKey,
  weekNumber: number,
  dayNumber: number
): CrossFitSession | null {
  const plan = CROSSFIT_PLANS[planKey];
  if (!plan) return null;
  
  const weekIndex = (weekNumber - 1) % plan.weeks.length;
  const week = plan.weeks[weekIndex];
  
  return week.sessions.find(s => s.dayNumber === dayNumber) || null;
}

/**
 * Get all sessions for a week
 */
export function getCrossFitWeekSessions(
  planKey: CrossFitPlanKey,
  weekNumber: number
): CrossFitSession[] {
  const plan = CROSSFIT_PLANS[planKey];
  if (!plan) return [];
  
  const weekIndex = (weekNumber - 1) % plan.weeks.length;
  return plan.weeks[weekIndex]?.sessions || [];
}

/**
 * Map selected training days to CrossFit sessions
 * Returns: { [dayOfWeek]: CrossFitSession }
 */
export function mapCrossFitDaysToSessions(
  planKey: CrossFitPlanKey,
  weekNumber: number,
  selectedDays: number[] // 0-6 (Sun-Sat)
): Map<number, CrossFitSession> {
  const sessions = getCrossFitWeekSessions(planKey, weekNumber);
  const result = new Map<number, CrossFitSession>();
  
  // Sort selected days and map sequentially to sessions
  const sortedDays = [...selectedDays].sort((a, b) => a - b);
  
  sessions.forEach((session, idx) => {
    if (sortedDays[idx] !== undefined) {
      result.set(sortedDays[idx], session);
    }
  });
  
  return result;
}

// Session order for day assignment
export const CF_SESSION_ORDER: number[] = [1, 2, 3, 4];

// Default CrossFit training days (Mon, Tue, Thu, Fri)
export const DEFAULT_CROSSFIT_DAYS: number[] = [1, 2, 4, 5];

/**
 * Strain scores for fatigue system
 */
export const CROSSFIT_STRAIN_SCORES: Record<CrossFitSessionType, number> = {
  cf_day_1: 3, // Olympic + Short Metcon
  cf_day_2: 4, // Squat + Mixed Modal (higher)
  cf_day_3: 3, // Gymnastics + Intervals
  cf_day_4: 4, // Hinge + Long Metcon (higher)
};
