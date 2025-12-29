// Program template definitions for Forged Operator

export type TemplateKey = 'ul_4' | 'fb_3' | 'mg_5';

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
};

// Default training days for each template
export const DEFAULT_TRAINING_DAYS: Record<TemplateKey, number[]> = {
  ul_4: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
  fb_3: [1, 3, 5],     // Mon, Wed, Fri
  mg_5: [1, 2, 3, 5, 6], // Mon, Tue, Wed, Fri, Sat
};

// ============================================================
// UPPER/LOWER 4-DAY TEMPLATE (ul_4)
// ============================================================

const LOWER_A_EXERCISES = [
  { name: 'Back Squat', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'No barbell: goblet squat or leg press.' },
  { name: 'Romanian Deadlift', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: 'DB RDL ok.' },
  { name: 'Walking Lunge', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Leg Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: 'Band curl ok.' },
  { name: 'Calf Raise', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  { name: 'Core Circuit', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + dead bug 10/side + side plank 30s/side.' },
];

const UPPER_A_EXERCISES = [
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: 'DB bench ok.' },
  { name: 'Pull-ups / Lat Pulldown', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'DB Incline Press', sets: 3, reps: '8-10', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Row (cable or DB)', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Arms Superset', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl + triceps pressdown.' },
];

const LOWER_B_EXERCISES = [
  { name: 'Deadlift (or Trap Bar)', sets: 4, reps: '4-6', intensity: 'RPE 7-8', rest_seconds: 180, notes: 'If new to deadlift: trap bar or RDL.' },
  { name: 'Front Squat or Leg Press', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Hip Thrust', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Split Squat', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Hamstring Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Hanging knee raise 10 + pallof press 12/side.' },
];

const UPPER_B_EXERCISES = [
  { name: 'Overhead Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Barbell Row', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Dips or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null },
  { name: 'Chest-supported Row', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Face Pulls', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Arms Finisher', sets: 2, reps: '12-15', intensity: 'burn', rest_seconds: 60, notes: 'Hammer curl + overhead triceps extension.' },
];

// ============================================================
// FULL BODY 3-DAY TEMPLATE (fb_3)
// ============================================================

const FULL_BODY_A_EXERCISES = [
  { name: 'Back Squat', sets: 4, reps: '5-8', intensity: 'RPE 7', rest_seconds: 180, notes: null },
  { name: 'Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: null },
  { name: 'Row', sets: 4, reps: '8-10', intensity: 'moderate', rest_seconds: 150, notes: null },
  { name: 'RDL', sets: 3, reps: '8-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Lateral Raise', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + dead bug 10/side' },
];

const FULL_BODY_B_EXERCISES = [
  { name: 'Deadlift/Trap Bar', sets: 4, reps: '3-6', intensity: 'RPE 7-8', rest_seconds: 180, notes: null },
  { name: 'Overhead Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Pull-ups/Lat Pulldown', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Split Squat', sets: 3, reps: '8-10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Incline DB Press', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Arms Superset', sets: 3, reps: '10-12', intensity: 'controlled', rest_seconds: 60, notes: 'Curl + pressdown' },
];

const FULL_BODY_C_EXERCISES = [
  { name: 'Front Squat/Leg Press', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'DB Bench or Dips', sets: 4, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Chest-supported Row', sets: 4, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Hip Thrust', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Face Pulls', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Calves + Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Calves 12-15 + Pallof press 12/side' },
];

// ============================================================
// MUSCLE GROUP 5-DAY TEMPLATE (mg_5) - Hypertrophy
// ============================================================

const CHEST_EXERCISES = [
  { name: 'Barbell Bench Press', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 180, notes: null },
  { name: 'Incline DB Press', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Cable or Pec-Deck Fly', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Weighted Dips (Chest Lean) or Push-ups', sets: 3, reps: 'AMRAP (stop 2 reps shy)', intensity: 'controlled', rest_seconds: 120, notes: null },
  { name: 'Low-to-High Cable Fly', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Upper chest bias.' },
  { name: 'Machine Chest Press', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: 'Constant tension.' },
];

const BACK_EXERCISES = [
  { name: 'Barbell or Chest-Supported Row', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Pull-ups or Lat Pulldown', sets: 4, reps: '6-10', intensity: 'moderate', rest_seconds: 150, notes: null },
  { name: 'Single-Arm DB Row or Seated Cable Row', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Face Pull', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Rear Delt Fly (Cable or DB)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Straight-Arm Pulldown', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Lat isolation.' },
];

const SHOULDERS_EXERCISES = [
  { name: 'Overhead Press (Barbell or DB)', sets: 4, reps: '6-8', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Front Raise (Plate or DB)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Lateral Raise (DB or Cable)', sets: 4, reps: '12-15', intensity: 'controlled', rest_seconds: 60, notes: null },
  { name: 'Rear Delt Fly (Reverse Pec-Deck or Cable)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Upright Row (Cable, Moderate Grip)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'DB or Barbell Shrugs', sets: 3, reps: '10-15', intensity: 'moderate', rest_seconds: 90, notes: 'Traps focus.' },
];

const LEGS_EXERCISES = [
  { name: 'Back Squat or Leg Press', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 180, notes: null },
  { name: 'Romanian Deadlift', sets: 4, reps: '6-10', intensity: 'RPE 7', rest_seconds: 150, notes: null },
  { name: 'Walking Lunge', sets: 3, reps: '10/leg', intensity: 'moderate', rest_seconds: 120, notes: null },
  { name: 'Leg Curl', sets: 3, reps: '12-15', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Calf Raise', sets: 4, reps: '12-15', intensity: 'moderate', rest_seconds: 60, notes: null },
  { name: 'Core', sets: 3, reps: '1 round', intensity: 'steady', rest_seconds: 60, notes: 'Plank 45s + pallof press 12/side.' },
];

const ARMS_EXERCISES = [
  { name: 'Close-Grip Bench Press or Weighted Dips', sets: 4, reps: '6-10', intensity: 'moderate', rest_seconds: 150, notes: 'Triceps: all three heads.' },
  { name: 'Overhead Triceps Extension (DB or Cable)', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: null },
  { name: 'Cable Pressdown (Straight or V-bar)', sets: 3, reps: '10-15', intensity: 'controlled', rest_seconds: 90, notes: null },
  { name: 'Incline DB Curl', sets: 3, reps: '10-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: long head focus.' },
  { name: 'EZ-Bar or Preacher Curl', sets: 3, reps: '8-12', intensity: 'moderate', rest_seconds: 90, notes: 'Biceps: short head focus.' },
  { name: 'Hammer Curl (DB or Rope)', sets: 3, reps: '12-15', intensity: 'controlled', rest_seconds: 90, notes: 'Brachialis focus.' },
];

// ============================================================
// TEMPLATE WORKOUT DEFINITIONS
// ============================================================

export interface WorkoutTemplate {
  title: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    intensity: string;
    rest_seconds: number;
    notes: string | null;
  }[];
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
};

// Helper to get workout labels for a template
export function getWorkoutLabels(templateKey: TemplateKey): string[] {
  return PROGRAM_TEMPLATES[templateKey].workoutTitles;
}

// Helper to get required day count for a template
export function getRequiredDays(templateKey: TemplateKey): number {
  return PROGRAM_TEMPLATES[templateKey].days;
}
