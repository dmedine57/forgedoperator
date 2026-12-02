// Program template definitions for Forged Operator
import { EXERCISE_SLOTS, getExerciseForSlot, getSlotLabel } from './exerciseSlots';
import { REBUILD_WORKOUTS } from './rebuildTemplates';

export type TemplateKey = 'ul_4' | 'fb_3' | 'mg_5' | 'af_4' | 'f5_5';
export type RebuildTemplateKey = 'rebuild_4';

export interface ProgramTemplate {
  key: TemplateKey;
  title: string;
  shortTitle: string;
  days: number;
  description: string;
  workoutTitles: string[];
}

export const PROGRAM_TEMPLATES: Record<TemplateKey, ProgramTemplate> = {
  ul_4: {
    key: 'ul_4',
    title: 'Strength Base (Upper/Lower)',
    shortTitle: '4-Day Upper/Lower',
    days: 4,
    description: '4 days per week: 2 upper, 2 lower sessions',
    workoutTitles: ['Lower A', 'Upper A', 'Lower B', 'Upper B'],
  },
  fb_3: {
    key: 'fb_3',
    title: 'Strength Base (Full Body)',
    shortTitle: '3-Day Full Body',
    days: 3,
    description: '3 days per week: full body each session',
    workoutTitles: ['Full Body A', 'Full Body B', 'Full Body C'],
  },
  mg_5: {
    key: 'mg_5',
    title: 'Hypertrophy Base (Muscle Group)',
    shortTitle: '5-Day Muscle Group',
    days: 5,
    description: '5 days per week: chest, back, shoulders, legs, arms',
    workoutTitles: ['Chest', 'Back', 'Shoulders', 'Legs', 'Arms'],
  },
  af_4: {
    key: 'af_4',
    title: 'Beachin',
    shortTitle: '5-Day Beachin',
    description: 'Glute, hamstring, and shoulder-focused 5-day split built for a strong, athletic female physique. Includes a scheduled active recovery day.',
    days: 5,
    workoutTitles: ['Lower Body (Glute & Quad)', 'Upper Body (Shoulders & Back)', 'Active Recovery', 'Lower Body (Glute & Hamstring)', 'Upper Body + Conditioning'],
  },
  f5_5: {
    key: 'f5_5',
    title: 'Forged 5',
    shortTitle: '5-Day Forged 5',
    days: 5,
    description: 'Intermediate strength and size: 3 muscle-group days plus heavy upper and lower compound days. Recovery day before the heavy sessions.',
    workoutTitles: ['Back & Triceps', 'Chest & Biceps', 'Legs, Abs & Shoulders', 'Upper Body Strength', 'Lower Body Strength'],
  },
};

// Rebuild program template (separate from strength programs)
export const REBUILD_PROGRAM_TEMPLATE = {
  key: 'rebuild_4' as const,
  title: 'Foundational Rebuild',
  shortTitle: '4-Day Rebuild',
  days: 4,
  description: 'Restore mobility, movement confidence, and low-load strength',
  workoutTitles: ['Upper Rebuild', 'Lower Rebuild', 'Mobility + Conditioning', 'Full Body Control'],
};

export const DEFAULT_REBUILD_DAYS = [1, 2, 4, 5]; // Mon, Tue, Thu, Fri

// Default training days for each template
export const DEFAULT_TRAINING_DAYS: Record<TemplateKey, number[]> = {
  ul_4: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
  fb_3: [1, 3, 5],     // Mon, Wed, Fri
  mg_5: [1, 2, 3, 5, 6], // Mon, Tue, Wed, Fri, Sat
  af_4: [1, 2, 3, 4, 5], // Mon-Fri, with Wed as active recovery
  f5_5: [1, 2, 3, 5, 6], // Mon, Tue, Wed, Fri, Sat (Thu active recovery, Sun rest)
};

// ============================================================
// SHARED WARM-UP & COOL-DOWN (with item_type for UI rendering)
// ============================================================

// General warm-up and dynamic stretching (shared base)
const WARMUP_BASE_LOWER = [
  { name: 'General Warm-up', sets: 1, reps: '5 min', intensity: 'easy', rest_seconds: 0, notes: 'Bike, row, or brisk walk to raise heart rate.', item_type: 'warmup' as const },
  { name: 'Dynamic Stretching', sets: 1, reps: '1 round', intensity: 'controlled', rest_seconds: 0, notes: 'Leg swings, hip circles, walking lunges, high knees.', item_type: 'warmup' as const },
];

const WARMUP_BASE_UPPER = [
  { name: 'General Warm-up', sets: 1, reps: '5 min', intensity: 'easy', rest_seconds: 0, notes: 'Bike, row, or brisk walk to raise heart rate.', item_type: 'warmup' as const },
  { name: 'Dynamic Stretching', sets: 1, reps: '1 round', intensity: 'controlled', rest_seconds: 0, notes: 'Arm circles, band pull-aparts, cat-cow, thoracic rotations.', item_type: 'warmup' as const },
];

const WARMUP_BASE_FULL_BODY = [
  { name: 'General Warm-up', sets: 1, reps: '5 min', intensity: 'easy', rest_seconds: 0, notes: 'Bike, row, or brisk walk to raise heart rate.', item_type: 'warmup' as const },
  { name: 'Dynamic Stretching', sets: 1, reps: '1 round', intensity: 'controlled', rest_seconds: 0, notes: 'World\'s greatest stretch, leg swings, arm circles.', item_type: 'warmup' as const },
];

// Workout-specific activation exercises (tailored to main lifts)
const ACTIVATION_SQUAT_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Glute bridges + goblet squat holds (3s pause).', item_type: 'warmup' as const };
const ACTIVATION_HINGE_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Banded good mornings + single-leg RDL (bodyweight).', item_type: 'warmup' as const };
const ACTIVATION_BENCH_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Band pull-aparts + push-up to downward dog.', item_type: 'warmup' as const };
const ACTIVATION_OVERHEAD_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Scapular push-ups + band dislocates.', item_type: 'warmup' as const };
const ACTIVATION_PULL_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Face pulls + dead hangs (20s).', item_type: 'warmup' as const };
const ACTIVATION_FULL_BODY = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Glute bridges + band pull-aparts + cat-cow.', item_type: 'warmup' as const };
const ACTIVATION_CHEST_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Band chest flys + scapular push-ups.', item_type: 'warmup' as const };
const ACTIVATION_ARMS_FOCUSED = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Wrist circles + light band curls + triceps extensions.', item_type: 'warmup' as const };

const COOLDOWN = [
  { name: 'Cool-down Walk', sets: 1, reps: '3-5 min', intensity: 'easy', rest_seconds: 0, notes: 'Light walk or bike to lower heart rate.', item_type: 'cooldown' as const },
  { name: 'Static Stretching', sets: 1, reps: '30s each', intensity: 'relaxed', rest_seconds: 0, notes: 'Hold stretches for worked muscle groups. Breathe deeply.', item_type: 'cooldown' as const },
];

// ============================================================
// UPPER/LOWER 4-DAY TEMPLATE (ul_4)
// ============================================================

const LOWER_A_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_SQUAT_FOCUSED,
  { name: 'Back Squat', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'No barbell: goblet squat or leg press.', slot_key: 'squat_primary' },
  { name: 'Romanian Deadlift', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: 'DB RDL ok.', slot_key: 'hinge_primary' },
  { name: 'Walking Lunge', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'lunge_pattern' },
  { name: 'Leg Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: 'Band curl ok.', slot_key: 'leg_curl' },
  { name: 'Calf Raise', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null, slot_key: 'calf_raise' },
  { name: 'Core Circuit', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + dead bug 10/side + side plank 30s/side.', slot_key: 'core_circuit' },
  { name: 'Tibialis Raise', sets: 2, reps: '15-20', intensity: 'controlled', rest_seconds: 45, notes: 'Back against a wall, lift toes high. Shin and knee durability.' },
  ...COOLDOWN,
];

const UPPER_A_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_BENCH_FOCUSED,
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'DB bench ok.', slot_key: 'bench_primary' },
  { name: 'Pull-ups / Lat Pulldown', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'vertical_pull' },
  { name: 'DB Incline Press', sets: 3, reps: '8-10', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'incline_press' },
  { name: 'Row (cable or DB)', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'row_secondary' },
  { name: 'Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'lateral_raise' },
  { name: 'Arms Superset', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl + triceps pressdown.', slot_key: 'arms_superset' },
  { name: 'Standing Wrist Roller', sets: 2, reps: '2 up/down', intensity: 'grip', rest_seconds: 60, notes: 'Forearm and grip finisher. Roll up and lower under control.' },
  ...COOLDOWN,
];

const LOWER_B_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_HINGE_FOCUSED,
  { name: 'Deadlift (or Trap Bar)', sets: 4, reps: '4-6', intensity: 'RPE 7-8', rest_seconds: 180, notes: 'If new to deadlift: trap bar or RDL.', slot_key: 'hinge_heavy' },
  { name: 'Front Squat or Leg Press', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'squat_secondary' },
  { name: 'Hip Thrust', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'hip_thrust' },
  { name: 'Split Squat', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'split_squat' },
  { name: 'Hamstring Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: null, slot_key: 'hamstring_curl' },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Hanging knee raise 10 + pallof press 12/side.', slot_key: 'core_hanging' },
  { name: 'Copenhagen Plank', sets: 2, reps: '20-30s/side', intensity: 'controlled', rest_seconds: 45, notes: 'Inner-thigh and groin durability. Short lever (knee on bench) to start.' },
  ...COOLDOWN,
];

const UPPER_B_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_OVERHEAD_FOCUSED,
  { name: 'Overhead Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'overhead_press' },
  { name: 'Barbell Row', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'row_primary' },
  { name: 'Dips or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null, slot_key: 'dip_pattern' },
  { name: 'Chest-supported Row', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'chest_supported_row' },
  { name: 'Face Pulls', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'face_pull' },
  { name: 'Arms Finisher', sets: 2, reps: '12-15', intensity: 'burn', rest_seconds: 60, notes: 'Hammer curl + overhead triceps extension.', slot_key: 'arms_finisher' },
  { name: 'Band External Rotation', sets: 2, reps: '15/arm', intensity: 'light', rest_seconds: 45, notes: 'Rotator cuff durability. Elbow pinned at side.' },
  ...COOLDOWN,
];

// ============================================================
// FULL BODY 3-DAY TEMPLATE (fb_3)
// ============================================================

const FULL_BODY_A_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_SQUAT_FOCUSED,
  { name: 'Back Squat', sets: 4, reps: '5-8', intensity: 'RPE 7', rest_seconds: 180, notes: null, slot_key: 'squat_primary' },
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: null, slot_key: 'bench_primary' },
  { name: 'Row', sets: 4, reps: '8-10', intensity: 'moderate', rest_seconds: 150, notes: null, slot_key: 'row_secondary' },
  { name: 'RDL', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'hinge_primary' },
  { name: 'Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'lateral_raise' },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + dead bug 10/side', slot_key: 'core_circuit' },
  { name: 'Suitcase Carry', sets: 3, reps: '40m/side', intensity: 'moderate', rest_seconds: 60, notes: 'Heavy DB or KB in one hand. Stay tall, no leaning — grip and anti-lean core.' },
  ...COOLDOWN,
];

const FULL_BODY_B_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_HINGE_FOCUSED,
  { name: 'Deadlift/Trap Bar', sets: 4, reps: '3-6', intensity: 'RPE 7-8', rest_seconds: 180, notes: null, slot_key: 'hinge_heavy' },
  { name: 'Overhead Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'overhead_press' },
  { name: 'Pull-ups/Lat Pulldown', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'vertical_pull' },
  { name: 'Split Squat', sets: 3, reps: '8-10/leg', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'split_squat' },
  { name: 'Incline DB Press', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'incline_press' },
  { name: 'Arms Superset', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl + pressdown', slot_key: 'arms_superset' },
  { name: 'Nordic Hamstring Curl', sets: 2, reps: '4-6', intensity: 'controlled', rest_seconds: 90, notes: 'Lower as slowly as possible. Band-assisted ok. Hamstring injury-proofing.' },
  ...COOLDOWN,
];

const FULL_BODY_C_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_FULL_BODY,
  { name: 'Front Squat/Leg Press', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'squat_secondary' },
  { name: 'DB Bench or Dips', sets: 4, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'dip_pattern' },
  { name: 'Chest-supported Row', sets: 4, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'chest_supported_row' },
  { name: 'Hip Thrust', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'hip_thrust' },
  { name: 'Face Pulls', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'face_pull' },
  { name: 'Calves + Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Calves 12-15 + Pallof press 12/side', slot_key: 'calf_raise' },
  { name: 'Dead Hang', sets: 2, reps: '30-45s', intensity: 'grip', rest_seconds: 60, notes: 'Grip and shoulder health finisher.' },
  ...COOLDOWN,
];

// ============================================================
// MUSCLE GROUP 5-DAY TEMPLATE (mg_5) - Hypertrophy
// ============================================================

// Core Tabata exercises (20s work / 10s rest x 10 rounds = 5 min)
const CORE_TABATA_EXERCISES: ExerciseDefinition[] = [
  { 
    name: 'Core Tabata', 
    sets: 10, 
    reps: '20s work / 10s rest', 
    intensity: 'max effort', 
    rest_seconds: 0, 
    notes: 'Cycle: Mountain Climbers → Bicycle Crunches → Plank Jacks → Dead Bugs → Flutter Kicks. Repeat 2x through.', 
    slot_key: 'core_tabata' 
  },
];

const CHEST_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_CHEST_FOCUSED,
  { name: 'Barbell Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: null, slot_key: 'bench_primary' },
  { name: 'Incline DB Press', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'incline_press' },
  { name: 'Cable Crossover', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Pec-deck ok. Hug a tree, squeeze 1s at the middle.' },
  { name: 'Weighted Dips (Chest Lean) or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null, slot_key: 'dip_pattern' },
  { name: 'Low-to-High Cable Fly', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Upper chest bias.' },
  { name: 'Svend Press', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: 'Squeeze plates together hard the whole rep. Inner-chest finisher.' },
  ...CORE_TABATA_EXERCISES,
  ...COOLDOWN,
];

const BACK_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_PULL_FOCUSED,
  { name: 'Barbell or Chest-Supported Row', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'row_primary' },
  { name: 'Pull-ups or Lat Pulldown', sets: 4, reps: '6-10', intensity: 'moderate', rest_seconds: 150, notes: null, slot_key: 'vertical_pull' },
  { name: 'Single-Arm DB Row or Seated Cable Row', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'row_secondary' },
  { name: 'Face Pull', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null, slot_key: 'face_pull' },
  { name: 'Meadows Row', sets: 3, reps: '10/arm', intensity: 'moderate', rest_seconds: 90, notes: 'Landmine, staggered stance. Big lat stretch at the bottom.' },
  { name: 'Straight-Arm Pulldown', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Lat isolation.' },
  { name: 'Dead Hang', sets: 2, reps: '30-45s', intensity: 'grip', rest_seconds: 60, notes: 'Grip and shoulder health finisher.' },
  ...COOLDOWN,
];

const SHOULDERS_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_OVERHEAD_FOCUSED,
  { name: 'Overhead Press (Barbell or DB)', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'overhead_press' },
  { name: 'Lateral Raise (DB or Cable)', sets: 4, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'lateral_raise' },
  { name: 'Dumbbell Incline Y-Raise', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 90, notes: 'Chest on an incline bench, thumbs up, raise into a Y. Lower traps and delts.' },
  { name: 'Rear Delt Fly (Reverse Pec-Deck or Cable)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Leaning Cable Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: 'Hold the post and lean away. Longer tension on the side delts.' },
  { name: 'Band External Rotation', sets: 2, reps: '15/arm', intensity: 'light', rest_seconds: 45, notes: 'Rotator cuff durability. Elbow pinned at side.' },
  { name: 'DB or Barbell Shrugs', sets: 3, reps: '10-15', intensity: 'moderate', rest_seconds: 90, notes: 'Traps focus.' },
  ...CORE_TABATA_EXERCISES,
  ...COOLDOWN,
];

const LEGS_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_SQUAT_FOCUSED,
  { name: 'Back Squat or Leg Press', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 180, notes: null, slot_key: 'squat_primary' },
  { name: 'Romanian Deadlift', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'hinge_primary' },
  { name: 'Walking Lunge', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null, slot_key: 'lunge_pattern' },
  { name: 'Leg Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: null, slot_key: 'leg_curl' },
  { name: 'Calf Raise', sets: 4, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null, slot_key: 'calf_raise' },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + pallof press 12/side.', slot_key: 'core_circuit' },
  { name: 'Sissy Squat', sets: 3, reps: '10-15', intensity: 'controlled', rest_seconds: 75, notes: 'Hold a post for balance. Quad isolation — use a short range to start.' },
  ...COOLDOWN,
];

const ARMS_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_ARMS_FOCUSED,
  { name: 'Close-Grip Bench Press or Weighted Dips', sets: 4, reps: '6-10', intensity: 'moderate', rest_seconds: 150, notes: 'Triceps: all three heads.', slot_key: 'dip_pattern' },
  { name: 'Overhead Triceps Extension (DB or Cable)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Cross-Body Cable Triceps Extension', sets: 3, reps: '12/arm', intensity: 'controlled', rest_seconds: 60, notes: 'Single arm, pull across the body. Lateral head focus.' },
  { name: 'Incline DB Curl', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: long head focus.' },
  { name: 'EZ-Bar or Preacher Curl', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: short head focus.' },
  { name: 'Cable Bayesian Curl', sets: 3, reps: '10-12/arm', intensity: 'controlled', rest_seconds: 60, notes: 'Face away from the cable, arm behind the body. Max long-head stretch.' },
  { name: 'Zottman Curl', sets: 2, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl palms up, lower palms down slowly. Brachialis and forearms.' },
  ...COOLDOWN,
];

// ============================================================
// ATHLETIC FOUNDATION 5-DAY TEMPLATE (af_4) — Glute / Shoulder / Back focus
// ============================================================

const ACTIVATION_GLUTE_QUAD = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Banded glute bridges + bodyweight squats + monster walks.', item_type: 'warmup' as const };
const ACTIVATION_SHOULDER_BACK = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Band pull-aparts + scapular wall slides + cat-cow.', item_type: 'warmup' as const };
const ACTIVATION_GLUTE_HAM = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Banded good mornings + single-leg glute bridges + hip airplanes.', item_type: 'warmup' as const };
const ACTIVATION_UPPER_HIIT = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Band pull-aparts + scapular push-ups + jumping jacks.', item_type: 'warmup' as const };

// Day 1 — Lower Body (Glute & Quad Focus)
const AF_LOWER_GLUTE_QUAD_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_GLUTE_QUAD,
  { name: 'Barbell Back Squat', sets: 4, reps: '8', intensity: 'RPE 7', rest_seconds: 120, notes: 'Stay tall, knees track over toes. Goblet squat ok.' },
  { name: 'Barbell Hip Thrust', sets: 4, reps: '10', intensity: 'RPE 7-8', rest_seconds: 90, notes: 'Drive through heels, squeeze hard at the top.' },
  { name: 'Glute Bridge', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Bodyweight or loaded with a plate/DB across hips. Pause and squeeze at the top.' },
  { name: 'Kettlebell Goblet Squat', sets: 3, reps: '12', intensity: 'moderate', rest_seconds: 75, notes: 'Heels on a plate or wedge for more quads. Quad and glute burner — stay upright.' },
  { name: 'Hip Abduction Machine', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Lean slightly forward to bias upper glutes. Controlled tempo.' },
  { name: 'Cable Leg Side Kick', sets: 3, reps: '15/leg', intensity: 'controlled', rest_seconds: 45, notes: 'Cuff on ankle, low pulley. Kick leg straight out to the side to hit glute medius. Stand tall, no torso lean.' },
  { name: 'Leg Press', sets: 3, reps: '12', intensity: 'moderate', rest_seconds: 90, notes: 'High and wide foot placement to bias glutes.' },
  { name: 'Walking Dumbbell Lunges', sets: 3, reps: '12/leg', intensity: 'moderate', rest_seconds: 90, notes: 'Long stride. Keep torso upright.' },
  { name: 'Stairmaster Intervals', sets: 1, reps: '15 min', intensity: 'RPE 6-7', rest_seconds: 0, notes: 'Finisher: alternate 1 min fast / 1 min slow for 15 minutes.' },
  ...COOLDOWN,
];

// Day 2 — Upper Body (Shoulders & Back Accent)
const AF_UPPER_SHOULDER_BACK_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_SHOULDER_BACK,
  { name: 'Dumbbell Shoulder Press', sets: 4, reps: '8', intensity: 'RPE 7', rest_seconds: 90, notes: 'Press straight overhead, ribs down.' },
  { name: 'Lat Pulldown', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Control the negative. Drive elbows down, not back.' },
  { name: 'Seated Cable Row', sets: 3, reps: '12', intensity: 'moderate', rest_seconds: 90, notes: 'Pull to lower ribs, squeeze shoulder blades.' },
  { name: 'Dumbbell Lateral Raise', sets: 4, reps: '15', intensity: 'controlled', rest_seconds: 60, notes: 'Drop set on the last set: heavy → lighter, no rest.' },
  { name: 'Leaning Cable Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: 'Hold the post and lean away. Builds capped shoulders.' },
  { name: 'Push-Ups to Failure', sets: 3, reps: 'AMRAP', intensity: 'bodyweight', rest_seconds: 90, notes: 'Knee push-ups or incline push-ups ok. Stop with form.' },
  ...COOLDOWN,
];

// Day 3 — Active Recovery
const AF_ACTIVE_RECOVERY_EXERCISES: ExerciseDefinition[] = [
  { name: 'Easy Walk', sets: 1, reps: '20-30 min', intensity: 'easy', rest_seconds: 0, notes: 'Outdoor walk or light incline treadmill. Nasal breathing.', item_type: 'warmup' },
  { name: 'Yoga or Mobility Flow', sets: 1, reps: '15-20 min', intensity: 'relaxed', rest_seconds: 0, notes: 'Vinyasa, yin, or guided mobility. Focus on hips, hamstrings, shoulders.' },
  { name: 'Foam Rolling', sets: 1, reps: '8-10 min', intensity: 'relaxed', rest_seconds: 0, notes: 'Quads, glutes, lats, thoracic spine. Slow passes.' },
  { name: 'Breathwork', sets: 1, reps: '5 min', intensity: 'relaxed', rest_seconds: 0, notes: 'Box breathing or 4-7-8 to downshift the nervous system.', item_type: 'cooldown' },
];

// Day 4 — Lower Body (Glute & Hamstring Focus)
const AF_LOWER_GLUTE_HAM_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_GLUTE_HAM,
  { name: 'Romanian Deadlift', sets: 4, reps: '10', intensity: 'RPE 7', rest_seconds: 120, notes: 'Hip hinge — push hips back, soft knees, bar close to legs.' },
  { name: 'Bulgarian Split Squat', sets: 3, reps: '8/leg', intensity: 'RPE 7', rest_seconds: 90, notes: 'Front foot loaded, vertical shin. DBs at sides.' },
  { name: 'Lying Leg Curl', sets: 3, reps: '12', intensity: 'moderate', rest_seconds: 75, notes: 'Full ROM, controlled negative.' },
  { name: 'Single-Leg Glute Bridge', sets: 3, reps: '12/leg', intensity: 'bodyweight', rest_seconds: 60, notes: 'Drive through the heel, ribs down, square hips. Pause at the top.' },
  { name: 'Cable Pull-Through', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Rope between the legs, hinge back, snap hips through and squeeze glutes.' },
  { name: 'Hip Abduction Machine', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Lean torso forward to hit upper/outer glutes. Slow eccentric.' },
  { name: 'Cable Glute Kickback', sets: 3, reps: '15/leg', intensity: 'controlled', rest_seconds: 60, notes: 'Squeeze the glute at lockout. No lower-back arch.' },
  { name: 'Cable Leg Side Kick', sets: 3, reps: '15/leg', intensity: 'controlled', rest_seconds: 45, notes: 'Cuff on ankle, low pulley. Kick straight out to the side — targets glute medius for hip stability and shape.' },
  { name: 'Hanging Knee Raise', sets: 3, reps: 'AMRAP', intensity: 'bodyweight', rest_seconds: 60, notes: 'Finisher: 3 sets to failure. Lying knee raises ok.' },
  ...COOLDOWN,
];

// Day 5 — Upper Body + Conditioning
const AF_UPPER_CONDITIONING_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_UPPER_HIIT,
  { name: 'Incline Dumbbell Press', sets: 3, reps: '10', intensity: 'RPE 7', rest_seconds: 90, notes: 'Bench at 30-45°. Press up and slightly in.' },
  { name: 'Half-Kneeling Landmine Press', sets: 3, reps: '10/arm', intensity: 'moderate', rest_seconds: 75, notes: 'Shoulder-friendly press. Squeeze the down-side glute.' },
  { name: 'Pull-Ups (Assisted or Bodyweight)', sets: 3, reps: 'AMRAP', intensity: 'bodyweight', rest_seconds: 90, notes: 'Band-assisted or lat pulldown ok.' },
  { name: 'Face Pulls', sets: 3, reps: '15', intensity: 'controlled', rest_seconds: 60, notes: 'Great for posture. Pull rope to forehead, elbows high.' },
  { name: 'HIIT Circuit', sets: 4, reps: '30s on / 30s off x 4 stations', intensity: 'RPE 8', rest_seconds: 60, notes: 'Kettlebell Swings → Burpees → DB Thrusters → Plank Shoulder Taps. 4 rounds total.' },
  ...COOLDOWN,
];

// ============================================================
// BEACHIN — PHASE 2 (Block 2, weeks 5-8 after deload)
// 5-day split. Same Mon-Fri slot pattern as Phase 1.
// ============================================================

const ACTIVATION_P2_PULL = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Band pull-aparts + scapular pulls + cat-cow.', item_type: 'warmup' as const };
const ACTIVATION_P2_LEGS = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Banded glute bridges + bodyweight squats + monster walks.', item_type: 'warmup' as const };
const ACTIVATION_P2_PUSH = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Scapular push-ups + band chest flys + band dislocates.', item_type: 'warmup' as const };
const ACTIVATION_P2_GLUTE = { name: 'Activation', sets: 2, reps: '12 each', intensity: 'light', rest_seconds: 30, notes: 'Frog pumps + banded clamshells + hip airplanes.', item_type: 'warmup' as const };

// Day 1 — Back / Shoulders / Biceps
const AF_P2_DAY1_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_P2_PULL,
  { name: 'T Bar Row', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Chest supported or landmine. Squeeze shoulder blades at the top.' },
  { name: 'Seated Cable Row', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Pull to lower ribs, tall chest.' },
  { name: 'Lat Pulldown', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Drive elbows down, control the negative.' },
  { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Press straight overhead, ribs down.' },
  { name: 'Push-Up', sets: 3, reps: '10', intensity: 'bodyweight', rest_seconds: 60, notes: 'Knee or incline variation ok.' },
  { name: 'Dumbbell Curl', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 60, notes: 'Full ROM, no swing.' },
  ...COOLDOWN,
];

// Day 2 — Legs
const AF_P2_DAY2_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_P2_LEGS,
  { name: 'Barbell Back Squat', sets: 3, reps: '10', intensity: 'RPE 7', rest_seconds: 120, notes: 'Goblet squat ok if no barbell.' },
  { name: 'Leg Press', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'High and wide foot placement to bias glutes/hams.' },
  { name: 'Glute Bridge', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Bodyweight or loaded. Pause and squeeze at the top.' },
  { name: 'Romanian Deadlift', sets: 3, reps: '10', intensity: 'RPE 7', rest_seconds: 120, notes: 'Hip hinge — push hips back, soft knees.' },
  { name: 'Lying Leg Curl', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 75, notes: 'Full ROM, controlled negative.' },
  { name: 'Standing Calf Raise', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 60, notes: 'Pause and squeeze at the top.' },
  ...COOLDOWN,
];

// Day 3 — Core & Glute Circuit
const AF_P2_DAY3_EXERCISES: ExerciseDefinition[] = [
  { name: 'General Warm-up', sets: 1, reps: '5 min', intensity: 'easy', rest_seconds: 0, notes: 'Walk or light bike to raise heart rate.', item_type: 'warmup' as const },
  { name: 'Plank', sets: 3, reps: '1 min', intensity: 'bodyweight', rest_seconds: 45, notes: 'Squeeze glutes, ribs down, no hip sag.' },
  { name: 'Oblique Crunch', sets: 3, reps: '15 each', intensity: 'bodyweight', rest_seconds: 30, notes: 'Slow and controlled, focus on the squeeze.' },
  { name: 'Reverse Crunch', sets: 3, reps: '15', intensity: 'bodyweight', rest_seconds: 30, notes: 'Lift hips off floor, lower with control.' },
  { name: 'Crunch', sets: 3, reps: '15', intensity: 'bodyweight', rest_seconds: 30, notes: 'Chin tucked, lift shoulder blades off floor.' },
  { name: 'Bicycle Crunch', sets: 3, reps: '15 each', intensity: 'bodyweight', rest_seconds: 30, notes: 'Elbow to opposite knee, controlled tempo.' },
  { name: 'Glute Bridge', sets: 3, reps: '15', intensity: 'bodyweight', rest_seconds: 30, notes: 'Drive through heels, squeeze hard at the top.' },
  { name: 'Frog Pump', sets: 3, reps: '15', intensity: 'bodyweight', rest_seconds: 30, notes: 'Soles together, knees out, fast squeeze at top.' },
  { name: 'Fire Hydrant', sets: 3, reps: '15 each', intensity: 'bodyweight', rest_seconds: 30, notes: 'On all fours, lift knee out to the side.' },
  { name: 'Glute Kick Back', sets: 3, reps: '15 each', intensity: 'bodyweight', rest_seconds: 30, notes: 'On all fours, drive heel toward ceiling, squeeze glute.' },
  { name: 'Cable Leg Side Kick', sets: 3, reps: '15 each', intensity: 'controlled', rest_seconds: 30, notes: 'Ankle cuff on low pulley. Kick straight out to the side to hit glute medius. Band side kicks ok if no cable.' },
  ...COOLDOWN,
];

// Day 4 — Chest / Delts / Triceps
const AF_P2_DAY4_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_P2_PUSH,
  { name: 'Dumbbell Bench Press', sets: 3, reps: '10', intensity: 'RPE 7', rest_seconds: 90, notes: 'Control the descent, press up and slightly in.' },
  { name: 'Machine Chest Press', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Full ROM, squeeze at the top.' },
  { name: 'Dumbbell Lateral Raise', sets: 3, reps: '10', intensity: 'controlled', rest_seconds: 60, notes: 'Lead with elbows, slight forward lean.' },
  { name: 'Rear Delt Fly', sets: 3, reps: '10', intensity: 'controlled', rest_seconds: 60, notes: 'DB or cable. Squeeze shoulder blades.' },
  { name: 'Close Grip Pulldown', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'V-handle, pull to upper chest.' },
  { name: 'Tricep Cable Extension', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 60, notes: 'Rope or straight bar. Lock elbows at sides.' },
  ...COOLDOWN,
];

// Day 5 — Glutes / Hamstrings
const AF_P2_DAY5_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_P2_GLUTE,
  { name: 'Sumo Deadlift', sets: 3, reps: '10', intensity: 'RPE 7', rest_seconds: 120, notes: 'Wide stance, toes out, drive knees out as you pull.' },
  { name: 'Barbell Hip Thrust', sets: 3, reps: '10', intensity: 'RPE 7-8', rest_seconds: 90, notes: 'Drive through heels, squeeze hard at the top.' },
  { name: 'Glute Bridge', sets: 3, reps: '15', intensity: 'moderate', rest_seconds: 60, notes: 'Bodyweight or loaded. Pause and squeeze at the top.' },
  { name: 'Barbell Reverse Lunge', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 90, notes: 'Step back, drop straight down, drive through front heel.' },
  { name: 'Goblet Squat', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 75, notes: 'DB or KB at chest. Elbows inside knees at the bottom.' },
  { name: 'Standing Calf Raise', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 60, notes: 'Pause and squeeze at the top.' },
  { name: 'Cable Leg Side Kick', sets: 3, reps: '15/leg', intensity: 'controlled', rest_seconds: 45, notes: 'Ankle cuff on low pulley. Kick out to the side — glute medius finisher for hip shape and stability.' },
  ...COOLDOWN,
];




export interface ExerciseDefinition {
  name: string;
  sets: number;
  reps: string;
  intensity: string;
  rest_seconds: number;
  notes: string | null;
  slot_key?: string; // Optional slot key for variant rotation
  item_type?: 'warmup' | 'cooldown' | 'exercise'; // Type for UI rendering
}

export interface WorkoutTemplate {
  title: string;
  exercises: ExerciseDefinition[];
}

// Resolve exercise variants based on variant cycle
export function resolveExerciseVariants(
  exercises: ExerciseDefinition[],
  variantCycle: number
): ExerciseDefinition[] {
  return exercises.map(exercise => {
    if (!exercise.slot_key) return exercise;
    
    const variant = getExerciseForSlot(exercise.slot_key, variantCycle);
    if (!variant) return exercise;
    
    return {
      ...exercise,
      name: variant.name,
      notes: variant.notes || exercise.notes,
    };
  });
}

// Get variant label for display (e.g., "A", "B")
export function getVariantLabel(slotKey: string, variantCycle: number): string {
  const slot = EXERCISE_SLOTS[slotKey];
  if (!slot) return '';
  
  const index = variantCycle % slot.variants.length;
  return String.fromCharCode(65 + index); // A, B, C...
}

// ============================================================
// FORGED 5 (f5_5) — Strength Protocol 5
// Muscle-group split (Days 1-3) + heavy upper/lower (Days 4-5).
// Double progression: add reps to the top of the range, then add weight.
// ============================================================

const F5_DAY1_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_PULL_FOCUSED,
  { name: 'Barbell Bent-Over Row', sets: 4, reps: '5-6', intensity: 'RPE 8', rest_seconds: 150, notes: 'Primary lift. Flat back, pull to lower ribs.' },
  { name: 'Weighted Pull-Up', sets: 3, reps: '5-8', intensity: 'RPE 8', rest_seconds: 120, notes: 'Bodyweight or assisted if weighted is too hard.' },
  { name: 'Chest-Supported T-Bar Row', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 90, notes: null },
  { name: 'Neutral-Grip Lat Pulldown', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 90, notes: null },
  { name: 'Straight-Arm Cable Pulldown', sets: 2, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'EZ-Bar Skull Crusher', sets: 3, reps: '8-10', intensity: '2-3 RIR', rest_seconds: 90, notes: 'Keep 2-3 reps in reserve to save pressing strength for Day 2.' },
  { name: 'Rope Triceps Pushdown', sets: 2, reps: '10-12', intensity: '2-3 RIR', rest_seconds: 60, notes: null },
  ...COOLDOWN,
];

const F5_DAY2_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_BENCH_FOCUSED,
  { name: 'Barbell Flat Bench Press', sets: 4, reps: '5-6', intensity: 'RPE 8', rest_seconds: 150, notes: 'Primary lift. Add weight only when all sets hit 6.' },
  { name: 'Incline Dumbbell Bench Press', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 120, notes: null },
  { name: 'Plate-Loaded Chest Press', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 90, notes: null },
  { name: 'High-to-Low Cable Fly', sets: 2, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Standing EZ-Bar Curl', sets: 3, reps: '6-8', intensity: '2 RIR', rest_seconds: 90, notes: 'Control the lowering, no momentum.' },
  { name: 'Incline Dumbbell Curl', sets: 3, reps: '10-12', intensity: '2 RIR', rest_seconds: 60, notes: null },
  { name: 'Cross-Body Hammer Curl', sets: 2, reps: '10-12', intensity: '2 RIR', rest_seconds: 60, notes: null },
  ...COOLDOWN,
];

const F5_DAY3_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_SQUAT_FOCUSED,
  { name: 'High-Bar Back Squat', sets: 3, reps: '6-8', intensity: 'RPE 7-8', rest_seconds: 150, notes: 'Volume day, not a max-effort day.' },
  { name: '45-Degree Leg Press', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 120, notes: null },
  { name: 'Seated Leg Curl', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Standing Calf Raise Machine', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  { name: 'Seated Dumbbell Shoulder Press', sets: 3, reps: '8-10', intensity: 'RPE 7-8', rest_seconds: 90, notes: null },
  { name: 'Single-Arm Cable Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: 'Can superset with reverse pec deck to save time.' },
  { name: 'Reverse Pec Deck Fly', sets: 2, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Hanging Leg Raise', sets: 3, reps: '10-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Kneeling Cable Crunch', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  ...COOLDOWN,
];

const F5_DAY4_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_BENCH_FOCUSED,
  { name: 'Barbell Incline Bench Press', sets: 4, reps: '4-6', intensity: 'RPE 8', rest_seconds: 180, notes: 'Prioritize progressive overload on the first four lifts.' },
  { name: 'Weighted Chin-Up', sets: 4, reps: '4-6', intensity: 'RPE 8', rest_seconds: 150, notes: null },
  { name: 'Standing Barbell Overhead Press', sets: 3, reps: '5-6', intensity: 'RPE 8', rest_seconds: 150, notes: null },
  { name: 'Chest-Supported Dumbbell Row', sets: 3, reps: '6-8', intensity: 'RPE 8', rest_seconds: 120, notes: 'Chest support spares the lower back before Day 5.' },
  { name: 'Close-Grip Barbell Bench Press', sets: 3, reps: '6-8', intensity: 'RPE 7-8', rest_seconds: 120, notes: null },
  { name: 'Rope Face Pull', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Standing Barbell Curl', sets: 2, reps: '8-10', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Dumbbell Farmer Carry', sets: 3, reps: '40 m', intensity: 'heavy', rest_seconds: 90, notes: 'Challenging, but leave some grip in the tank.' },
  ...COOLDOWN,
];

const F5_DAY5_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_HINGE_FOCUSED,
  { name: 'Trap Bar Deadlift', sets: 4, reps: '3-5', intensity: 'RPE 8', rest_seconds: 210, notes: 'Primary strength lift of the day.' },
  { name: 'Barbell Front Squat', sets: 3, reps: '4-6', intensity: 'RPE 8', rest_seconds: 150, notes: null },
  { name: 'Barbell Hip Thrust', sets: 3, reps: '6-8', intensity: 'RPE 7-8', rest_seconds: 120, notes: 'Accessories not to failure after heavy pulls and squats.' },
  { name: 'Dumbbell Bulgarian Split Squat', sets: 3, reps: '8/leg', intensity: 'RPE 7-8', rest_seconds: 90, notes: null },
  { name: 'Lying Leg Curl', sets: 3, reps: '8-10', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Seated Calf Raise', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  { name: 'Tibialis Raise', sets: 2, reps: '15-20', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Ab Wheel Rollout', sets: 3, reps: '8-12', intensity: 'controlled', rest_seconds: 60, notes: null },
  ...COOLDOWN,
];

export const WORKOUT_TEMPLATES: Record<TemplateKey, WorkoutTemplate[]> = {
  ul_4: [
    { title: 'Lower A', exercises: LOWER_A_EXERCISES },
    { title: 'Upper A', exercises: UPPER_A_EXERCISES },
    { title: 'Lower B', exercises: LOWER_B_EXERCISES },
    { title: 'Upper B', exercises: UPPER_B_EXERCISES },
  ],
  fb_3: [
    { title: 'Full Body A', exercises: FULL_BODY_A_EXERCISES },
    { title: 'Full Body B', exercises: FULL_BODY_B_EXERCISES },
    { title: 'Full Body C', exercises: FULL_BODY_C_EXERCISES },
  ],
  mg_5: [
    { title: 'Chest', exercises: CHEST_EXERCISES },
    { title: 'Back', exercises: BACK_EXERCISES },
    { title: 'Shoulders', exercises: SHOULDERS_EXERCISES },
    { title: 'Legs', exercises: LEGS_EXERCISES },
    { title: 'Arms', exercises: ARMS_EXERCISES },
  ],
  af_4: [
    { title: 'Lower Body (Glute & Quad)', exercises: AF_LOWER_GLUTE_QUAD_EXERCISES },
    { title: 'Upper Body (Shoulders & Back)', exercises: AF_UPPER_SHOULDER_BACK_EXERCISES },
    { title: 'Active Recovery', exercises: AF_ACTIVE_RECOVERY_EXERCISES },
    { title: 'Lower Body (Glute & Hamstring)', exercises: AF_LOWER_GLUTE_HAM_EXERCISES },
    { title: 'Upper Body + Conditioning', exercises: AF_UPPER_CONDITIONING_EXERCISES },
  ],
  f5_5: [
    { title: 'Back & Triceps', exercises: F5_DAY1_EXERCISES },
    { title: 'Chest & Biceps', exercises: F5_DAY2_EXERCISES },
    { title: 'Legs, Abs & Shoulders', exercises: F5_DAY3_EXERCISES },
    { title: 'Upper Body Strength', exercises: F5_DAY4_EXERCISES },
    { title: 'Lower Body Strength', exercises: F5_DAY5_EXERCISES },
  ],
};

// Beachin Phase 2 — 5-day split (used on the user's 2nd, 4th, 6th... af_4 block)
export const AF_PHASE2_TEMPLATES: WorkoutTemplate[] = [
  { title: 'Pull Day (Back / Shoulders / Biceps)', exercises: AF_P2_DAY1_EXERCISES },
  { title: 'Leg Day', exercises: AF_P2_DAY2_EXERCISES },
  { title: 'Core & Glute Circuit', exercises: AF_P2_DAY3_EXERCISES },
  { title: 'Push Day (Chest / Delts / Triceps)', exercises: AF_P2_DAY4_EXERCISES },
  { title: 'Glutes & Hamstrings', exercises: AF_P2_DAY5_EXERCISES },
];

/**
 * Returns the workout templates for a given block.
 * Beachin (af_4) alternates between Phase 1 (Glute/Shoulder split) on the user's
 * 1st, 3rd, 5th... af_4 block and Phase 2 on 2nd, 4th, 6th...
 * `afPhase` is computed by the caller (1 or 2). Defaults to 1.
 * All other tracks ignore afPhase.
 */
export function getWorkoutTemplatesForBlock(
  templateKey: TemplateKey,
  afPhase: 1 | 2 = 1
): WorkoutTemplate[] {
  if (templateKey === 'af_4' && afPhase === 2) {
    return AF_PHASE2_TEMPLATES;
  }
  return WORKOUT_TEMPLATES[templateKey];
}


// Rebuild workout template (separate export)
export const REBUILD_WORKOUT_TEMPLATE = REBUILD_WORKOUTS.map(w => ({
  title: w.title,
  exercises: w.exercises.map(e => ({
    name: e.name,
    sets: e.sets,
    reps: e.reps,
    intensity: e.intensity,
    rest_seconds: e.rest_seconds,
    notes: e.notes,
  })),
}));

// Helper to get workout labels for a template
export function getWorkoutLabels(templateKey: TemplateKey): string[] {
  return PROGRAM_TEMPLATES[templateKey].workoutTitles;
}

// Helper to get required day count for a template
export function getRequiredDays(templateKey: TemplateKey): number {
  return PROGRAM_TEMPLATES[templateKey].days;
}
