// Program template definitions for Forged Operator
import { EXERCISE_SLOTS, getExerciseForSlot, getSlotLabel } from './exerciseSlots';
import { REBUILD_WORKOUTS } from './rebuildTemplates';

export type TemplateKey = 'ul_4' | 'fb_3' | 'mg_5' | 'af_4';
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
    title: 'Athletic Foundation',
    shortTitle: '4-Day Athletic',
    days: 4,
    description: 'Build strength, conditioning, and confidence without burnout',
    workoutTitles: ['Lower Body + Core', 'Upper Body Balance', 'Conditioning + Skill', 'Full Body + Mobility'],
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
  af_4: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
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
  { name: 'Cable or Pec-Deck Fly', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Weighted Dips (Chest Lean) or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null, slot_key: 'dip_pattern' },
  { name: 'Low-to-High Cable Fly', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Upper chest bias.' },
  { name: 'Machine Chest Press', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: 'Constant tension.' },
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
  { name: 'Rear Delt Fly (Cable or DB)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Straight-Arm Pulldown', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Lat isolation.' },
  ...COOLDOWN,
];

const SHOULDERS_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_OVERHEAD_FOCUSED,
  { name: 'Overhead Press (Barbell or DB)', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null, slot_key: 'overhead_press' },
  { name: 'Lateral Raise (DB or Cable)', sets: 4, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null, slot_key: 'lateral_raise' },
  { name: 'Front Raise (Plate or DB)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Rear Delt Fly (Reverse Pec-Deck or Cable)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Upright Row (Cable, Moderate Grip)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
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
  ...COOLDOWN,
];

const ARMS_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_ARMS_FOCUSED,
  { name: 'Close-Grip Bench Press or Weighted Dips', sets: 4, reps: '6-10', intensity: 'moderate', rest_seconds: 150, notes: 'Triceps: all three heads.', slot_key: 'dip_pattern' },
  { name: 'Overhead Triceps Extension (DB or Cable)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Cable Pressdown (Straight or V-bar)', sets: 3, reps: '10-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Incline DB Curl', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: long head focus.' },
  { name: 'EZ-Bar or Preacher Curl', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: short head focus.' },
  { name: 'Hammer Curl (DB or Rope)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Brachialis focus.' },
  ...COOLDOWN,
];

// ============================================================
// ATHLETIC FOUNDATION 4-DAY TEMPLATE (af_4)
// ============================================================

const ACTIVATION_LOWER_ATHLETIC = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Glute bridges + bodyweight split squat holds (3s).', item_type: 'warmup' as const };
const ACTIVATION_UPPER_BALANCE = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Band pull-aparts + scapular push-ups + cat-cow.', item_type: 'warmup' as const };
const ACTIVATION_ATHLETIC_CONDITIONING = { name: 'Activation', sets: 2, reps: '10 each', intensity: 'light', rest_seconds: 30, notes: 'Jumping jacks + hip circles + arm swings.', item_type: 'warmup' as const };

const AF_LOWER_CORE_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_LOWER,
  ACTIVATION_LOWER_ATHLETIC,
  { name: 'Bulgarian Split Squat', sets: 4, reps: '6-10/side', intensity: 'RPE 6-7', rest_seconds: 120, notes: 'Dumbbells or goblet. Controlled tempo.', slot_key: 'split_squat' },
  { name: 'Romanian Deadlift', sets: 4, reps: '8-10', intensity: 'RPE 6-7', rest_seconds: 150, notes: '3 sec eccentric. DB or barbell.', slot_key: 'hinge_primary' },
  { name: 'Step-Ups', sets: 3, reps: '8-10/side', intensity: 'moderate', rest_seconds: 120, notes: 'Box at knee height or lower.', slot_key: 'step_up' },
  { name: 'Core Circuit', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Dead Bug 10/side + Side Plank 20-40s/side + Pallof Press 10-12.', slot_key: 'af_core_circuit' },
  ...COOLDOWN,
];

const AF_UPPER_BALANCE_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_UPPER,
  ACTIVATION_UPPER_BALANCE,
  { name: 'Neutral-Grip DB Press', sets: 4, reps: '8-10', intensity: 'RPE 6-7', rest_seconds: 120, notes: 'Superset with row. Push-ups ok.', slot_key: 'neutral_press' },
  { name: 'Row (cable or DB)', sets: 4, reps: '8-12', intensity: 'RPE 6-7', rest_seconds: 120, notes: 'One-arm DB or chest-supported row.', slot_key: 'row_secondary' },
  { name: 'Pull-ups / Lat Pulldown', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: 'Assisted pull-up ok.', slot_key: 'vertical_pull' },
  { name: 'Landmine Press', sets: 3, reps: '8-10/side', intensity: 'moderate', rest_seconds: 120, notes: 'Half-kneeling DB press ok.', slot_key: 'landmine_press' },
  { name: 'Farmer Carry', sets: 3, reps: '30-45 sec', intensity: 'moderate', rest_seconds: 90, notes: 'Optional but recommended.', slot_key: 'farmer_carry' },
  ...COOLDOWN,
];

const AF_CONDITIONING_SKILL_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_ATHLETIC_CONDITIONING,
  { name: 'Conditioning Intervals', sets: 10, reps: '30s work / 60s easy', intensity: 'RPE 6-7', rest_seconds: 0, notes: 'Choose: Bike / Run / Row / Ski / Sled. 8-12 rounds. Do not exceed RPE 8.' },
  { name: 'Med Ball Slams', sets: 3, reps: '10', intensity: 'moderate', rest_seconds: 60, notes: 'Full body power. Athletic skill circuit.' },
  { name: 'Step-Ups', sets: 3, reps: '10/side', intensity: 'moderate', rest_seconds: 60, notes: 'Box step-ups as part of skill circuit.', slot_key: 'step_up' },
  { name: 'Jump Rope or Marching Carry', sets: 3, reps: '30-45 sec', intensity: 'moderate', rest_seconds: 60, notes: 'Marching carry with DBs/KBs ok.' },
  ...COOLDOWN,
];

const AF_FULL_BODY_MOBILITY_EXERCISES: ExerciseDefinition[] = [
  ...WARMUP_BASE_FULL_BODY,
  ACTIVATION_FULL_BODY,
  { name: 'Deadlift (or Trap Bar)', sets: 4, reps: '6-8', intensity: 'RPE 5-6', rest_seconds: 120, notes: 'Light-moderate load. Focus on form.', slot_key: 'hinge_heavy' },
  { name: 'Incline Push-Ups or DB Press', sets: 3, reps: '10', intensity: 'RPE 5-6', rest_seconds: 90, notes: 'DB press ok.', slot_key: 'incline_press' },
  { name: 'Kettlebell Swing', sets: 3, reps: '12', intensity: 'moderate', rest_seconds: 90, notes: 'Hip hinge focus. KB or DB ok.', slot_key: 'kb_swing' },
  { name: 'Farmer Carry', sets: 3, reps: '30 sec', intensity: 'moderate', rest_seconds: 60, notes: 'Stand tall, brace core.', slot_key: 'farmer_carry' },
  { name: 'Mobility Block', sets: 1, reps: '8-12 min', intensity: 'relaxed', rest_seconds: 0, notes: 'Hip flexor stretch, 90/90 hips, T-spine rotation, box/nasal breathing. Must be logged to complete session.', item_type: 'cooldown' },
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
    { title: 'Lower Body + Core', exercises: AF_LOWER_CORE_EXERCISES },
    { title: 'Upper Body Balance', exercises: AF_UPPER_BALANCE_EXERCISES },
    { title: 'Conditioning + Skill', exercises: AF_CONDITIONING_SKILL_EXERCISES },
    { title: 'Full Body + Mobility', exercises: AF_FULL_BODY_MOBILITY_EXERCISES },
  ],
};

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
