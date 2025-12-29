// Program template definitions for Forged Operator

export type TemplateKey = 'ul_4' | 'fb_3';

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
};

// Default training days for each template
export const DEFAULT_TRAINING_DAYS: Record<TemplateKey, number[]> = {
  ul_4: [1, 2, 4, 5], // Mon, Tue, Thu, Fri
  fb_3: [1, 3, 5],     // Mon, Wed, Fri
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
};

// Helper to get workout labels for a template
export function getWorkoutLabels(templateKey: TemplateKey): string[] {
  return PROGRAM_TEMPLATES[templateKey].workoutTitles;
}

// Helper to get required day count for a template
export function getRequiredDays(templateKey: TemplateKey): number {
  return PROGRAM_TEMPLATES[templateKey].days;
}
