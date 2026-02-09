export type MuscleGroup =
  | 'chest' | 'front_delts' | 'biceps' | 'forearms' | 'abs' | 'obliques'
  | 'quads' | 'hip_flexors' | 'tibialis'
  | 'traps' | 'rear_delts' | 'lats' | 'rhomboids' | 'lower_back'
  | 'triceps' | 'glutes' | 'hamstrings' | 'calves';

export interface MuscleActivation {
  primary: MuscleGroup[];
  secondary: MuscleGroup[];
}

const EXERCISE_KEYWORDS: [string[], MuscleActivation][] = [
  [['bench', 'chest press'], { primary: ['chest'], secondary: ['front_delts', 'triceps'] }],
  [['incline press', 'incline bench', 'incline db'], { primary: ['chest', 'front_delts'], secondary: ['triceps'] }],
  [['fly', 'pec deck', 'cable cross'], { primary: ['chest'], secondary: ['front_delts'] }],
  [['push-up', 'pushup', 'push up'], { primary: ['chest'], secondary: ['front_delts', 'triceps'] }],
  [['dip'], { primary: ['chest', 'triceps'], secondary: ['front_delts'] }],
  [['overhead press', 'ohp', 'military press', 'shoulder press', 'db press'], { primary: ['front_delts'], secondary: ['triceps', 'traps'] }],
  [['lateral raise', 'side raise'], { primary: ['front_delts'], secondary: ['traps'] }],
  [['face pull', 'rear delt', 'reverse fly'], { primary: ['rear_delts'], secondary: ['rhomboids', 'traps'] }],
  [['y-raise', 'y raise'], { primary: ['rear_delts', 'traps'], secondary: ['rhomboids'] }],
  [['shrug'], { primary: ['traps'], secondary: [] }],
  [['pull-up', 'pullup', 'chin-up', 'chinup', 'lat pull'], { primary: ['lats'], secondary: ['biceps', 'rear_delts', 'rhomboids'] }],
  [['row', 'cable row', 'bent over', 'pendlay', 'barbell row', 'db row'], { primary: ['lats', 'rhomboids'], secondary: ['biceps', 'rear_delts'] }],
  [['curl', 'bicep'], { primary: ['biceps'], secondary: ['forearms'] }],
  [['hammer curl'], { primary: ['biceps', 'forearms'], secondary: [] }],
  [['tricep', 'pushdown', 'skull crush', 'kickback', 'close grip'], { primary: ['triceps'], secondary: [] }],
  [['squat', 'goblet'], { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'lower_back', 'abs'] }],
  [['front squat'], { primary: ['quads'], secondary: ['glutes', 'abs'] }],
  [['deadlift', 'rdl', 'romanian'], { primary: ['hamstrings', 'glutes', 'lower_back'], secondary: ['traps', 'forearms', 'quads'] }],
  [['hip thrust', 'glute bridge'], { primary: ['glutes'], secondary: ['hamstrings'] }],
  [['lunge', 'split squat', 'step up', 'step-up', 'bulgarian'], { primary: ['quads', 'glutes'], secondary: ['hamstrings'] }],
  [['leg press'], { primary: ['quads', 'glutes'], secondary: ['hamstrings'] }],
  [['leg extension', 'leg ext'], { primary: ['quads'], secondary: [] }],
  [['leg curl', 'hamstring curl'], { primary: ['hamstrings'], secondary: [] }],
  [['calf raise', 'calf'], { primary: ['calves'], secondary: [] }],
  [['good morning'], { primary: ['hamstrings', 'lower_back'], secondary: ['glutes'] }],
  [['plank', 'ab wheel', 'crunch', 'sit-up', 'sit up', 'leg raise', 'v-up', 'hollow'], { primary: ['abs'], secondary: ['obliques'] }],
  [['russian twist', 'oblique', 'side bend', 'woodchop'], { primary: ['obliques'], secondary: ['abs'] }],
  [['back extension', 'hyperextension', 'superman'], { primary: ['lower_back'], secondary: ['glutes'] }],
  [['wrist curl', 'grip'], { primary: ['forearms'], secondary: [] }],
  [['farmer carry', 'farmer walk', 'farmer'], { primary: ['forearms', 'traps'], secondary: ['abs', 'obliques', 'glutes'] }],
  [['pallof', 'anti-rotation'], { primary: ['abs', 'obliques'], secondary: ['front_delts'] }],
  [['dead bug'], { primary: ['abs'], secondary: ['hip_flexors'] }],
  [['side plank'], { primary: ['obliques'], secondary: ['abs', 'glutes'] }],
  [['landmine press', 'landmine'], { primary: ['front_delts', 'chest'], secondary: ['triceps', 'abs'] }],
  [['incline push-up', 'incline pushup'], { primary: ['chest'], secondary: ['front_delts', 'triceps'] }],
  [['trap bar', 'hex bar'], { primary: ['quads', 'glutes', 'hamstrings'], secondary: ['lower_back', 'traps', 'forearms'] }],
  [['med ball slam', 'ball slam'], { primary: ['lats', 'abs'], secondary: ['front_delts', 'triceps', 'glutes'] }],
  [['jump rope', 'skipping'], { primary: ['calves'], secondary: ['quads', 'abs'] }],
  [['t-spine', 'thoracic'], { primary: ['rhomboids'], secondary: ['rear_delts', 'lower_back'] }],
  [['hip flexor stretch', '90/90'], { primary: ['hip_flexors'], secondary: ['glutes'] }],
  [['clean', 'snatch', 'thruster'], { primary: ['quads', 'front_delts', 'traps'], secondary: ['glutes', 'hamstrings', 'triceps', 'abs'] }],
  [['wall ball', 'med ball'], { primary: ['quads', 'front_delts'], secondary: ['glutes', 'abs', 'triceps'] }],
  [['burpee'], { primary: ['chest', 'quads'], secondary: ['front_delts', 'triceps', 'abs'] }],
  [['kettlebell swing', 'kb swing'], { primary: ['glutes', 'hamstrings'], secondary: ['lower_back', 'front_delts', 'abs'] }],
  [['muscle-up', 'muscle up'], { primary: ['lats', 'chest', 'triceps'], secondary: ['biceps', 'front_delts', 'abs'] }],
  [['handstand', 'hspu'], { primary: ['front_delts', 'triceps'], secondary: ['traps', 'abs'] }],
  [['toes to bar', 'toes-to-bar', 'knees to elbow'], { primary: ['abs', 'hip_flexors'], secondary: ['forearms', 'lats'] }],
  [['box jump'], { primary: ['quads', 'glutes', 'calves'], secondary: ['hamstrings'] }],
  [['sled push', 'sled pull', 'prowler'], { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves', 'front_delts'] }],
  [['ski erg', 'ski'], { primary: ['lats', 'triceps'], secondary: ['abs', 'rear_delts'] }],
  [['row erg', 'rowing', 'concept'], { primary: ['lats', 'quads'], secondary: ['biceps', 'hamstrings', 'glutes', 'abs'] }],
  [['assault bike', 'echo bike', 'air bike'], { primary: ['quads', 'hamstrings'], secondary: ['glutes', 'calves', 'front_delts', 'triceps'] }],
  [['heavy partial', 'rack pull'], { primary: ['lower_back', 'traps'], secondary: ['forearms', 'glutes'] }],
];

const MODALITY_DEFAULTS: Record<string, MuscleActivation> = {
  run: { primary: ['quads', 'hamstrings', 'calves', 'glutes'], secondary: ['hip_flexors', 'abs', 'tibialis'] },
  bike: { primary: ['quads', 'hamstrings', 'glutes'], secondary: ['calves', 'hip_flexors'] },
  swim: { primary: ['lats', 'front_delts', 'rear_delts'], secondary: ['chest', 'triceps', 'abs', 'hip_flexors'] },
  crossfit: { primary: ['quads', 'chest', 'front_delts', 'lats'], secondary: ['hamstrings', 'glutes', 'abs', 'biceps', 'triceps', 'traps'] },
  hyrox: { primary: ['quads', 'hamstrings', 'glutes', 'front_delts', 'lats'], secondary: ['calves', 'chest', 'abs', 'biceps', 'forearms', 'triceps'] },
  strength: { primary: ['chest', 'quads', 'lats'], secondary: ['front_delts', 'triceps', 'biceps', 'hamstrings', 'glutes'] },
  conditioning: { primary: ['quads', 'hamstrings', 'glutes'], secondary: ['calves', 'abs', 'front_delts'] },
  rebuild: { primary: ['glutes', 'abs', 'lower_back'], secondary: ['quads', 'hamstrings', 'front_delts', 'rhomboids'] },
};

export function getMusclesForExercise(name: string): MuscleActivation {
  const lower = name.toLowerCase();
  for (const [keywords, activation] of EXERCISE_KEYWORDS) {
    if (keywords.some(kw => lower.includes(kw))) {
      return activation;
    }
  }
  return { primary: [], secondary: [] };
}

export function getMusclesForModality(modality: string): MuscleActivation {
  return MODALITY_DEFAULTS[modality] || MODALITY_DEFAULTS.strength;
}

export function getMusclesForExercises(exercises: string[]): MuscleActivation {
  const primary = new Set<MuscleGroup>();
  const secondary = new Set<MuscleGroup>();

  for (const ex of exercises) {
    const activation = getMusclesForExercise(ex);
    activation.primary.forEach(m => primary.add(m));
    activation.secondary.forEach(m => secondary.add(m));
  }

  // Remove from secondary if already primary
  primary.forEach(m => secondary.delete(m));

  return { primary: Array.from(primary), secondary: Array.from(secondary) };
}

export function getMusclesForWorkout(modality: string, exercises?: string[]): MuscleActivation {
  if (exercises && exercises.length > 0) {
    const result = getMusclesForExercises(exercises);
    // If no exercises matched, fall back to modality defaults
    if (result.primary.length === 0 && result.secondary.length === 0) {
      return getMusclesForModality(modality);
    }
    return result;
  }
  return getMusclesForModality(modality);
}
