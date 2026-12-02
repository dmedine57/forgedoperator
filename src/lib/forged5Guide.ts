// Public Forged 5 program pages: day slugs, summaries and per-exercise standards/scaling.
import { WORKOUT_TEMPLATES, type ExerciseDefinition } from './programTemplates';

export interface Forged5Day {
  slug: string;
  dayLabel: string;
  title: string;
  objective: string;
  emphasis: string[];
  coachingNote: string;
  duration: string;
  exercises: ExerciseDefinition[];
}

const META = [
  { slug: 'back-triceps', dayLabel: 'Day 1 · Monday', duration: '65–80 min',
    objective: 'Build back width, thickness and pulling strength, plus triceps strength, without overtiring the triceps before Day 2.',
    emphasis: ['Back thickness and width', 'Vertical and horizontal pulling strength', 'Triceps development', 'Grip strength'],
    coachingNote: 'Keep two to three reps in reserve on triceps work to save pressing strength for Day 2. Use bodyweight or assisted pull-ups if weighted pull-ups are too hard.' },
  { slug: 'chest-biceps', dayLabel: 'Day 2 · Tuesday', duration: '65–80 min',
    objective: 'Improve pressing strength, develop the upper and middle chest, and build biceps strength and size.',
    emphasis: ['Bench press strength', 'Upper and lower chest development', 'Biceps hypertrophy', 'Brachialis and forearm development'],
    coachingNote: 'Control the lowering on every curl and avoid momentum. Keep biceps work around two reps in reserve — they already worked on Day 1.' },
  { slug: 'legs-abs-shoulders', dayLabel: 'Day 3 · Wednesday', duration: '75–90 min',
    objective: 'Develop balanced lower-body strength, shoulder width, core stability and muscular endurance.',
    emphasis: ['Quad and hamstring development', 'Calf strength', 'Front, side and rear delts', 'Abdominal strength'],
    coachingNote: 'A higher-volume development day, not a max-effort day. Keep squats and shoulder presses around RPE 7–8. Lateral raises and reverse pec deck can be supersetted.' },
  { slug: 'upper-body-strength', dayLabel: 'Day 4 · Friday', duration: '75–90 min',
    objective: 'Build upper-body strength with heavy compound pressing and pulling, plus accessory work.',
    emphasis: ['Upper-body compound strength', 'Horizontal and vertical pressing', 'Horizontal and vertical pulling', 'Grip and shoulder stability'],
    coachingNote: 'Prioritize progressive overload on the first four movements. Chest-supported rows spare the lower back before tomorrow’s heavy lower session.' },
  { slug: 'lower-body-strength', dayLabel: 'Day 5 · Saturday', duration: '75–90 min',
    objective: 'Increase maximum lower-body strength, posterior-chain development, single-leg strength and core stability.',
    emphasis: ['Heavy lower-body strength', 'Posterior chain', 'Single-leg strength', 'Lower-leg durability', 'Core stability'],
    coachingNote: 'The trap bar deadlift is the main strength lift. Don’t take accessories to failure after heavy deadlifts and front squats.' },
];

export const FORGED5_DAYS: Forged5Day[] = WORKOUT_TEMPLATES.f5_5.map((w, i) => ({
  ...META[i],
  title: w.title,
  exercises: w.exercises.filter((e) => !e.item_type || e.item_type === 'exercise'),
}));

export const forged5Path = (slug?: string) => (slug ? `/forged-5/${slug}` : '/forged-5');

export const FORGED5_STANDARDS: Record<string, { standard: string; scaling: string }> = {
  'Barbell Bent-Over Row': { standard: 'Hinge to roughly 45°, flat back, bar pulled to the lower ribs and lowered to full arm extension each rep.', scaling: 'Chest-supported or single-arm dumbbell row; lighten the bar.' },
  'Weighted Pull-Up': { standard: 'Start from a dead hang, chin clears the bar, return to straight arms. No kipping.', scaling: 'Bodyweight pull-ups, band-assisted pull-ups or lat pulldown.' },
  'Chest-Supported T-Bar Row': { standard: 'Chest stays on the pad; pull handles to the torso, squeeze the shoulder blades, full stretch at the bottom.', scaling: 'Chest-supported dumbbell row or seated cable row.' },
  'Neutral-Grip Lat Pulldown': { standard: 'Pull the handle to the upper chest with elbows driving down; control the bar back to full stretch.', scaling: 'Lighter stack or single-arm cable pulldown.' },
  'Straight-Arm Cable Pulldown': { standard: 'Arms nearly straight, sweep the bar from eye level to the thighs using the lats only.', scaling: 'Band straight-arm pulldown or lighter load.' },
  'EZ-Bar Skull Crusher': { standard: 'Upper arms stay still; lower the bar to just behind the forehead, then lock out.', scaling: 'Dumbbell skull crusher or cable overhead extension.' },
  'Rope Triceps Pushdown': { standard: 'Elbows pinned at the sides, full lockout with the rope split at the bottom.', scaling: 'Band pushdown or straight-bar pushdown.' },
  'Barbell Flat Bench Press': { standard: 'Bar touches the chest with control, presses to full lockout; hips and head stay down.', scaling: 'Dumbbell bench press, machine press or push-ups.' },
  'Incline Dumbbell Bench Press': { standard: '30–45° bench; dumbbells lower to the outer upper chest and press to lockout.', scaling: 'Lighter dumbbells or incline machine press.' },
  'Plate-Loaded Chest Press': { standard: 'Full range from a deep stretch to lockout, back flat against the pad.', scaling: 'Selectorized chest press or dumbbell press.' },
  'High-to-Low Cable Fly': { standard: 'Slight bend in the elbows; sweep the handles from shoulder height down and together at the hips.', scaling: 'Band fly or pec deck.' },
  'Standing EZ-Bar Curl': { standard: 'Stand tall, elbows still, curl from straight arms to full contraction with no body swing.', scaling: 'Dumbbell curls or cable curls.' },
  'Incline Dumbbell Curl': { standard: 'Back on a 45–60° bench, arms hang straight; curl without moving the upper arms.', scaling: 'Seated dumbbell curl or cable curl.' },
  'Cross-Body Hammer Curl': { standard: 'Neutral grip, curl the dumbbell toward the opposite shoulder, lower fully.', scaling: 'Standard hammer curl or rope cable curl.' },
  'High-Bar Back Squat': { standard: 'Bar on the upper traps; hip crease at or below the knee, stand to full hip and knee extension.', scaling: 'Goblet squat, safety-bar squat or box squat.' },
  '45-Degree Leg Press': { standard: 'Lower until the knees reach about 90° without the low back lifting off the pad; press without locking out hard.', scaling: 'Reduce depth slightly or lighten load; hack squat works too.' },
  'Seated Leg Curl': { standard: 'Hips stay down, curl the pad to full knee bend, return slowly to straight.', scaling: 'Lying leg curl or stability-ball hamstring curl.' },
  'Standing Calf Raise Machine': { standard: 'Full stretch at the bottom, rise to the highest heel position, pause one second.', scaling: 'Bodyweight single-leg calf raise on a step.' },
  'Seated Dumbbell Shoulder Press': { standard: 'Back supported; dumbbells from shoulder level to full lockout overhead.', scaling: 'Machine shoulder press or lighter dumbbells.' },
  'Single-Arm Cable Lateral Raise': { standard: 'Raise the arm out to the side to shoulder height, lead with the elbow, no torso lean.', scaling: 'Dumbbell lateral raise or band lateral raise.' },
  'Reverse Pec Deck Fly': { standard: 'Arms open to straight out at the sides, squeeze the rear delts, control back.', scaling: 'Bent-over dumbbell reverse fly or band pull-aparts.' },
  'Hanging Leg Raise': { standard: 'From a still dead hang, raise the legs to at least hip height without swinging.', scaling: 'Hanging knee raise, captain’s chair raise or lying leg raise.' },
  'Kneeling Cable Crunch': { standard: 'Hips fixed; curl the ribs toward the pelvis, pause, return to tall kneeling.', scaling: 'Bodyweight crunch or band crunch.' },
  'Barbell Incline Bench Press': { standard: 'Bar touches the upper chest under control and presses to full lockout.', scaling: 'Incline dumbbell press or incline machine press.' },
  'Weighted Chin-Up': { standard: 'Underhand grip, dead hang to chin over the bar, no kipping.', scaling: 'Bodyweight or band-assisted chin-ups, or underhand pulldown.' },
  'Standing Barbell Overhead Press': { standard: 'Bar from the front rack to lockout overhead with no leg drive; glutes and abs braced.', scaling: 'Seated dumbbell press or landmine press.' },
  'Chest-Supported Dumbbell Row': { standard: 'Chest on an incline bench; row dumbbells to the hips, full stretch at the bottom.', scaling: 'Seal row, machine row or single-arm row.' },
  'Close-Grip Barbell Bench Press': { standard: 'Hands about shoulder-width, elbows tucked, bar to the lower chest and full lockout.', scaling: 'Dumbbell close-grip press or diamond push-ups.' },
  'Rope Face Pull': { standard: 'Pull the rope to the forehead with elbows high and hands finishing beside the ears.', scaling: 'Band face pull or reverse fly.' },
  'Standing Barbell Curl': { standard: 'Strict curl from full extension to full contraction, no swing.', scaling: 'EZ-bar curl or dumbbell curl.' },
  'Dumbbell Farmer Carry': { standard: 'Walk 40 m tall and braced with heavy dumbbells, no setting them down.', scaling: 'Lighter dumbbells or shorter distance with a rest break.' },
  'Trap Bar Deadlift': { standard: 'Neutral spine, stand to full hip and knee lockout, lower under control to the floor each rep.', scaling: 'High-handle trap bar, Romanian deadlift or kettlebell deadlift.' },
  'Barbell Front Squat': { standard: 'Bar in the front rack, elbows high, hip crease below the knee, stand fully.', scaling: 'Goblet squat or safety-bar squat.' },
  'Barbell Hip Thrust': { standard: 'Upper back on a bench, drive hips to full extension with a one-second squeeze, chin tucked.', scaling: 'Dumbbell or bodyweight glute bridge.' },
  'Dumbbell Bulgarian Split Squat': { standard: 'Rear foot on a bench; back knee lowers close to the floor, front foot flat. 8 reps each leg.', scaling: 'Bodyweight split squat or reverse lunge.' },
  'Lying Leg Curl': { standard: 'Hips pressed into the pad, curl to full bend, lower slowly.', scaling: 'Seated leg curl or stability-ball curl.' },
  'Seated Calf Raise': { standard: 'Full stretch at the bottom, full rise at the top, one-second pause.', scaling: 'Dumbbell-on-knee seated calf raise.' },
  'Tibialis Raise': { standard: 'Back against a wall, heels forward; lift the toes as high as possible, lower slowly.', scaling: 'Move the heels closer to the wall to make it easier.' },
  'Ab Wheel Rollout': { standard: 'From the knees, roll out with a flat back as far as you can control, then pull back with the abs.', scaling: 'Shorter rollouts, stability-ball rollout or plank.' },
};
