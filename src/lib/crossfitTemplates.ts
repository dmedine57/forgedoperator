/**
 * CrossFit Program Templates
 * Base Camp (Variant A): Focus on movement quality, aerobic base, moderate strength
 * 4-day/week program, 60-75 min sessions
 * 
 * This is SEPARATE from traditional lifting - does NOT share progression
 */

export type CrossFitPlanKey = 'crossfit_base_camp_v1' | 'crossfit_forge_fire_v1' | 'crossfit_operator_engine_v1' | 'crossfit_peak_test_v1';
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

export interface CrossFitTimerConfig {
  timer_type: 'amrap' | 'for_time' | 'intervals' | 'emom' | null;
  duration_sec?: number;
  interval_work_sec?: number;
  interval_rest_sec?: number;
  interval_rounds?: number;
  emom_minutes?: number;
  emom_total_minutes?: number;
}

export interface CrossFitMetcon {
  name: string;
  timeFrame: string;
  type: 'amrap' | 'for_time' | 'emom' | 'intervals';
  scoreType: CrossFitScoreType;
  rxExercises: CrossFitExercise[];
  scaledNotes: string;
  limitedNotes: string;
  timerConfig?: CrossFitTimerConfig;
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

// ============================================================
// CROSSFIT FORGE & FIRE PLAN (VARIANT B)
// ============================================================

const createForgeFireSessions = (weekNum: number): CrossFitSession[] => {
  // Variant B progressions: density focus, not volume
  const sqRepScheme = weekNum === 1 ? '5' : weekNum === 2 ? '4' : '3';
  const sqSets = weekNum <= 2 ? '4' : '5';
  const dlReps = weekNum === 1 ? '4' : weekNum === 2 ? '3' : '3';
  const dlSets = weekNum <= 2 ? '4' : '5';
  const sprintTime = weekNum <= 2 ? '8' : weekNum === 3 ? '9' : '10';
  const classicTime = weekNum <= 2 ? '10' : '12';
  const benchmarkTime = weekNum <= 2 ? '12' : weekNum === 3 ? '14' : '16';
  const intervalRounds = weekNum <= 2 ? '5' : weekNum === 3 ? '6' : '7';

  return [
    // Day 1: Olympic Cycling + Sprint
    {
      dayNumber: 1,
      title: 'Olympic Cycling + Sprint',
      focus: 'Short. Sharp. Repeatable. Touch-and-go barbell cycling with sprint conditioning.',
      duration: '60-70 min',
      warmup: CF_OLYMPIC_WARMUP,
      skillPrimer: [
        { name: 'Touch-and-Go Clean Drill', sets: '3', reps: '5', notes: 'Light bar, fast elbows, quick turnover' },
        { name: 'Clean Pull + Power Clean', sets: '2', reps: '2+2', notes: 'Build connection between pull and catch' },
      ],
      strength: [
        { 
          name: 'Power Clean (cycling)', 
          sets: '4', 
          reps: '3 TnG', 
          intensity: 'RPE 7', 
          notes: 'Touch-and-go sets. Moderate load, fast cycling.',
          scaledOption: 'DB Power Clean'
        },
      ],
      metcon: {
        name: 'Sprint Couplet',
        timeFrame: `${sprintTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Power Clean', reps: weekNum <= 2 ? '9' : '12', notes: '115/80 lb', scaledOption: '75/55 lb', limitedOption: 'DB Clean 40/30' },
          { name: 'Toes-to-Bar', reps: weekNum <= 2 ? '9' : '12', scaledOption: 'Knee Raises', limitedOption: 'V-ups' },
        ],
        scaledNotes: 'Reduce barbell weight, sub hanging knee raises',
        limitedNotes: 'DB cleans, V-ups on floor',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 2: Squat/Press + Classic Metcon
    {
      dayNumber: 2,
      title: 'Squat/Press Strength + Classic Metcon',
      focus: 'Short. Sharp. Repeatable. Build strength then attack a classic triplet.',
      duration: '65-75 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Front Squat (build)', sets: '3', reps: '3', notes: 'Building to working weight' },
      ],
      strength: [
        { 
          name: 'Front Squat', 
          sets: sqSets, 
          reps: sqRepScheme, 
          intensity: 'RPE 7-8', 
          notes: 'Focus on speed out of the hole. Week ' + weekNum + ' of 4.',
          scaledOption: 'Goblet Squat'
        },
        { 
          name: 'Push Press', 
          sets: '3', 
          reps: '5', 
          intensity: 'RPE 7', 
          notes: 'Fast dip-drive, locked out overhead',
          scaledOption: 'DB Push Press'
        },
      ],
      metcon: {
        name: 'Classic Triplet',
        timeFrame: `${classicTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Thrusters', reps: '9', notes: '95/65 lb', scaledOption: '65/45 lb', limitedOption: 'DB Thrusters 35/25' },
          { name: 'Pull-ups', reps: '12', scaledOption: 'Jumping Pull-ups', limitedOption: 'Ring Rows' },
          { name: 'Bike / Row', reps: '15/12 cal', limitedOption: 'Run 200m' },
        ],
        scaledNotes: 'Lighter thrusters, jumping pull-ups or banded',
        limitedNotes: 'DB thrusters, ring rows, run if no machine',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 3: Gymnastics Density + Intervals
    {
      dayNumber: 3,
      title: 'Gymnastics Density + Repeat Intervals',
      focus: 'Short. Sharp. Repeatable. Build kipping efficiency then maintain output across intervals.',
      duration: '60-70 min',
      warmup: CF_GYMNASTICS_WARMUP,
      skillPrimer: [
        { name: 'Kip Swing Drill', sets: '3', reps: '8', notes: 'Tight arch to hollow, no pull' },
        { name: 'Strict + Kip Combo', sets: '3', reps: '1+3', notes: '1 strict pull-up, 3 kipping (or negatives + swings)', scaledOption: '1 banded strict + 3 kip attempts' },
      ],
      strength: [
        { 
          name: 'Kipping Gymnastics Work', 
          sets: '5', 
          reps: 'Max unbroken or 5-8 reps', 
          intensity: 'Sustainable', 
          notes: 'Choose: Kipping pull-ups, TTB, or HSPU. Focus on rhythm and efficiency.',
          scaledOption: 'Strict or banded variations'
        },
      ],
      metcon: {
        name: 'Repeat Intervals',
        timeFrame: `${intervalRounds} rounds`,
        type: 'intervals',
        scoreType: 'intervals',
        rxExercises: [
          { name: 'Bike / Row / Run', reps: ':60-:90 hard effort', notes: 'Track watts or pace' },
          { name: 'Rest', reps: ':60-:90', notes: 'Goal: <5% drop between rounds' },
        ],
        scaledNotes: 'Reduce intensity, extend rest to 1:1 work/rest',
        limitedNotes: 'Any available cardio. 100 singles jump rope if no machine.',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 4: Hinge Strength + Benchmark-Style
    {
      dayNumber: 4,
      title: 'Hinge Strength + Benchmark Effort',
      focus: 'Short. Sharp. Repeatable. Deadlift speed work followed by a benchmark-style challenge.',
      duration: '65-75 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Deadlift (build)', sets: '3', reps: '3', notes: 'Speed focus, building to working weight' },
        { name: 'Clean Pulls', sets: '2', reps: '3', notes: 'Extension and bar speed' },
      ],
      strength: [
        { 
          name: 'Deadlift', 
          sets: dlSets, 
          reps: dlReps, 
          intensity: 'RPE ≤8', 
          notes: 'Speed off floor. Reset each rep. No grinding.',
          scaledOption: 'Trap Bar or KB Deadlift'
        },
      ],
      metcon: {
        name: 'Benchmark Effort',
        timeFrame: `${benchmarkTime} min (for time or cap)`,
        type: 'for_time',
        scoreType: 'time',
        rxExercises: [
          { name: 'Deadlifts', reps: '21-15-9', notes: '155/105 lb', scaledOption: '115/75 lb', limitedOption: 'DB Deadlift 50/35' },
          { name: 'Box Jump Overs', reps: '21-15-9', notes: '24/20 in', scaledOption: 'Step-overs', limitedOption: 'Lateral hops' },
          { name: 'Handstand Push-ups', reps: '15-12-9', scaledOption: 'Pike Push-ups', limitedOption: 'DB Push Press' },
        ],
        scaledNotes: 'Lighter deadlift, step-overs, pike push-ups from box',
        limitedNotes: 'DB movements throughout, lateral hops for box',
      },
      cooldown: CF_COOLDOWN,
    },
  ];
};

export const CROSSFIT_FORGE_FIRE_PLAN: CrossFitPlan = {
  key: 'crossfit_forge_fire_v1',
  name: 'CrossFit Forge & Fire',
  variant: 'B',
  description: 'Short. Sharp. Repeatable. Increased intensity and density with faster metcons and moderate-to-heavy loading.',
  frequency: 4,
  blockLength: 4,
  sessionDuration: '60-75 min',
  goals: [
    'Develop faster bar cycling and repeatable power',
    'Improve kipping gymnastics efficiency',
    'Build capacity for shorter, sharper efforts',
    'Establish benchmark baselines',
  ],
  weeks: [
    { weekNumber: 1, sessions: createForgeFireSessions(1), progressionNotes: 'Establish pace. Focus on consistent transitions.' },
    { weekNumber: 2, sessions: createForgeFireSessions(2), progressionNotes: 'Slight density increase. Push cycle speed.' },
    { weekNumber: 3, sessions: createForgeFireSessions(3), progressionNotes: 'Reduced rest. Maintain output across sets.' },
    { weekNumber: 4, sessions: createForgeFireSessions(4), progressionNotes: 'Peak density. Test repeatable power.' },
  ],
};

// ============================================================
// CROSSFIT OPERATOR ENGINE PLAN (VARIANT C)
// ============================================================

const createOperatorEngineSessions = (weekNum: number): CrossFitSession[] => {
  // Variant C progressions: longer time domains, more rounds
  const sqSets = weekNum <= 2 ? '4' : '5';
  const sqReps = '5'; // Volume focus, not intensity
  const dlSets = weekNum <= 2 ? '4' : '5';
  const dlReps = '4'; // Controlled tempo
  const intervalRounds = weekNum === 1 ? '4' : weekNum === 2 ? '5' : weekNum === 3 ? '5' : '6';
  const amrapTime = weekNum === 1 ? '16' : weekNum === 2 ? '18' : weekNum === 3 ? '20' : '22';
  const grinderTime = weekNum === 1 ? '20' : weekNum === 2 ? '24' : weekNum === 3 ? '26' : '30';
  const aerobicRounds = weekNum <= 2 ? '5' : weekNum === 3 ? '6' : '8';

  return [
    // Day 1: Olympic Technique + Long Intervals
    {
      dayNumber: 1,
      title: 'Olympic Technique + Long Intervals',
      focus: 'Steady. Durable. Relentless. Controlled Olympic work followed by extended interval conditioning.',
      duration: '65-75 min',
      warmup: CF_OLYMPIC_WARMUP,
      skillPrimer: [
        { name: 'Hang Snatch / Clean Drill', sets: '3', reps: '5', notes: 'Light bar, focus on positions' },
        { name: 'Snatch / Clean Pull + Lift', sets: '3', reps: '2+1', notes: 'Build timing and connection' },
      ],
      strength: [
        { 
          name: 'Power Snatch or Power Clean', 
          sets: '5', 
          reps: '2', 
          intensity: 'RPE 6-7', 
          notes: 'Light/moderate. Focus on speed and positions, not load.',
          scaledOption: 'DB Power Snatch / Clean'
        },
      ],
      metcon: {
        name: 'Long Interval Engine',
        timeFrame: `${intervalRounds} rounds`,
        type: 'intervals',
        scoreType: 'intervals',
        rxExercises: [
          { name: 'Row / Bike / Run', reps: '3-5 min work', notes: 'Moderate effort, controlled breathing' },
          { name: 'Rest', reps: '2 min easy', notes: 'Track avg pace across rounds' },
        ],
        scaledNotes: 'Reduce work interval to 2-3 min, extend rest',
        limitedNotes: 'Any available cardio. Jump rope or burpees if no machine.',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 2: Squat Strength + Extended Metcon
    {
      dayNumber: 2,
      title: 'Squat Strength + Extended Metcon',
      focus: 'Steady. Durable. Relentless. Volume squats followed by a long mixed modal effort.',
      duration: '70-80 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Goblet Squat Hold', sets: '2', reps: '45s', notes: 'Deep position, breathing' },
        { name: 'Empty Bar Squats', sets: '2', reps: '8', notes: 'Build to working weight' },
      ],
      strength: [
        { 
          name: 'Back Squat', 
          sets: sqSets, 
          reps: sqReps, 
          intensity: 'RPE 6-7', 
          notes: 'Volume focus. Controlled tempo. No grinding.',
          scaledOption: 'Goblet Squat'
        },
      ],
      metcon: {
        name: 'Extended Mixed Modal',
        timeFrame: `${amrapTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Row / Run', reps: '400m / 300m', limitedOption: 'Bike 600m' },
          { name: 'Power Clean', reps: '12', notes: '95/65 lb', scaledOption: '65/45 lb', limitedOption: 'DB Clean 30/20' },
          { name: 'Pull-ups', reps: '9', scaledOption: 'Ring Rows', limitedOption: 'Bent Over Rows' },
          { name: 'Push-ups', reps: '15', scaledOption: 'Knee Push-ups', limitedOption: 'Incline Push-ups' },
        ],
        scaledNotes: 'Lighter barbell, ring rows, knee push-ups. Focus on steady pace.',
        limitedNotes: 'DB movements, bodyweight substitutes',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 3: Gymnastics Stamina + Aerobic Intervals
    {
      dayNumber: 3,
      title: 'Gymnastics Stamina + Aerobic Intervals',
      focus: 'Steady. Durable. Relentless. High-rep gymnastics stamina followed by controlled aerobic work.',
      duration: '60-70 min',
      warmup: CF_GYMNASTICS_WARMUP,
      skillPrimer: [
        { name: 'Strict Pull-up Sets', sets: '3', reps: '5-8', notes: 'Quality over speed', scaledOption: 'Banded Strict Pull-ups' },
        { name: 'Push-up + Hold', sets: '3', reps: '8+10s', notes: '8 push-ups, 10s plank hold' },
      ],
      strength: [
        { 
          name: 'Gymnastics Stamina Circuit', 
          sets: '4', 
          reps: 'AMRAP quality', 
          intensity: 'Sustainable', 
          notes: 'Choose: Pull-ups, Push-ups, Dips, HSPU progressions. High reps, minimal rest.',
          scaledOption: 'Banded or modified variations'
        },
      ],
      metcon: {
        name: 'Aerobic Intervals',
        timeFrame: `${aerobicRounds} rounds`,
        type: 'intervals',
        scoreType: 'intervals',
        rxExercises: [
          { name: 'Bike / Row / Run', reps: '2 min moderate', notes: 'Nasal breathing if possible' },
          { name: 'Rest', reps: '1 min easy', notes: 'Goal: consistent pace across all rounds' },
        ],
        scaledNotes: 'Reduce to 90s work, 90s rest. Focus on controlled breathing.',
        limitedNotes: 'Jump rope, burpees, or step-ups if no machine.',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 4: Hinge Strength + Long Grind
    {
      dayNumber: 4,
      title: 'Hinge Strength + Long Grind',
      focus: 'Steady. Durable. Relentless. Controlled deadlifts followed by a mental durability challenge.',
      duration: '70-80 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Romanian Deadlift', sets: '2', reps: '8', notes: 'Hamstring activation, controlled' },
        { name: 'Kettlebell Swings', sets: '2', reps: '15', notes: 'Build hip snap rhythm' },
      ],
      strength: [
        { 
          name: 'Deadlift', 
          sets: dlSets, 
          reps: dlReps, 
          intensity: 'RPE ≤7', 
          notes: 'Controlled tempo. Reset each rep. Focus on positions.',
          scaledOption: 'Trap Bar or KB Deadlift'
        },
      ],
      metcon: {
        name: 'Long Grind Chipper',
        timeFrame: `${grinderTime} min (for time or cap)`,
        type: 'for_time',
        scoreType: 'time',
        rxExercises: [
          { name: 'Run', reps: '800m', limitedOption: 'Row 1000m or Bike 1600m' },
          { name: 'Wall Balls', reps: '50', notes: '20/14 lb', scaledOption: '14/10 lb', limitedOption: 'Goblet Squats' },
          { name: 'Kettlebell Swings', reps: '40', notes: '53/35 lb', scaledOption: '35/26 lb', limitedOption: 'DB Swings' },
          { name: 'Box Step-ups', reps: '30', notes: '24/20 in', scaledOption: '20/16 in' },
          { name: 'Burpees', reps: '20', scaledOption: 'Step-back Burpees' },
          { name: 'Run', reps: '400m', limitedOption: 'Row 500m or Bike 800m' },
        ],
        scaledNotes: 'Reduce weights, lower box height. Maintain steady movement.',
        limitedNotes: 'Substitute running for rowing/biking, use DBs for KB movements',
      },
      cooldown: CF_COOLDOWN,
    },
  ];
};

export const CROSSFIT_OPERATOR_ENGINE_PLAN: CrossFitPlan = {
  key: 'crossfit_operator_engine_v1',
  name: 'CrossFit Operator Engine',
  variant: 'C',
  description: 'Steady. Durable. Relentless. Build engine capacity with longer time domains and aerobic durability.',
  frequency: 4,
  blockLength: 4,
  sessionDuration: '60-80 min',
  goals: [
    'Build aerobic and muscular endurance',
    'Develop pacing, breathing, and consistency',
    'Extend work capacity in 12-30 min domains',
    'Improve mental durability under fatigue',
  ],
  weeks: [
    { weekNumber: 1, sessions: createOperatorEngineSessions(1), progressionNotes: 'Establish baseline pacing. Focus on controlled breathing.' },
    { weekNumber: 2, sessions: createOperatorEngineSessions(2), progressionNotes: 'Slight duration increase. Maintain steady output.' },
    { weekNumber: 3, sessions: createOperatorEngineSessions(3), progressionNotes: 'Extended time domains. Build mental durability.' },
    { weekNumber: 4, sessions: createOperatorEngineSessions(4), progressionNotes: 'Peak duration. Test relentless capacity.' },
  ],
};

// ============================================================
// CROSSFIT PEAK & TEST PLAN (VARIANT D)
// ============================================================

const createPeakTestSessions = (weekNum: number): CrossFitSession[] => {
  // Variant D: reduced volume, maintained intensity, benchmark focus
  // Week 1-2: establish baselines, Week 3-4: peak testing
  const powerSets = weekNum <= 2 ? '5' : '4';
  const powerReps = weekNum <= 2 ? '2' : '1-2';
  const sprintTime = weekNum === 1 ? '6' : weekNum === 2 ? '7' : weekNum === 3 ? '7' : '8';
  const classicTime = weekNum === 1 ? '8' : weekNum === 2 ? '10' : '12';
  const finalMissionTime = weekNum === 1 ? '18' : weekNum === 2 ? '20' : weekNum === 3 ? '22' : '25';

  return [
    // Day 1: Power Expression + Short Benchmark
    {
      dayNumber: 1,
      title: 'Power Expression + Short Benchmark',
      focus: 'Sharp. Confident. Ready. Express power and speed in a short, intense test.',
      duration: '60-70 min',
      warmup: CF_OLYMPIC_WARMUP,
      skillPrimer: [
        { name: 'Hang Clean / Snatch Drill', sets: '3', reps: '3', notes: 'Speed focus, light load' },
        { name: 'Power Position Singles', sets: '3', reps: '1', notes: 'Build confidence with quick lifts' },
      ],
      strength: [
        { 
          name: 'Power Clean or Power Snatch', 
          sets: powerSets, 
          reps: powerReps, 
          intensity: 'RPE ≤8', 
          notes: 'Express power. No grinding. Stop before miss.',
          scaledOption: 'DB Power Clean / Snatch'
        },
      ],
      metcon: {
        name: 'Sprint Benchmark',
        timeFrame: `${sprintTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Power Clean', reps: '7', notes: '135/95 lb', scaledOption: '95/65 lb', limitedOption: 'DB Clean 45/30' },
          { name: 'Bar-Facing Burpees', reps: '7', scaledOption: 'Regular Burpees', limitedOption: 'Step-back Burpees' },
        ],
        scaledNotes: 'Lighter barbell, regular burpees',
        limitedNotes: 'DB cleans, step-back burpees',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 2: Strength Test + Classic Benchmark
    {
      dayNumber: 2,
      title: 'Strength Test + Classic Benchmark',
      focus: 'Sharp. Confident. Ready. Test strength then attack a classic benchmark.',
      duration: '65-75 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Squat Build', sets: '4', reps: '3-2-1-1', notes: 'Progressive loading to test weight' },
      ],
      strength: [
        { 
          name: 'Back Squat or Front Squat', 
          sets: '1', 
          reps: '1-3 RM Test', 
          intensity: 'RPE ≤9', 
          notes: 'Top set test. Stop before grinding. Record best lift.',
          scaledOption: 'Heavy Goblet Squat'
        },
      ],
      metcon: {
        name: 'Classic Benchmark',
        timeFrame: `${classicTime} min AMRAP`,
        type: 'amrap',
        scoreType: 'rounds_reps',
        rxExercises: [
          { name: 'Thrusters', reps: '10', notes: '95/65 lb', scaledOption: '65/45 lb', limitedOption: 'DB Thrusters 35/25' },
          { name: 'Chest-to-Bar Pull-ups', reps: '10', scaledOption: 'Pull-ups', limitedOption: 'Ring Rows' },
        ],
        scaledNotes: 'Lighter thrusters, regular pull-ups or banded',
        limitedNotes: 'DB thrusters, ring rows',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 3: Gymnastics Benchmark + Aerobic Test
    {
      dayNumber: 3,
      title: 'Gymnastics Benchmark + Aerobic Test',
      focus: 'Sharp. Confident. Ready. Test gymnastics capacity and aerobic efficiency.',
      duration: '60-70 min',
      warmup: CF_GYMNASTICS_WARMUP,
      skillPrimer: [
        { name: 'Kip Swing + Pull', sets: '3', reps: '3-5', notes: 'Warm up movement pattern' },
        { name: 'HSPU or Pike Press', sets: '3', reps: '3-5', notes: 'Test range of motion' },
      ],
      strength: [
        { 
          name: 'Gymnastics Max Set', 
          sets: '3', 
          reps: 'Max quality reps', 
          intensity: 'Test', 
          notes: 'Choose: Pull-ups, HSPU, or TTB. Record best unbroken set.',
          scaledOption: 'Banded or modified variations'
        },
      ],
      metcon: {
        name: 'Aerobic Test',
        timeFrame: '2000m Row / 2 Mile Bike / 1 Mile Run',
        type: 'for_time',
        scoreType: 'time',
        rxExercises: [
          { name: 'Row / Bike / Run', reps: '2000m / 4000m / 1600m', notes: 'All-out effort. Record time and pace.' },
        ],
        scaledNotes: 'Reduce distance by 25% if needed',
        limitedNotes: 'Any available mono-structural. Jump rope 1000 singles.',
      },
      cooldown: CF_COOLDOWN,
    },
    
    // Day 4: Final Mission (Long Benchmark)
    {
      dayNumber: 4,
      title: 'Final Mission',
      focus: 'Sharp. Confident. Ready. Long benchmark test of resilience and execution.',
      duration: '65-80 min',
      warmup: CF_GENERAL_WARMUP,
      skillPrimer: [
        { name: 'Movement Prep', sets: '2', reps: '5 each', notes: 'Light practice of metcon movements' },
        { name: 'KB Swings', sets: '2', reps: '10', notes: 'Prime hip hinge pattern' },
      ],
      metcon: {
        name: 'Final Mission Benchmark',
        timeFrame: `${finalMissionTime} min (for time or cap)`,
        type: 'for_time',
        scoreType: 'time',
        rxExercises: [
          { name: 'Run', reps: '800m', limitedOption: 'Row 1000m' },
          { name: 'Wall Balls', reps: '40', notes: '20/14 lb', scaledOption: '14/10 lb', limitedOption: 'Goblet Squats' },
          { name: 'Pull-ups', reps: '30', scaledOption: 'Ring Rows', limitedOption: 'Bent Over Rows' },
          { name: 'Kettlebell Swings', reps: '30', notes: '53/35 lb', scaledOption: '35/26 lb' },
          { name: 'Push-ups', reps: '30', scaledOption: 'Knee Push-ups' },
          { name: 'Box Jumps', reps: '20', notes: '24/20 in', scaledOption: 'Step-ups' },
          { name: 'Run', reps: '400m', limitedOption: 'Row 500m' },
        ],
        scaledNotes: 'Reduce weights, ring rows, step-ups for box',
        limitedNotes: 'Row for running, bodyweight substitutes',
      },
      cooldown: CF_COOLDOWN,
    },
  ];
};

export const CROSSFIT_PEAK_TEST_PLAN: CrossFitPlan = {
  key: 'crossfit_peak_test_v1',
  name: 'CrossFit Peak & Test',
  variant: 'D',
  description: 'Sharp. Confident. Ready. Performance expression and benchmark testing with reduced volume.',
  frequency: 4,
  blockLength: 4,
  sessionDuration: '60-75 min',
  goals: [
    'Express fitness built in Variants A–C',
    'Test strength, power, engine, and skills',
    'Reduce volume, maintain intensity',
    'Leave feeling sharp, not broken',
  ],
  weeks: [
    { weekNumber: 1, sessions: createPeakTestSessions(1), progressionNotes: 'Establish baselines. Test conservatively.' },
    { weekNumber: 2, sessions: createPeakTestSessions(2), progressionNotes: 'Push benchmarks. Build confidence.' },
    { weekNumber: 3, sessions: createPeakTestSessions(3), progressionNotes: 'Peak testing. Trust your fitness.' },
    { weekNumber: 4, sessions: createPeakTestSessions(4), progressionNotes: 'Final tests. Leave nothing in the tank.' },
  ],
};

export const CROSSFIT_PLANS: Record<CrossFitPlanKey, CrossFitPlan> = {
  crossfit_base_camp_v1: CROSSFIT_BASE_CAMP_PLAN,
  crossfit_forge_fire_v1: CROSSFIT_FORGE_FIRE_PLAN,
  crossfit_operator_engine_v1: CROSSFIT_OPERATOR_ENGINE_PLAN,
  crossfit_peak_test_v1: CROSSFIT_PEAK_TEST_PLAN,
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
 * Variant B has higher strain than Variant A
 * Variant C has moderate-to-high strain (long efforts)
 * Variant D has high strain (peak testing)
 */
export const CROSSFIT_STRAIN_SCORES: Record<CrossFitPlanKey, Record<CrossFitSessionType, number>> = {
  crossfit_base_camp_v1: {
    cf_day_1: 3,
    cf_day_2: 4,
    cf_day_3: 3,
    cf_day_4: 4,
  },
  crossfit_forge_fire_v1: {
    cf_day_1: 4,
    cf_day_2: 5,
    cf_day_3: 4,
    cf_day_4: 5,
  },
  crossfit_operator_engine_v1: {
    cf_day_1: 4,
    cf_day_2: 5,
    cf_day_3: 4,
    cf_day_4: 5,
  },
  crossfit_peak_test_v1: {
    cf_day_1: 5, // Power expression + sprint
    cf_day_2: 6, // Strength test + classic benchmark
    cf_day_3: 5, // Gymnastics + aerobic test
    cf_day_4: 6, // Final Mission (high demand)
  },
};

/**
 * Ordered list of CrossFit variants for rotation
 */
export const CROSSFIT_VARIANT_ORDER: CrossFitPlanKey[] = [
  'crossfit_base_camp_v1',
  'crossfit_forge_fire_v1',
  'crossfit_operator_engine_v1',
  'crossfit_peak_test_v1',
];

/**
 * Get next variant in rotation
 * After Variant D, returns to Variant A (with implicit deload week)
 */
export function getNextCrossFitVariant(currentKey: CrossFitPlanKey): CrossFitPlanKey {
  const currentIdx = CROSSFIT_VARIANT_ORDER.indexOf(currentKey);
  const nextIdx = (currentIdx + 1) % CROSSFIT_VARIANT_ORDER.length;
  return CROSSFIT_VARIANT_ORDER[nextIdx];
}

/**
 * Check if current variant is the peak phase (D)
 */
export function isCrossFitPeakPhase(planKey: CrossFitPlanKey): boolean {
  return planKey === 'crossfit_peak_test_v1';
}

/**
 * Extract timer configuration from a CrossFit metcon
 * Parses timeFrame to extract duration/rounds for timer setup
 */
export function getTimerConfigFromMetcon(metcon: CrossFitMetcon): CrossFitTimerConfig {
  const timeFrame = metcon.timeFrame.toLowerCase();
  
  // Parse AMRAP duration (e.g., "10 min AMRAP", "12-14 min AMRAP")
  if (metcon.type === 'amrap') {
    const amrapMatch = timeFrame.match(/(\d+)(?:-\d+)?\s*min/);
    if (amrapMatch) {
      return {
        timer_type: 'amrap',
        duration_sec: parseInt(amrapMatch[1]) * 60,
      };
    }
  }
  
  // Parse For Time duration (e.g., "18 min (for time or cap)", "20-25 min")
  if (metcon.type === 'for_time') {
    const forTimeMatch = timeFrame.match(/(\d+)(?:-\d+)?\s*min/);
    if (forTimeMatch) {
      return {
        timer_type: 'for_time',
        duration_sec: parseInt(forTimeMatch[1]) * 60, // Cap time
      };
    }
    return { timer_type: 'for_time' };
  }
  
  // Parse Intervals (e.g., "5-6 rounds", "7 rounds")
  if (metcon.type === 'intervals') {
    const roundsMatch = timeFrame.match(/(\d+)(?:-\d+)?\s*rounds?/);
    if (roundsMatch) {
      return {
        timer_type: 'intervals',
        interval_work_sec: 90, // Default work period
        interval_rest_sec: 90, // Default rest period
        interval_rounds: parseInt(roundsMatch[1]),
      };
    }
  }
  
  // Parse EMOM (e.g., "EMOM 10", "12 min EMOM")
  if (metcon.type === 'emom') {
    const emomMatch = timeFrame.match(/(\d+)\s*min/);
    if (emomMatch) {
      return {
        timer_type: 'emom',
        emom_minutes: 1, // Default 1 minute intervals
        emom_total_minutes: parseInt(emomMatch[1]),
      };
    }
  }
  
  return { timer_type: null };
}

/**
 * Get timer config for a session's metcon
 */
export function getSessionTimerConfig(session: CrossFitSession): CrossFitTimerConfig {
  if (session.metcon.timerConfig) {
    return session.metcon.timerConfig;
  }
  return getTimerConfigFromMetcon(session.metcon);
}