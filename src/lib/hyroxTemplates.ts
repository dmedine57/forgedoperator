/**
 * HYROX Program Templates
 * HYROX Operator Lite: Beginner/Intermediate (4-5 days/week, 8 weeks)
 * HYROX Operator Pro: Advanced/Competitive (5-6 days/week, 8 weeks)
 * 
 * HYROX racing: sustained running + fixed functional stations under fatigue
 */

export type HyroxPlanKey = 'hyrox_lite_v1' | 'hyrox_pro_v1';
export type HyroxSessionType = 
  | 'hyrox_strength_engine'     // Mon - Strength + Short Engine
  | 'hyrox_run_intervals'       // Tue - Run Intervals + Pull
  | 'hyrox_stations'            // Wed - HYROX Stations / Chipper
  | 'hyrox_strength_endurance'  // Thu - Strength Endurance + Carries
  | 'hyrox_long_engine'         // Fri - Long Engine
  | 'hyrox_zone2';              // Sat - Optional Zone 2 / Simulation

export interface HyroxExercise {
  name: string;
  reps: string;
  notes?: string;
  scaledOption?: string;
}

export interface HyroxStrengthBlock {
  name: string;
  sets: string;
  reps: string;
  intensity: string;
  notes?: string;
  scaledOption?: string;
}

export interface HyroxConditioning {
  name: string;
  timeFrame: string;
  type: 'rounds' | 'for_time' | 'amrap' | 'intervals' | 'steady';
  exercises: HyroxExercise[];
  notes?: string;
  scaledNotes?: string;
}

export interface HyroxSession {
  dayNumber: number;
  sessionType: HyroxSessionType;
  title: string;
  focus: string;
  duration: string;
  warmup: HyroxExercise[];
  strength?: HyroxStrengthBlock[];
  conditioning: HyroxConditioning;
  accessory?: HyroxExercise[];
  cooldown: HyroxExercise[];
}

export interface HyroxWeek {
  weekNumber: number;
  phase: 'accumulation' | 'build' | 'intensification' | 'peak' | 'deload';
  coachNotes: string;
  sessions: HyroxSession[];
}

export interface HyroxPlan {
  key: HyroxPlanKey;
  name: string;
  description: string;
  level: 'beginner' | 'advanced';
  frequency: number;
  weeks: number;
  sessionDuration: string;
  goals: string[];
  weeklyStructure: HyroxWeek[];
}

// ============================================================
// SHARED WARMUP & COOLDOWN FOR HYROX
// ============================================================

const HYROX_GENERAL_WARMUP: HyroxExercise[] = [
  { name: 'Row / Bike / Jump Rope', reps: '3 min', notes: 'Easy pace to raise heart rate' },
  { name: 'Leg Swings (front/lateral)', reps: '10/side' },
  { name: 'Walking Lunges', reps: '10/side', notes: 'Controlled depth' },
  { name: 'Inchworms', reps: '5 reps', notes: 'Walk hands out to plank' },
  { name: 'Air Squats', reps: '10 reps', notes: 'Full depth' },
  { name: 'Arm Circles', reps: '30s', notes: 'Forward then backward' },
];

const HYROX_RUN_WARMUP: HyroxExercise[] = [
  { name: 'Easy Jog', reps: '3-5 min', notes: 'Nasal breathing' },
  { name: 'A-Skips', reps: '2×20m' },
  { name: 'B-Skips', reps: '2×20m' },
  { name: 'Leg Swings', reps: '10/side' },
  { name: 'Strides', reps: '4×50m', notes: 'Build to 75-80% effort' },
];

const HYROX_COOLDOWN: HyroxExercise[] = [
  { name: 'Easy Walk or Bike', reps: '3 min', notes: 'Zone 1, controlled breathing' },
  { name: 'Foam Roll', reps: '2 min', notes: 'Quads, hamstrings, calves' },
  { name: 'Couch Stretch', reps: '60s/side' },
  { name: 'Pigeon Stretch', reps: '60s/side' },
  { name: 'Box Breathing', reps: '2 min', notes: '4s in, 4s hold, 4s out, 4s hold' },
];

// ============================================================
// HYROX OPERATOR LITE (Beginner/Intermediate) - 8 WEEKS
// ============================================================

const createLiteWeekSessions = (weekNum: number, phase: 'accumulation' | 'build' | 'intensification' | 'peak' | 'deload'): HyroxSession[] => {
  // Progression by week
  const isDeload = phase === 'deload';
  const dlSets = isDeload ? '3' : weekNum <= 2 ? '4' : '4';
  const dlReps = isDeload ? '5' : weekNum <= 2 ? '6' : weekNum <= 4 ? '5' : '5';
  const dlIntensity = isDeload ? '60%' : weekNum <= 2 ? '60-65%' : weekNum <= 4 ? '65-70%' : '70%';
  
  const amrapTime = isDeload ? '10' : weekNum <= 2 ? '12' : weekNum <= 4 ? '15' : '18';
  const intervalReps = isDeload ? '4' : weekNum <= 2 ? '5' : weekNum <= 4 ? '6' : '6';
  const longTime = isDeload ? '20' : weekNum <= 2 ? '25' : weekNum <= 4 ? '30' : '35';

  return [
    // Day 1: Strength Basics + Short Conditioning
    {
      dayNumber: 1,
      sessionType: 'hyrox_strength_engine',
      title: 'Strength Basics + Short Conditioning',
      focus: 'Build foundational strength, then learn to run after lifting',
      duration: '60-70 min',
      warmup: HYROX_GENERAL_WARMUP,
      strength: [
        {
          name: 'Trap Bar Deadlift',
          sets: dlSets,
          reps: dlReps,
          intensity: dlIntensity,
          notes: 'Controlled tempo. No grinding reps.',
          scaledOption: 'Goblet Deadlift or RDL',
        },
      ],
      conditioning: {
        name: 'Short Engine',
        timeFrame: `3-4 Rounds`,
        type: 'rounds',
        exercises: [
          { name: 'Run', reps: '400m', scaledOption: 'Row 500m' },
          { name: 'Deadlifts', reps: '10', notes: '50-60% of strength weight' },
          { name: 'Wall Balls', reps: '12', notes: '14/10 lb', scaledOption: 'Med-ball Thrusters' },
        ],
        notes: 'Learn to run after lifting, not survive it.',
        scaledNotes: 'Reduce weight, focus on movement quality',
      },
      accessory: [
        { name: 'Hanging Knee Raise', reps: '3×10-12' },
      ],
      cooldown: HYROX_COOLDOWN,
    },

    // Day 2: Easy Run Intervals + Core
    {
      dayNumber: 2,
      sessionType: 'hyrox_run_intervals',
      title: 'Easy Run Intervals + Core',
      focus: 'Build aerobic capacity with paced intervals',
      duration: '45-55 min',
      warmup: HYROX_RUN_WARMUP,
      conditioning: {
        name: 'Run Intervals',
        timeFrame: `${intervalReps}×800m`,
        type: 'intervals',
        exercises: [
          { name: '800m Repeats', reps: `${intervalReps} reps`, notes: 'Moderate pace (RPE 6-7), 2:00-2:30 rest' },
        ],
        notes: 'Consistent pacing across all intervals. Rest fully.',
      },
      accessory: [
        { name: 'Dead Bugs', reps: '3×10/side' },
        { name: 'Hollow Holds', reps: '3×20s' },
      ],
      cooldown: HYROX_COOLDOWN,
    },

    // Day 3: HYROX Skills / Stations (Low Load)
    {
      dayNumber: 3,
      sessionType: 'hyrox_stations',
      title: 'HYROX Skills / Stations',
      focus: 'Practice HYROX-specific movements with moderate loads',
      duration: '55-65 min',
      warmup: HYROX_GENERAL_WARMUP,
      conditioning: {
        name: 'Station Practice',
        timeFrame: `${isDeload ? '20' : '25-30'} min (for time with cap)`,
        type: 'for_time',
        exercises: [
          { name: 'Ski Erg', reps: '500m', scaledOption: 'Row 500m' },
          { name: 'Sled Push', reps: '25m', notes: 'Light-moderate load', scaledOption: 'Plate Push' },
          { name: 'Sled Pull', reps: '25m', notes: 'Light-moderate load', scaledOption: 'Band Rows' },
          { name: 'Farmers Carry', reps: '50m', notes: 'Moderate dumbbells' },
          { name: 'Sandbag Carry', reps: '50m', scaledOption: 'Goblet Carry' },
          { name: 'Wall Balls', reps: '30', notes: '14/10 lb' },
          { name: 'Run', reps: '400m' },
        ],
        notes: 'Focus on transitions and efficiency, not speed.',
        scaledNotes: 'Reduce distances and loads. Use alternatives as needed.',
      },
      cooldown: HYROX_COOLDOWN,
    },

    // Day 4: Strength Endurance + Carries
    {
      dayNumber: 4,
      sessionType: 'hyrox_strength_endurance',
      title: 'Strength Endurance + Carries',
      focus: 'Build muscular endurance under moderate fatigue',
      duration: '55-65 min',
      warmup: HYROX_GENERAL_WARMUP,
      strength: [
        {
          name: weekNum % 2 === 1 ? 'Tempo Goblet Squat' : 'Paused Front Squat',
          sets: '4',
          reps: '8',
          intensity: '60-65%',
          notes: '3s lowering',
        },
      ],
      conditioning: {
        name: 'Carries + Conditioning',
        timeFrame: `${isDeload ? '10' : '15-18'} min AMRAP`,
        type: 'amrap',
        exercises: [
          { name: 'Farmers Carry', reps: '50m', notes: 'Heavy but smooth' },
          { name: 'Walking Lunges', reps: '20 steps' },
          { name: 'Sit-Ups', reps: '15' },
          { name: 'Burpees', reps: '8', scaledOption: 'Step-back Burpees' },
        ],
        scaledNotes: 'Reduce carry weight and burpee volume',
      },
      cooldown: HYROX_COOLDOWN,
    },

    // Day 5 (Optional): Zone 2 Cardio
    {
      dayNumber: 5,
      sessionType: 'hyrox_zone2',
      title: 'Zone 2 / Easy Aerobic',
      focus: 'Active recovery and aerobic base building',
      duration: '45-60 min',
      warmup: [{ name: 'Easy Movement', reps: '2 min' }],
      conditioning: {
        name: 'Zone 2 Session',
        timeFrame: `${isDeload ? '30' : '40-60'} min`,
        type: 'steady',
        exercises: [
          { name: 'Easy Run or Bike', reps: 'Duration above', notes: 'Nasal breathing, conversational pace' },
        ],
        notes: 'Stay in Zone 2. Nose breathing encouraged.',
      },
      cooldown: HYROX_COOLDOWN,
    },
  ];
};

const LITE_COACH_NOTES: Record<number, string> = {
  1: 'Orientation week. Learn the rhythm, not prove anything. If it feels too easy, that\'s intentional.',
  2: 'Consistency first. Show up, move well, finish feeling capable of more. Building a protective base.',
  3: 'Controlled progress. Slight increases in load and distance. Maintain movement quality.',
  4: 'Confidence building. Workouts feel familiar. You\'re learning to move under mild fatigue without panic.',
  5: 'Fatigue awareness. Pay attention to breathing, heart rate recovery, and how you feel after sessions.',
  6: 'Efficiency week. Nothing new—execution improves. Move cleaner. Rest less between stations.',
  7: 'Confidence week. No new stressors. Practice what you\'ve built.',
  8: 'Deload & sharpen. Reduce volume 30-40%, keep intensity moderate. Focus on sleep, mobility, breathing.',
};

export const HYROX_LITE_PLAN: HyroxPlan = {
  key: 'hyrox_lite_v1',
  name: 'HYROX Operator Lite',
  description: 'Base conditioning and race prep for beginners and intermediate athletes. Build aerobic capacity, pacing discipline, and functional strength without burnout.',
  level: 'beginner',
  frequency: 5,
  weeks: 8,
  sessionDuration: '45-70 min',
  goals: [
    'Build aerobic capacity and pacing discipline',
    'Develop functional strength without max lifting',
    'Introduce HYROX movements gradually',
    'Prevent overuse injuries and overreaching',
  ],
  weeklyStructure: [
    { weekNumber: 1, phase: 'accumulation', coachNotes: LITE_COACH_NOTES[1], sessions: createLiteWeekSessions(1, 'accumulation') },
    { weekNumber: 2, phase: 'accumulation', coachNotes: LITE_COACH_NOTES[2], sessions: createLiteWeekSessions(2, 'accumulation') },
    { weekNumber: 3, phase: 'build', coachNotes: LITE_COACH_NOTES[3], sessions: createLiteWeekSessions(3, 'build') },
    { weekNumber: 4, phase: 'build', coachNotes: LITE_COACH_NOTES[4], sessions: createLiteWeekSessions(4, 'build') },
    { weekNumber: 5, phase: 'intensification', coachNotes: LITE_COACH_NOTES[5], sessions: createLiteWeekSessions(5, 'intensification') },
    { weekNumber: 6, phase: 'intensification', coachNotes: LITE_COACH_NOTES[6], sessions: createLiteWeekSessions(6, 'intensification') },
    { weekNumber: 7, phase: 'peak', coachNotes: LITE_COACH_NOTES[7], sessions: createLiteWeekSessions(7, 'peak') },
    { weekNumber: 8, phase: 'deload', coachNotes: LITE_COACH_NOTES[8], sessions: createLiteWeekSessions(8, 'deload') },
  ],
};

// ============================================================
// HYROX OPERATOR PRO (Advanced/Competitive) - 8 WEEKS
// ============================================================

const createProWeekSessions = (weekNum: number, phase: 'accumulation' | 'build' | 'intensification' | 'peak' | 'deload'): HyroxSession[] => {
  const isDeload = phase === 'deload';
  const isPeak = phase === 'peak';
  
  // Heavy strength progressions
  const dlSets = isDeload ? '3' : weekNum <= 2 ? '5' : weekNum <= 4 ? '5' : isPeak ? '5' : '5';
  const dlReps = isDeload ? '3' : weekNum <= 2 ? '5' : weekNum <= 4 ? '4' : isPeak ? '2' : '3';
  const dlIntensity = isDeload ? '70%' : weekNum <= 2 ? '70-75%' : weekNum <= 4 ? '77-80%' : isPeak ? '88%' : '82-85%';
  
  const intervalDist = isDeload ? '800m' : weekNum <= 4 ? '800m' : '1k';
  const intervalReps = isDeload ? '4' : weekNum <= 2 ? '6' : weekNum <= 4 ? '7' : isPeak ? '4' : '5';
  const longTime = isDeload ? '25' : weekNum <= 2 ? '40' : weekNum <= 4 ? '42' : isPeak ? '38' : '45';

  return [
    // Day 1: Heavy Strength + Short Engine
    {
      dayNumber: 1,
      sessionType: 'hyrox_strength_engine',
      title: 'Heavy Strength + Short Engine',
      focus: 'Maintain strength under fatigue',
      duration: '70-85 min',
      warmup: HYROX_GENERAL_WARMUP,
      strength: [
        {
          name: 'Trap Bar Deadlift',
          sets: dlSets,
          reps: dlReps,
          intensity: dlIntensity,
          notes: weekNum <= 2 ? 'Build across sets' : 'No missed reps allowed',
        },
      ],
      conditioning: {
        name: 'Short Engine',
        timeFrame: '4-5 Rounds',
        type: 'rounds',
        exercises: [
          { name: 'Run', reps: '400m' },
          { name: 'Deadlifts', reps: '12', notes: '50-60%' },
          { name: 'Wall Balls', reps: '15', notes: '20/14 lb' },
        ],
        notes: 'Learn to run after lifting, not survive it.',
      },
      accessory: [
        { name: 'Hanging Knee Raise / TTB', reps: '12-15' },
      ],
      cooldown: HYROX_COOLDOWN,
    },

    // Day 2: Run Intervals + Upper Pull
    {
      dayNumber: 2,
      sessionType: 'hyrox_run_intervals',
      title: 'Run Intervals + Upper Pull',
      focus: 'Build repeatable running performance at race pace',
      duration: '60-75 min',
      warmup: HYROX_RUN_WARMUP,
      conditioning: {
        name: 'Run Intervals',
        timeFrame: `${intervalReps}×${intervalDist}`,
        type: 'intervals',
        exercises: [
          { name: `${intervalDist} Repeats`, reps: `${intervalReps} reps`, notes: 'Projected HYROX pace, 2:00-2:30 rest' },
        ],
        notes: 'Consistent pacing. Track splits.',
      },
      accessory: [
        { name: 'Pull-ups', reps: 'Accumulate 50-75', notes: 'Strict, banded, or ring rows' },
        { name: 'Hollow Holds or Dead Bugs', reps: '3×20s' },
      ],
      cooldown: HYROX_COOLDOWN,
    },

    // Day 3: HYROX Chipper / Station Day
    {
      dayNumber: 3,
      sessionType: 'hyrox_stations',
      title: 'HYROX Chipper / Station Day',
      focus: 'Race-simulation with competition-style stations',
      duration: '70-85 min',
      warmup: HYROX_GENERAL_WARMUP,
      conditioning: {
        name: 'HYROX Simulation',
        timeFrame: `${isDeload ? '25' : '30-35'} min cap`,
        type: 'for_time',
        exercises: [
          { name: 'Ski Erg', reps: '1k' },
          { name: 'Sled Push', reps: '50m', notes: 'Heavy' },
          { name: 'Sled Pull', reps: '50m', notes: 'Heavy' },
          { name: 'Farmers Carry', reps: '80m' },
          { name: 'Sandbag Carry', reps: '100m' },
          { name: 'Wall Balls', reps: '50', notes: '20/14 lb' },
          { name: 'Run', reps: '1k' },
        ],
        notes: 'This day directly mirrors HYROX race flow.',
        scaledNotes: 'Reduce sled loads and distances as needed.',
      },
      cooldown: HYROX_COOLDOWN,
    },

    // Day 4: Strength Endurance + Station Prep
    {
      dayNumber: 4,
      sessionType: 'hyrox_strength_endurance',
      title: 'Strength Endurance + Station Prep',
      focus: 'Build durability under sustained load',
      duration: '65-80 min',
      warmup: HYROX_GENERAL_WARMUP,
      strength: [
        {
          name: weekNum % 4 === 1 ? 'Tempo Deadlift' : weekNum % 4 === 2 ? 'Paused Squat' : weekNum % 4 === 3 ? 'Front Squat' : 'RDL',
          sets: '4',
          reps: '8',
          intensity: '60-65%',
          notes: 'Rotate weekly for variety',
        },
      ],
      conditioning: {
        name: 'Carries + AMRAP',
        timeFrame: `${isDeload ? '12' : '15-18'} min AMRAP`,
        type: 'amrap',
        exercises: [
          { name: 'Farmers Carry', reps: '50m', notes: 'Heavy but smooth' },
          { name: 'Walking Lunges', reps: '20' },
          { name: 'Sit-Ups', reps: '15' },
          { name: 'Burpees', reps: '10' },
        ],
      },
      accessory: [
        { name: 'Farmers Carry (additional)', reps: '4×50m' },
      ],
      cooldown: HYROX_COOLDOWN,
    },

    // Day 5: Long Engine (Race Feel)
    {
      dayNumber: 5,
      sessionType: 'hyrox_long_engine',
      title: 'Long Engine (Race Feel)',
      focus: 'Build endurance under continuous work',
      duration: '70-90 min',
      warmup: HYROX_GENERAL_WARMUP,
      conditioning: {
        name: 'Long Continuous AMRAP',
        timeFrame: `${longTime}-${isDeload ? '30' : '45'} min AMRAP`,
        type: 'amrap',
        exercises: [
          { name: 'Run', reps: '1k' },
          { name: 'Air Squats', reps: '50' },
          { name: 'Sit-Ups', reps: '30' },
          { name: 'Pull-ups or Ring Rows', reps: '20' },
        ],
        notes: 'No redlining early. Nose breathing encouraged. Negative splits goal.',
      },
      cooldown: HYROX_COOLDOWN,
    },

    // Day 6 (Optional): Zone 2 or Skills
    {
      dayNumber: 6,
      sessionType: 'hyrox_zone2',
      title: 'Zone 2 / Simulation (Optional)',
      focus: 'Recovery or additional race simulation',
      duration: '60-75 min',
      warmup: [{ name: 'Easy Movement', reps: '3 min' }],
      conditioning: {
        name: 'Choose One',
        timeFrame: '60 min',
        type: 'steady',
        exercises: [
          { name: 'Zone 2 Run or Bike', reps: '60 min', notes: 'OR 3-4 HYROX simulation rounds' },
        ],
        notes: 'If simulation: 800m Run + Sled Push + Farmers Carry + Wall Balls',
      },
      cooldown: HYROX_COOLDOWN,
    },
  ];
};

const PRO_COACH_NOTES: Record<number, string> = {
  1: 'Establish the standard. Every rep, run, and transition executed with intention. No sloppy work.',
  2: 'Volume discipline. Volume increases slightly, intensity stays controlled.',
  3: 'Pressure introduction. Runs feel harder. Maintain mechanics, stay patient, control breathing.',
  4: 'Execution under fatigue. Focus on smooth transitions, no unnecessary breaks, staying mentally neutral.',
  5: 'Race specificity. You\'ll feel heavy legs, elevated HR, reduced explosiveness. Execute anyway.',
  6: 'Stress tolerance. Hardest week. Sleep, nutrition, warm-ups matter. Quality > volume.',
  7: 'Peak control. Intensity high, volume drops. You should feel sharp—not exhausted.',
  8: 'Sharpen & trust. No fitness gained here. Only readiness. Move fast, stop early. The work is done.',
};

export const HYROX_PRO_PLAN: HyroxPlan = {
  key: 'hyrox_pro_v1',
  name: 'HYROX Operator Pro',
  description: 'Race-specific performance training for experienced hybrid and competitive athletes preparing for HYROX Open, Pro, or Elite divisions.',
  level: 'advanced',
  frequency: 6,
  weeks: 8,
  sessionDuration: '60-90 min',
  goals: [
    'Maintain strength under fatigue',
    'Improve repeatable running performance',
    'Train HYROX station efficiency',
    'Prepare for race-day stress and transitions',
  ],
  weeklyStructure: [
    { weekNumber: 1, phase: 'accumulation', coachNotes: PRO_COACH_NOTES[1], sessions: createProWeekSessions(1, 'accumulation') },
    { weekNumber: 2, phase: 'accumulation', coachNotes: PRO_COACH_NOTES[2], sessions: createProWeekSessions(2, 'accumulation') },
    { weekNumber: 3, phase: 'build', coachNotes: PRO_COACH_NOTES[3], sessions: createProWeekSessions(3, 'build') },
    { weekNumber: 4, phase: 'build', coachNotes: PRO_COACH_NOTES[4], sessions: createProWeekSessions(4, 'build') },
    { weekNumber: 5, phase: 'intensification', coachNotes: PRO_COACH_NOTES[5], sessions: createProWeekSessions(5, 'intensification') },
    { weekNumber: 6, phase: 'intensification', coachNotes: PRO_COACH_NOTES[6], sessions: createProWeekSessions(6, 'intensification') },
    { weekNumber: 7, phase: 'peak', coachNotes: PRO_COACH_NOTES[7], sessions: createProWeekSessions(7, 'peak') },
    { weekNumber: 8, phase: 'deload', coachNotes: PRO_COACH_NOTES[8], sessions: createProWeekSessions(8, 'deload') },
  ],
};

// ============================================================
// EXPORTS AND HELPERS
// ============================================================

export const HYROX_PLANS: Record<HyroxPlanKey, HyroxPlan> = {
  hyrox_lite_v1: HYROX_LITE_PLAN,
  hyrox_pro_v1: HYROX_PRO_PLAN,
};

export const DEFAULT_HYROX_DAYS: Record<HyroxPlanKey, number[]> = {
  hyrox_lite_v1: [1, 2, 3, 4, 5],  // Mon-Fri (5 days)
  hyrox_pro_v1: [1, 2, 3, 4, 5, 6], // Mon-Sat (6 days)
};

export const HYROX_SESSION_ORDER: HyroxSessionType[] = [
  'hyrox_strength_engine',
  'hyrox_run_intervals',
  'hyrox_stations',
  'hyrox_strength_endurance',
  'hyrox_long_engine',
  'hyrox_zone2',
];

/**
 * Get the session for a specific day based on plan and week
 */
export function getHyroxSessionForDay(
  planKey: HyroxPlanKey,
  weekNumber: number,
  dayIndex: number
): HyroxSession | null {
  const plan = HYROX_PLANS[planKey];
  if (!plan) return null;
  
  const weekIdx = ((weekNumber - 1) % plan.weeks) % plan.weeklyStructure.length;
  const week = plan.weeklyStructure[weekIdx];
  if (!week) return null;
  
  // Find session matching dayIndex
  return week.sessions.find(s => s.dayNumber === dayIndex + 1) || null;
}

/**
 * Get phase label for display
 */
export function getPhaseLabel(phase: HyroxWeek['phase']): string {
  const labels: Record<HyroxWeek['phase'], string> = {
    accumulation: 'Accumulation',
    build: 'Build',
    intensification: 'Intensification',
    peak: 'Peak',
    deload: 'Deload',
  };
  return labels[phase];
}

/**
 * Get the current week's coach notes
 */
export function getWeekCoachNotes(planKey: HyroxPlanKey, weekNumber: number): string {
  const plan = HYROX_PLANS[planKey];
  if (!plan) return '';
  
  const weekIdx = ((weekNumber - 1) % plan.weeks) % plan.weeklyStructure.length;
  return plan.weeklyStructure[weekIdx]?.coachNotes || '';
}
