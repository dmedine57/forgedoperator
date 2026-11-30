/**
 * Movement standards and scaling guidance for the public Hero WOD pages.
 * Matched by keyword against each Hero WOD movement line.
 */
import type { HeroWod } from './heroWods';

export interface MovementGuide {
  movement: string;
  standard: string;
  scaling: string;
}

const RULES: { match: RegExp; movement: string; standard: string; scaling: string }[] = [
  { match: /burpee pull-up/i, movement: 'Burpee Pull-up', standard: 'Chest and thighs touch the floor, then jump to the bar and pull chin over it.', scaling: 'Burpee plus jumping or banded pull-up.' },
  { match: /l-pull-up/i, movement: 'L-Pull-up', standard: 'Legs held parallel to the floor while pulling chin over the bar.', scaling: 'Tuck the knees, or do strict pull-ups.' },
  { match: /ring handstand/i, movement: 'Ring Handstand Push-up', standard: 'Head reaches ring height, then lockout overhead.', scaling: 'Standard handstand push-ups or pike push-ups.' },
  { match: /handstand push-up/i, movement: 'Handstand Push-up', standard: 'Head touches the floor or mat, arms fully locked out at the top, heels on the wall.', scaling: 'Pike push-ups on a box, or dumbbell strict press.' },
  { match: /muscle-up/i, movement: 'Muscle-up', standard: 'Pass from below to above the rings or bar and lock out with arms straight.', scaling: '2 pull-ups + 2 dips per muscle-up, or banded transitions.' },
  { match: /weighted pull-up/i, movement: 'Weighted Pull-up', standard: 'From full hang, chin clears the bar with the prescribed load.', scaling: 'Bodyweight pull-ups, or a lighter load.' },
  { match: /pull-up/i, movement: 'Pull-up', standard: 'Start from full hang with arms straight; chin clears the bar each rep. Kipping allowed.', scaling: 'Banded or jumping pull-ups, or ring rows.' },
  { match: /push-up/i, movement: 'Push-up', standard: 'Chest touches the floor, body stays rigid, arms lock out at the top.', scaling: 'Incline push-ups on a box or bench, or knees down.' },
  { match: /ring dip/i, movement: 'Ring Dip', standard: 'Shoulders drop below the elbows, then full lockout on the rings.', scaling: 'Bar or bench dips, or banded ring dips.' },
  { match: /air squat|^squats|\d squats/i, movement: 'Air Squat', standard: 'Hip crease drops below the knee, then stand to full hip and knee extension.', scaling: 'Squat to a box or bench, or reduce the range.' },
  { match: /overhead squat/i, movement: 'Overhead Squat', standard: 'Bar locked overhead, hips below the knees, stand tall to finish.', scaling: 'Front squats or a PVC pipe and lighter load.' },
  { match: /back squat/i, movement: 'Back Squat', standard: 'Hip crease below the knee, full extension at the top.', scaling: 'Reduce the load to about 60–70% of the prescribed weight.' },
  { match: /squat clean/i, movement: 'Squat Clean', standard: 'Bar received in a full front squat, then stand to full extension.', scaling: 'Lighter load, or hang power clean plus front squat.' },
  { match: /hang power clean/i, movement: 'Hang Power Clean', standard: 'Start from the hang, receive the bar on the shoulders above parallel, stand tall.', scaling: 'Lighter barbell or dumbbell hang cleans.' },
  { match: /power clean|clean & jerk|split clean/i, movement: 'Clean', standard: 'Bar travels from the floor to the shoulders; finish standing with hips and knees extended (and locked out overhead for jerks).', scaling: 'Reduce the load, or use dumbbells.' },
  { match: /power snatch/i, movement: 'Power Snatch', standard: 'Bar from the floor to overhead in one motion, locked out with hips extended.', scaling: 'Lighter load or dumbbell snatches.' },
  { match: /push jerk/i, movement: 'Push Jerk', standard: 'Bar from the shoulders to full lockout overhead, feet together at the finish.', scaling: 'Push press with a lighter load.' },
  { match: /deadlift high pull/i, movement: 'Sumo Deadlift High Pull', standard: 'Wide stance, pull the load to just below the chin with elbows high.', scaling: 'Lighter kettlebell or barbell.' },
  { match: /deadlift/i, movement: 'Deadlift', standard: 'Neutral spine, hips and knees fully extended at the top.', scaling: 'Reduce the load to keep a flat back on every rep.' },
  { match: /thruster/i, movement: 'Thruster', standard: 'Front squat below parallel, then drive the bar to full lockout overhead.', scaling: 'Lighter barbell or dumbbell thrusters.' },
  { match: /bench press/i, movement: 'Bench Press', standard: 'Bar touches the chest, then full lockout.', scaling: 'Reduce the load or use dumbbells.' },
  { match: /kb swing/i, movement: 'Kettlebell Swing', standard: 'Russian (eye level) or American (overhead) as prescribed, hips fully extended.', scaling: 'Lighter kettlebell or Russian swings.' },
  { match: /wall ball/i, movement: 'Wall Ball', standard: 'Squat below parallel and hit a 10 ft (men) / 9 ft (women) target.', scaling: 'Lighter ball or lower target.' },
  { match: /box step/i, movement: 'Box Step-up', standard: 'Both feet on the box with hips and knees extended, then step down.', scaling: 'Lower box or remove the ruck/vest.' },
  { match: /box jump/i, movement: 'Box Jump', standard: 'Two-foot take-off, full hip extension on top of the box.', scaling: 'Step-ups or a lower box.' },
  { match: /burpee/i, movement: 'Burpee', standard: 'Chest and thighs touch the floor, then jump with a clap overhead.', scaling: 'Step back instead of jumping, or remove the push-up.' },
  { match: /toes-to-bar/i, movement: 'Toes-to-Bar', standard: 'Both feet touch the bar at the same time from a full hang.', scaling: 'Hanging knee raises or V-ups.' },
  { match: /sit-up/i, movement: 'Sit-up', standard: 'Shoulders touch the floor, hands touch the feet or floor in front at the top.', scaling: 'Reduce reps or use a crunch range.' },
  { match: /back extension/i, movement: 'Back Extension', standard: 'Hips on the pad, lower until the torso is below parallel, extend to straight.', scaling: 'Superman holds or good mornings with a PVC pipe.' },
  { match: /rope climb/i, movement: 'Rope Climb', standard: 'Climb to the prescribed height and touch the top.', scaling: 'Rope pulls from lying down, or partial climbs.' },
  { match: /double-under/i, movement: 'Double-under', standard: 'The rope passes under the feet twice per jump.', scaling: '2–3 single-unders per double-under.' },
  { match: /lunge/i, movement: 'Lunge', standard: 'Back knee touches the floor, finish standing tall.', scaling: 'Reverse lunges, shorter distance, or no load.' },
  { match: /row\b/i, movement: 'Row', standard: 'Complete the full prescribed distance or calories on the rower.', scaling: 'Cut the distance by 25–50%.' },
  { match: /run/i, movement: 'Run', standard: 'Complete the full distance.', scaling: 'Cut the distance, run–walk, or row/bike an equivalent effort.' },
];

export function getMovementGuides(wod: HeroWod): MovementGuide[] {
  const seen = new Set<string>();
  const out: MovementGuide[] = [];
  for (const line of wod.movements) {
    const rule = RULES.find((r) => r.match.test(line));
    if (!rule || seen.has(rule.movement)) continue;
    seen.add(rule.movement);
    out.push({ movement: rule.movement, standard: rule.standard, scaling: rule.scaling });
  }
  return out;
}

export function scoreLabel(wod: HeroWod): string {
  if (wod.scoreType === 'time') return 'For time — record your finish time.';
  if (wod.scoreType === 'rounds_reps') return `AMRAP${wod.timeCapMin ? ` in ${wod.timeCapMin} minutes` : ''} — record rounds plus extra reps.`;
  return 'Record total reps completed.';
}

export function heroWodPath(key: string): string {
  return `/wods/${key.replace(/_/g, '-')}`;
}
