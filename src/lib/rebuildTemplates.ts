/**
 * Foundational Rebuild Program Template
 * 
 * Purpose: Restore movement confidence, mobility, and low-load strength
 * while respecting pain, surgery history, and equipment limits.
 * 
 * Who it's for:
 * - Post-surgery (cleared for activity)
 * - Chronic pain / old injuries
 * - Long layoffs
 * - Nervous system deconditioned
 * - "I don't trust my body yet" users
 * 
 * What it is NOT:
 * - Rehab or PT replacement
 * - Performance training
 * 
 * PROGRAM PRINCIPLES:
 * - RPE capped at 5–6
 * - No max loading
 * - Tempo > weight
 * - Range of motion earned, not forced
 * - Progression = control → volume → range → load (last)
 */

export interface RebuildExercise {
  name: string;
  sets: number;
  reps: string;
  tempo?: string;
  intensity: string;
  rest_seconds: number;
  notes: string | null;
}

export interface RebuildWorkout {
  title: string;
  dayIndex: number;
  focus: string;
  exercises: RebuildExercise[];
  finisher?: RebuildExercise[];
}

// ============= WARMUP ROUTINES =============
const REBUILD_WARMUP: RebuildExercise[] = [
  { 
    name: 'Breathing Reset', 
    sets: 1, 
    reps: '5 breaths', 
    intensity: 'relaxed', 
    rest_seconds: 0, 
    notes: 'Diaphragmatic breathing: 4s inhale, 4s hold, 6s exhale. Feel ribs expand 360°.' 
  },
  { 
    name: 'General Warm-up', 
    sets: 1, 
    reps: '3-5 min', 
    intensity: 'easy', 
    rest_seconds: 0, 
    notes: 'Easy walk, bike, or step-touch in place. Raise heart rate gently.' 
  },
];

// ============= MOBILITY FINISHERS =============
const UPPER_MOBILITY_FINISHER: RebuildExercise[] = [
  { 
    name: 'Thoracic Rotation', 
    sets: 2, 
    reps: '8 each side', 
    tempo: 'slow', 
    intensity: 'controlled', 
    rest_seconds: 30, 
    notes: 'Thread the needle or open book. Pause at end range.' 
  },
  { 
    name: 'Cat-Cow', 
    sets: 2, 
    reps: '8 cycles', 
    intensity: 'controlled', 
    rest_seconds: 0, 
    notes: 'Breathe with movement. Focus on segmental spine motion.' 
  },
];

const LOWER_MOBILITY_FINISHER: RebuildExercise[] = [
  { 
    name: 'Hip 90/90 Stretch', 
    sets: 2, 
    reps: '30s each side', 
    intensity: 'relaxed', 
    rest_seconds: 0, 
    notes: 'Sit tall, rotate between positions. Don\'t force range.' 
  },
  { 
    name: 'Ankle Circles', 
    sets: 1, 
    reps: '10 each direction', 
    intensity: 'easy', 
    rest_seconds: 0, 
    notes: 'Seated or standing. Full range of motion.' 
  },
];

// ============= DAY 1: UPPER BODY REBUILD =============
const DAY1_UPPER_REBUILD: RebuildExercise[] = [
  ...REBUILD_WARMUP,
  { 
    name: 'Band Row (Slow Tempo)', 
    sets: 3, 
    reps: '10-12', 
    tempo: '3-1-2',
    intensity: 'RPE 5', 
    rest_seconds: 60, 
    notes: '3s pull, 1s squeeze, 2s release. Focus on scapular retraction.' 
  },
  { 
    name: 'Incline Push-up or Band Press', 
    sets: 3, 
    reps: '8-10', 
    tempo: '2-1-2',
    intensity: 'RPE 5-6', 
    rest_seconds: 60, 
    notes: 'Use wall, bench, or stairs. Lower is harder. Stop before fatigue.' 
  },
  { 
    name: 'Band Face Pull', 
    sets: 3, 
    reps: '12-15', 
    intensity: 'RPE 5', 
    rest_seconds: 45, 
    notes: 'Pull to face, thumbs back. Squeeze shoulder blades.' 
  },
  { 
    name: 'DB Floor Press (Neutral Grip)', 
    sets: 3, 
    reps: '8-10', 
    tempo: '2-1-2',
    intensity: 'RPE 5-6', 
    rest_seconds: 60, 
    notes: 'Lie on floor with knees bent. Palms face each other. Light weight only.' 
  },
  { 
    name: 'Scapular Push-up', 
    sets: 2, 
    reps: '10', 
    intensity: 'controlled', 
    rest_seconds: 45, 
    notes: 'Arms locked. Only move shoulder blades: protract/retract.' 
  },
  { 
    name: 'Scapular Wall Slides', 
    sets: 2, 
    reps: '10', 
    intensity: 'controlled', 
    rest_seconds: 45, 
    notes: 'Back and arms against wall. Slide arms up/down maintaining contact.' 
  },
  ...UPPER_MOBILITY_FINISHER,
];

// ============= DAY 2: LOWER BODY REBUILD =============
const DAY2_LOWER_REBUILD: RebuildExercise[] = [
  ...REBUILD_WARMUP,
  { 
    name: 'Sit-to-Stand', 
    sets: 3, 
    reps: '10', 
    tempo: '2-1-2',
    intensity: 'RPE 5', 
    rest_seconds: 60, 
    notes: 'Use chair or box. Control the descent. Stand without momentum.' 
  },
  { 
    name: 'Band-Assisted RDL', 
    sets: 3, 
    reps: '10', 
    tempo: '3-1-2',
    intensity: 'RPE 5-6', 
    rest_seconds: 60, 
    notes: 'Hold band anchored in front. Hinge hips back. Feel hamstrings stretch.' 
  },
  { 
    name: 'Reverse Lunge (Short Stride)', 
    sets: 3, 
    reps: '8 each leg', 
    tempo: '2-0-2',
    intensity: 'RPE 5', 
    rest_seconds: 60, 
    notes: 'Step back only as far as comfortable. Hold wall if needed.' 
  },
  { 
    name: 'Glute Bridge', 
    sets: 3, 
    reps: '12-15', 
    tempo: '2-2-2',
    intensity: 'RPE 5', 
    rest_seconds: 45, 
    notes: 'Bodyweight or light band. 2s up, 2s hold, 2s down.' 
  },
  { 
    name: 'Slow Calf Raise', 
    sets: 3, 
    reps: '12', 
    tempo: '2-2-2',
    intensity: 'controlled', 
    rest_seconds: 45, 
    notes: 'Hold wall for balance. Full range: stretch at bottom, squeeze at top.' 
  },
  ...LOWER_MOBILITY_FINISHER,
];

// ============= DAY 3: MOBILITY + CONDITIONING =============
const DAY3_MOBILITY_CONDITIONING: RebuildExercise[] = [
  ...REBUILD_WARMUP,
  { 
    name: 'Marching in Place', 
    sets: 3, 
    reps: '30s', 
    intensity: 'easy', 
    rest_seconds: 30, 
    notes: 'High knees, controlled. Focus on posture and hip flexor engagement.' 
  },
  { 
    name: 'Easy Cardio', 
    sets: 1, 
    reps: '10-15 min', 
    intensity: 'easy', 
    rest_seconds: 0, 
    notes: 'Walk, bike, or light sled drag. Conversational pace only.' 
  },
  { 
    name: 'Farmer Carry (Light) or Band Carry', 
    sets: 3, 
    reps: '30-40s', 
    intensity: 'RPE 5', 
    rest_seconds: 45, 
    notes: 'Walk with weights at sides. Focus on posture, not load.' 
  },
  { 
    name: 'Dead Bug', 
    sets: 3, 
    reps: '8 each side', 
    tempo: 'slow',
    intensity: 'controlled', 
    rest_seconds: 45, 
    notes: 'Keep lower back pressed to floor. Move opposite arm/leg.' 
  },
  { 
    name: 'Bird Dog', 
    sets: 3, 
    reps: '8 each side', 
    tempo: 'slow',
    intensity: 'controlled', 
    rest_seconds: 45, 
    notes: 'Reach opposite arm/leg. Hold 2s at top. No rotation.' 
  },
  { 
    name: 'World\'s Greatest Stretch', 
    sets: 2, 
    reps: '5 each side', 
    intensity: 'relaxed', 
    rest_seconds: 30, 
    notes: 'Lunge position. Rotate and reach. Breathe deeply.' 
  },
];

// ============= DAY 4: FULL BODY CONTROL =============
const DAY4_FULL_BODY_CONTROL: RebuildExercise[] = [
  ...REBUILD_WARMUP,
  { 
    name: 'Goblet Squat (Light)', 
    sets: 3, 
    reps: '10', 
    tempo: '3-1-2',
    intensity: 'RPE 5-6', 
    rest_seconds: 60, 
    notes: 'Light DB or no weight. 3s down, 1s pause, 2s up. Chest tall.' 
  },
  { 
    name: 'Single-Arm Band Row', 
    sets: 3, 
    reps: '10 each arm', 
    tempo: '2-1-2',
    intensity: 'RPE 5', 
    rest_seconds: 45, 
    notes: 'Square hips. Pull elbow back, squeeze at top.' 
  },
  { 
    name: 'Landmine or Low-Angle DB Press', 
    sets: 3, 
    reps: '8 each arm', 
    tempo: '2-1-2',
    intensity: 'RPE 5-6', 
    rest_seconds: 60, 
    notes: 'Standing or half-kneeling. Press at 45° angle. Light load.' 
  },
  { 
    name: 'Step-Up (Low Height)', 
    sets: 3, 
    reps: '8 each leg', 
    tempo: '2-0-2',
    intensity: 'RPE 5', 
    rest_seconds: 60, 
    notes: 'Use 4-8" step. Control both up and down. No push-off from floor.' 
  },
  { 
    name: 'Pallof Press', 
    sets: 3, 
    reps: '10 each side', 
    tempo: 'controlled',
    intensity: 'RPE 5', 
    rest_seconds: 45, 
    notes: 'Resist rotation. Press band straight out, hold 2s, return.' 
  },
  { 
    name: 'Side Plank (Knee Down)', 
    sets: 2, 
    reps: '20-30s each side', 
    intensity: 'controlled', 
    rest_seconds: 30, 
    notes: 'Stack hips. Breathe normally. Knees allowed for rebuild phase.' 
  },
];

// ============= PROGRAM EXPORT =============
export const REBUILD_WORKOUTS: RebuildWorkout[] = [
  {
    title: 'Upper Body Rebuild',
    dayIndex: 0,
    focus: 'Bands + Light DB: Push/Pull balance and scapular control',
    exercises: DAY1_UPPER_REBUILD,
  },
  {
    title: 'Lower Body Rebuild',
    dayIndex: 1,
    focus: 'Movement patterns: Squat, hinge, lunge, and hip stability',
    exercises: DAY2_LOWER_REBUILD,
  },
  {
    title: 'Mobility + Conditioning',
    dayIndex: 2,
    focus: 'Low CNS load: Move without fatigue, build base capacity',
    exercises: DAY3_MOBILITY_CONDITIONING,
  },
  {
    title: 'Full Body Control',
    dayIndex: 3,
    focus: 'Integration: Controlled multi-joint movements',
    exercises: DAY4_FULL_BODY_CONTROL,
  },
];

// ============= PROGRESSION RULES =============
export const REBUILD_PROGRESSION = {
  weeks1_2: {
    focus: 'Learn & feel',
    notes: 'Master positions. No load increases. RPE stays 5 max.',
  },
  weeks3_4: {
    focus: 'Add reps or tempo',
    notes: 'If 12 reps easy, add 2 reps OR slow tempo by 1s.',
  },
  weeks5_plus: {
    focus: 'Increase ROM or very light load',
    notes: 'Only add load if movement is effortless at full ROM.',
  },
  prohibited: [
    'Forced weekly load jumps',
    'Test days or max attempts',
    'RPE above 6',
    'Training through pain',
  ],
};

// ============= EXERCISE WHITELIST =============
export const REBUILD_ALLOWED_MOVEMENTS = {
  upper: [
    'Band rows',
    'Neutral-grip presses',
    'Floor presses',
    'Scapular work',
    'Isometrics',
    'Face pulls',
    'Wall slides',
  ],
  lower: [
    'Sit-to-stand',
    'Step-ups (low)',
    'Reverse lunges',
    'Glute bridges',
    'Band hinges',
    'Calf raises',
  ],
  core: [
    'Dead bugs',
    'Bird dogs',
    'Pallof press',
    'Side planks (knees allowed)',
  ],
  conditioning: [
    'Walking',
    'Cycling (easy)',
    'Light sled',
    'Farmer carries (light)',
  ],
};

export const REBUILD_DISALLOWED_MOVEMENTS = [
  'Barbell back squat',
  'Overhead barbell press',
  'Olympic lifts',
  'Kipping movements',
  'Max effort intervals',
  'Plyometrics',
  'Heavy deadlifts',
];

// ============= USER MESSAGING =============
export const REBUILD_MESSAGING = {
  initialAssignment: `Based on your history and current goals, we've placed you in **Foundational Rebuild**.

This program is designed to:
• Improve mobility and movement confidence
• Build strength without stressing sensitive areas
• Respect your recovery and equipment limitations

This is not about pushing limits — it's about rebuilding trust in your body.`,

  reassurance: `Progress here may feel slower — that's intentional.

Consistency beats intensity at this stage. The goal is to move better today so you can train harder later.`,

  safetyDisclaimer: `This program supports general fitness reconditioning and is not medical rehabilitation. Always follow guidance from your healthcare provider.`,
};

// ============= TEMPLATE KEY =============
export const REBUILD_TEMPLATE_KEY = 'rebuild_4';
export const REBUILD_DAYS_REQUIRED = 4;
