// Exercise Slots with Variant Rotation System
// Each movement slot has multiple variants (A, B, future C)
// Variants rotate every 2 blocks (8 weeks)

export interface ExerciseVariant {
  name: string;
  notes?: string;
}

export interface ExerciseSlot {
  key: string;
  label: string; // Short display label for UI
  category: 'lower' | 'upper' | 'core';
  variants: ExerciseVariant[];
}

// Movement slot definitions with variants
export const EXERCISE_SLOTS: Record<string, ExerciseSlot> = {
  // ========== LOWER BODY ==========
  squat_primary: {
    key: 'squat_primary',
    label: 'Squat',
    category: 'lower',
    variants: [
      { name: 'Back Squat', notes: 'No barbell: goblet squat or leg press.' },
      { name: 'Front Squat', notes: 'Hands-free: safety bar or goblet squat.' },
    ],
  },
  squat_secondary: {
    key: 'squat_secondary',
    label: 'Squat Alt',
    category: 'lower',
    variants: [
      { name: 'Front Squat or Leg Press' },
      { name: 'Hack Squat or Leg Press' },
    ],
  },
  hinge_primary: {
    key: 'hinge_primary',
    label: 'Hinge',
    category: 'lower',
    variants: [
      { name: 'Romanian Deadlift', notes: 'DB RDL ok.' },
      { name: 'Stiff-Leg Deadlift', notes: 'Keep slight knee bend.' },
    ],
  },
  hinge_heavy: {
    key: 'hinge_heavy',
    label: 'Deadlift',
    category: 'lower',
    variants: [
      { name: 'Deadlift (or Trap Bar)', notes: 'If new to deadlift: trap bar or RDL.' },
      { name: 'Trap Bar Deadlift', notes: 'More quad-dominant than conventional.' },
    ],
  },
  lunge_pattern: {
    key: 'lunge_pattern',
    label: 'Lunge',
    category: 'lower',
    variants: [
      { name: 'Walking Lunge' },
      { name: 'Reverse Lunge' },
    ],
  },
  split_squat: {
    key: 'split_squat',
    label: 'Split Squat',
    category: 'lower',
    variants: [
      { name: 'Split Squat' },
      { name: 'Bulgarian Split Squat' },
    ],
  },
  hip_thrust: {
    key: 'hip_thrust',
    label: 'Hip Thrust',
    category: 'lower',
    variants: [
      { name: 'Hip Thrust' },
      { name: 'Glute Bridge (Weighted)' },
    ],
  },
  leg_curl: {
    key: 'leg_curl',
    label: 'Leg Curl',
    category: 'lower',
    variants: [
      { name: 'Leg Curl', notes: 'Band curl ok.' },
      { name: 'Nordic Curl (Eccentric)', notes: 'Use assistance if needed.' },
    ],
  },
  hamstring_curl: {
    key: 'hamstring_curl',
    label: 'Ham Curl',
    category: 'lower',
    variants: [
      { name: 'Hamstring Curl' },
      { name: 'Seated Leg Curl' },
    ],
  },
  calf_raise: {
    key: 'calf_raise',
    label: 'Calves',
    category: 'lower',
    variants: [
      { name: 'Calf Raise' },
      { name: 'Seated Calf Raise' },
    ],
  },

  // ========== UPPER BODY - PUSH ==========
  bench_primary: {
    key: 'bench_primary',
    label: 'Bench',
    category: 'upper',
    variants: [
      { name: 'Bench Press', notes: 'DB bench ok.' },
      { name: 'DB Bench Press', notes: 'Better ROM than barbell.' },
    ],
  },
  incline_press: {
    key: 'incline_press',
    label: 'Incline',
    category: 'upper',
    variants: [
      { name: 'DB Incline Press' },
      { name: 'Incline Barbell Press' },
    ],
  },
  overhead_press: {
    key: 'overhead_press',
    label: 'OHP',
    category: 'upper',
    variants: [
      { name: 'Overhead Press' },
      { name: 'DB Shoulder Press (Seated)' },
    ],
  },
  dip_pattern: {
    key: 'dip_pattern',
    label: 'Dips',
    category: 'upper',
    variants: [
      { name: 'Dips or Push-ups' },
      { name: 'Weighted Dips', notes: 'Assisted ok if needed.' },
    ],
  },

  // ========== UPPER BODY - PULL ==========
  vertical_pull: {
    key: 'vertical_pull',
    label: 'Pull',
    category: 'upper',
    variants: [
      { name: 'Pull-ups / Lat Pulldown' },
      { name: 'Neutral-Grip Pulldown' },
    ],
  },
  row_primary: {
    key: 'row_primary',
    label: 'Row',
    category: 'upper',
    variants: [
      { name: 'Barbell Row' },
      { name: 'Pendlay Row' },
    ],
  },
  row_secondary: {
    key: 'row_secondary',
    label: 'Row Alt',
    category: 'upper',
    variants: [
      { name: 'Row (cable or DB)' },
      { name: 'Seated Cable Row' },
    ],
  },
  chest_supported_row: {
    key: 'chest_supported_row',
    label: 'CS Row',
    category: 'upper',
    variants: [
      { name: 'Chest-supported Row' },
      { name: 'T-Bar Row' },
    ],
  },

  // ========== ISOLATION ==========
  lateral_raise: {
    key: 'lateral_raise',
    label: 'Laterals',
    category: 'upper',
    variants: [
      { name: 'Lateral Raise' },
      { name: 'Cable Lateral Raise' },
    ],
  },
  face_pull: {
    key: 'face_pull',
    label: 'Face Pull',
    category: 'upper',
    variants: [
      { name: 'Face Pulls' },
      { name: 'Band Pull-Aparts' },
    ],
  },
  arms_superset: {
    key: 'arms_superset',
    label: 'Arms',
    category: 'upper',
    variants: [
      { name: 'Arms Superset', notes: 'Curl + triceps pressdown.' },
      { name: 'Arms Superset', notes: 'Hammer curl + overhead extension.' },
    ],
  },
  arms_finisher: {
    key: 'arms_finisher',
    label: 'Arms Fin',
    category: 'upper',
    variants: [
      { name: 'Arms Finisher', notes: 'Hammer curl + overhead triceps extension.' },
      { name: 'Arms Finisher', notes: 'Preacher curl + cable pushdown.' },
    ],
  },

  // ========== CORE ==========
  core_circuit: {
    key: 'core_circuit',
    label: 'Core',
    category: 'core',
    variants: [
      { name: 'Core Circuit', notes: 'Plank 45s + dead bug 10/side + side plank 30s/side.' },
      { name: 'Core Circuit', notes: 'Ab wheel 10 + bird dog 10/side + hollow hold 30s.' },
    ],
  },
  core_hanging: {
    key: 'core_hanging',
    label: 'Core',
    category: 'core',
    variants: [
      { name: 'Core', notes: 'Hanging knee raise 10 + pallof press 12/side.' },
      { name: 'Core', notes: 'Leg raise 10 + cable crunch 15.' },
    ],
  },
};

// Get the current variant index for a given variant cycle (0-indexed)
export function getVariantIndex(variantCycle: number, totalVariants: number): number {
  return variantCycle % totalVariants;
}

// Get the current exercise variant for a slot based on variant cycle
export function getExerciseForSlot(slotKey: string, variantCycle: number): ExerciseVariant | null {
  const slot = EXERCISE_SLOTS[slotKey];
  if (!slot) return null;
  
  const variantIndex = getVariantIndex(variantCycle, slot.variants.length);
  return slot.variants[variantIndex];
}

// Check if a slot key exists
export function isSlotKey(key: string): boolean {
  return key in EXERCISE_SLOTS;
}

// Get the slot label for display
export function getSlotLabel(slotKey: string): string {
  return EXERCISE_SLOTS[slotKey]?.label || '';
}

// Get slot category (for progression percentage calculation)
export function getSlotCategory(slotKey: string): 'lower' | 'upper' | 'core' | null {
  return EXERCISE_SLOTS[slotKey]?.category || null;
}

// Map legacy exercise names to slot keys for migration
export const EXERCISE_TO_SLOT_MAP: Record<string, string> = {
  'Back Squat': 'squat_primary',
  'Front Squat': 'squat_primary',
  'Front Squat or Leg Press': 'squat_secondary',
  'Hack Squat or Leg Press': 'squat_secondary',
  'Romanian Deadlift': 'hinge_primary',
  'RDL': 'hinge_primary',
  'Stiff-Leg Deadlift': 'hinge_primary',
  'Deadlift (or Trap Bar)': 'hinge_heavy',
  'Deadlift/Trap Bar': 'hinge_heavy',
  'Trap Bar Deadlift': 'hinge_heavy',
  'Walking Lunge': 'lunge_pattern',
  'Reverse Lunge': 'lunge_pattern',
  'Split Squat': 'split_squat',
  'Bulgarian Split Squat': 'split_squat',
  'Hip Thrust': 'hip_thrust',
  'Glute Bridge (Weighted)': 'hip_thrust',
  'Leg Curl': 'leg_curl',
  'Hamstring Curl': 'hamstring_curl',
  'Calf Raise': 'calf_raise',
  'Bench Press': 'bench_primary',
  'DB Bench Press': 'bench_primary',
  'DB Incline Press': 'incline_press',
  'Incline DB Press': 'incline_press',
  'Incline Barbell Press': 'incline_press',
  'Overhead Press': 'overhead_press',
  'DB Shoulder Press (Seated)': 'overhead_press',
  'Dips or Push-ups': 'dip_pattern',
  'Weighted Dips': 'dip_pattern',
  'Pull-ups / Lat Pulldown': 'vertical_pull',
  'Pull-ups/Lat Pulldown': 'vertical_pull',
  'Neutral-Grip Pulldown': 'vertical_pull',
  'Barbell Row': 'row_primary',
  'Pendlay Row': 'row_primary',
  'Row (cable or DB)': 'row_secondary',
  'Row': 'row_secondary',
  'Seated Cable Row': 'row_secondary',
  'Chest-supported Row': 'chest_supported_row',
  'Barbell or Chest-Supported Row': 'chest_supported_row',
  'T-Bar Row': 'chest_supported_row',
  'Lateral Raise': 'lateral_raise',
  'Cable Lateral Raise': 'lateral_raise',
  'Face Pulls': 'face_pull',
  'Face Pull': 'face_pull',
  'Band Pull-Aparts': 'face_pull',
  'Arms Superset': 'arms_superset',
  'Arms Finisher': 'arms_finisher',
  'Core Circuit': 'core_circuit',
  'Core': 'core_hanging',
};

// Get the slot key for an exercise name
export function getSlotKeyForExercise(exerciseName: string): string | null {
  return EXERCISE_TO_SLOT_MAP[exerciseName] || null;
}