/**
 * Exercise Library Data
 * Static definitions for all exercises used across lifting and CrossFit programs
 */
import { PROGRAM_EXERCISES } from './programExercises';
import { BICEPS_EXERCISES } from './bicepsExercises';
import { TRICEPS_EXERCISES } from './tricepsExercises';
import { CHEST_EXERCISES } from './chestExercises';
import { BACK_EXERCISES } from './backExercises';
import { SHOULDER_EXERCISES } from './shoulderExercises';
import { FOREARM_EXERCISES } from './forearmExercises';
import { LEG_EXERCISES } from './legExercises';


export type ExerciseModality = 'lift' | 'crossfit' | 'run' | 'bike' | 'rebuild' | 'hyrox' | 'swim';
export type MovementPattern = 'squat' | 'hinge' | 'push' | 'pull' | 'carry' | 'core' | 'monostructural' | 'olympic' | 'gymnastics' | 'accessory' | 'mobility';

export interface ExerciseLibraryItem {
  key: string;
  name: string;
  modality: ExerciseModality;
  movementPattern: MovementPattern;
  equipment: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  description: string;
  coachingCues: string[];
  commonMistakes: string[];
  scalingOptions?: string[];
  substitutions: string[];
  videoUrl?: string;
}

export const EXERCISE_LIBRARY: ExerciseLibraryItem[] = [
  // ============ COMPOUND LIFTS ============
  {
    key: 'back_squat',
    name: 'Back Squat',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['barbell', 'squat rack'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'lower back'],
    description: 'The back squat is a foundational lower body exercise where a barbell rests on your upper back while you squat down and stand back up. It builds overall leg strength and power.',
    coachingCues: [
      'Keep chest up and core braced throughout',
      'Push knees out in line with toes',
      'Descend until thighs are at least parallel to floor',
      'Drive through full foot, not just heels',
      'Maintain neutral spine position'
    ],
    commonMistakes: [
      'Letting knees cave inward',
      'Rounding lower back at bottom',
      'Rising onto toes or heels lifting',
      'Not hitting adequate depth',
      'Leaning too far forward'
    ],
    substitutions: ['Goblet Squat', 'Leg Press', 'Front Squat']
  },
  {
    key: 'bench_press',
    name: 'Bench Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell', 'bench'],
    primaryMuscles: ['pectorals', 'anterior deltoids'],
    secondaryMuscles: ['triceps', 'serratus anterior'],
    description: 'The bench press is the primary horizontal pressing movement. Lying on a bench, you lower a barbell to your chest and press it back up. Essential for upper body pushing strength.',
    coachingCues: [
      'Retract shoulder blades and arch upper back slightly',
      'Keep feet planted firmly on floor',
      'Lower bar to mid-chest with control',
      'Press bar in a slight arc back toward face',
      'Keep wrists stacked over elbows'
    ],
    commonMistakes: [
      'Bouncing bar off chest',
      'Flaring elbows too wide (90 degrees)',
      'Lifting hips off bench',
      'Uneven bar path or grip',
      'Not using leg drive'
    ],
    substitutions: ['Dumbbell Bench Press', 'Push-ups', 'Machine Chest Press']
  },
  {
    key: 'deadlift',
    name: 'Deadlift',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['barbell'],
    primaryMuscles: ['hamstrings', 'glutes', 'erector spinae'],
    secondaryMuscles: ['quadriceps', 'lats', 'traps', 'forearms'],
    description: 'The deadlift is a full-body pulling movement where you lift a barbell from the floor to hip height. It builds posterior chain strength and overall power.',
    coachingCues: [
      'Set up with bar over mid-foot',
      'Hinge at hips, keeping back flat',
      'Engage lats by "bending the bar"',
      'Drive through floor while keeping bar close to body',
      'Squeeze glutes at lockout'
    ],
    commonMistakes: [
      'Rounding lower back',
      'Starting with bar too far from body',
      'Jerking the weight off floor',
      'Hyperextending at lockout',
      'Looking up excessively'
    ],
    substitutions: ['Trap Bar Deadlift', 'Romanian Deadlift', 'Sumo Deadlift']
  },
  {
    key: 'overhead_press',
    name: 'Overhead Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell'],
    primaryMuscles: ['anterior deltoids', 'lateral deltoids'],
    secondaryMuscles: ['triceps', 'upper pectorals', 'core'],
    description: 'The overhead press is a vertical pressing movement where you press a barbell from shoulder height to full lockout overhead. Builds shoulder strength and stability.',
    coachingCues: [
      'Start with bar at front of shoulders',
      'Brace core and squeeze glutes',
      'Press bar straight up, moving head back slightly',
      'Lock out directly over mid-foot',
      'Bring head through once bar passes'
    ],
    commonMistakes: [
      'Excessive lower back arching',
      'Pressing bar forward instead of straight up',
      'Not fully locking out overhead',
      'Flaring elbows too wide',
      'Using leg drive (unless push press)'
    ],
    substitutions: ['Dumbbell Shoulder Press', 'Arnold Press', 'Landmine Press']
  },
  {
    key: 'barbell_row',
    name: 'Barbell Row',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['barbell'],
    primaryMuscles: ['lats', 'rhomboids', 'rear deltoids'],
    secondaryMuscles: ['biceps', 'lower back', 'traps'],
    description: 'The barbell row is a horizontal pulling movement where you hinge forward and row a barbell to your torso. Builds back thickness and pulling strength.',
    coachingCues: [
      'Hinge at hips to about 45-degree torso angle',
      'Keep core braced and back flat',
      'Pull bar to lower chest/upper abdomen',
      'Squeeze shoulder blades together at top',
      'Control the lowering phase'
    ],
    commonMistakes: [
      'Using excessive momentum/body english',
      'Rounding lower back',
      'Standing too upright',
      'Not pulling to full range of motion',
      'Shrugging shoulders up'
    ],
    substitutions: ['Dumbbell Row', 'Cable Row', 'T-Bar Row']
  },
  {
    key: 'romanian_deadlift',
    name: 'Romanian Deadlift',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['barbell', 'dumbbells'],
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['erector spinae', 'lats'],
    description: 'The Romanian deadlift emphasizes the eccentric stretch of the hamstrings. Unlike conventional deadlifts, the bar starts from standing and you hinge down with minimal knee bend.',
    coachingCues: [
      'Start standing with bar at hip height',
      'Push hips back while keeping slight knee bend',
      'Lower bar along thighs until hamstring stretch',
      'Keep bar close to legs throughout',
      'Drive hips forward to return to start'
    ],
    commonMistakes: [
      'Bending knees too much (turning it into a squat)',
      'Rounding lower back',
      'Not hinging at hips properly',
      'Going too deep beyond flexibility',
      'Letting bar drift away from body'
    ],
    substitutions: ['Dumbbell RDL', 'Single-Leg RDL', 'Good Mornings']
  },
  {
    key: 'pull_ups',
    name: 'Pull-ups / Lat Pulldown',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['pull-up bar', 'cable machine'],
    primaryMuscles: ['lats', 'biceps'],
    secondaryMuscles: ['rhomboids', 'rear deltoids', 'forearms'],
    description: 'Pull-ups are a vertical pulling movement where you hang from a bar and pull your chest up to it. The lat pulldown is the machine alternative that mimics the same movement pattern.',
    coachingCues: [
      'Start from dead hang with shoulders engaged',
      'Initiate by depressing shoulder blades',
      'Pull elbows down and back toward hips',
      'Get chin over bar or pull bar to upper chest',
      'Control the lowering phase'
    ],
    commonMistakes: [
      'Kipping or swinging excessively',
      'Not using full range of motion',
      'Shrugging shoulders to ears',
      'Pulling with arms only, not engaging back',
      'Craning neck forward'
    ],
    substitutions: ['Assisted Pull-ups', 'Lat Pulldown', 'Inverted Rows']
  },
  {
    key: 'incline_press',
    name: 'Incline Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['dumbbells', 'barbell', 'incline bench'],
    primaryMuscles: ['upper pectorals', 'anterior deltoids'],
    secondaryMuscles: ['triceps'],
    description: 'The incline press targets the upper chest with a 30-45 degree bench angle. Can be performed with dumbbells or barbell for chest development.',
    coachingCues: [
      'Set bench to 30-45 degree incline',
      'Keep shoulder blades retracted',
      'Lower weight to upper chest',
      'Press up and slightly back',
      'Keep core engaged throughout'
    ],
    commonMistakes: [
      'Bench angle too steep (becomes shoulder press)',
      'Flaring elbows excessively',
      'Bouncing weight off chest',
      'Arching lower back excessively'
    ],
    substitutions: ['Push-ups with feet elevated', 'Low-to-High Cable Fly', 'Landmine Press']
  },
  {
    key: 'hip_thrust',
    name: 'Hip Thrust',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['barbell', 'bench'],
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'The hip thrust is a glute-focused exercise where you drive your hips up against resistance while your upper back rests on a bench. Excellent for glute strength and hypertrophy.',
    coachingCues: [
      'Position upper back on bench edge',
      'Place bar across hip crease with padding',
      'Drive through heels to extend hips',
      'Squeeze glutes hard at top',
      'Keep chin tucked and ribs down'
    ],
    commonMistakes: [
      'Hyperextending lower back at top',
      'Rising onto toes',
      'Not achieving full hip extension',
      'Letting knees cave in',
      'Looking up at ceiling'
    ],
    substitutions: ['Glute Bridge', 'Cable Pull-Through', 'Single-Leg Hip Thrust']
  },
  {
    key: 'walking_lunge',
    name: 'Walking Lunge',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['bodyweight', 'dumbbells', 'barbell'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'hip flexors'],
    description: 'Walking lunges are a unilateral leg exercise where you step forward into a lunge and continue walking. Builds single-leg strength and balance.',
    coachingCues: [
      'Take controlled steps forward',
      'Lower back knee toward floor',
      'Keep front knee tracking over toes',
      'Drive through front heel to step forward',
      'Maintain upright torso'
    ],
    commonMistakes: [
      'Taking steps too short or too long',
      'Front knee caving inward',
      'Leaning torso forward excessively',
      'Not lowering back knee enough',
      'Rushing through reps'
    ],
    substitutions: ['Reverse Lunge', 'Split Squat', 'Step-ups']
  },
  {
    key: 'split_squat',
    name: 'Split Squat',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['bodyweight', 'dumbbells'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'The split squat is a stationary lunge position where you lower and raise your body. Builds single-leg strength and addresses imbalances.',
    coachingCues: [
      'Set up in staggered stance',
      'Lower straight down, not forward',
      'Keep front shin relatively vertical',
      'Drive through front heel to stand',
      'Maintain upright torso'
    ],
    commonMistakes: [
      'Leaning forward excessively',
      'Front knee traveling too far forward',
      'Not lowering deep enough',
      'Losing balance side to side'
    ],
    substitutions: ['Bulgarian Split Squat', 'Lunge', 'Step-ups']
  },
  {
    key: 'leg_curl',
    name: 'Leg Curl',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['leg curl machine', 'resistance band'],
    primaryMuscles: ['hamstrings'],
    secondaryMuscles: ['calves'],
    description: 'The leg curl isolates the hamstrings by curling your heels toward your glutes against resistance. Important for hamstring development and knee health.',
    coachingCues: [
      'Position pad just above ankles',
      'Keep hips pressed into pad',
      'Curl heels toward glutes',
      'Squeeze hamstrings at top',
      'Control the lowering phase'
    ],
    commonMistakes: [
      'Using momentum to swing weight',
      'Lifting hips off pad',
      'Not achieving full contraction',
      'Rushing through reps'
    ],
    substitutions: ['Nordic Curl', 'Swiss Ball Leg Curl', 'Band Leg Curl']
  },
  {
    key: 'calf_raise',
    name: 'Calf Raise',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['calf raise machine', 'step', 'dumbbells'],
    primaryMuscles: ['gastrocnemius', 'soleus'],
    secondaryMuscles: [],
    description: 'Calf raises target the calf muscles by rising onto your toes against resistance. Can be done standing or seated for different emphasis.',
    coachingCues: [
      'Start with heels below platform level',
      'Rise onto balls of feet fully',
      'Pause and squeeze at top',
      'Lower with control to full stretch',
      'Keep knees slightly bent for standing version'
    ],
    commonMistakes: [
      'Bouncing at bottom',
      'Not using full range of motion',
      'Going too fast',
      'Bending knees excessively'
    ],
    substitutions: ['Seated Calf Raise', 'Single-Leg Calf Raise', 'Donkey Calf Raise']
  },
  {
    key: 'lateral_raise',
    name: 'Lateral Raise',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['dumbbells', 'cables'],
    primaryMuscles: ['lateral deltoids'],
    secondaryMuscles: ['anterior deltoids', 'traps'],
    description: 'Lateral raises isolate the side deltoids by raising dumbbells out to the sides. Builds shoulder width and definition.',
    coachingCues: [
      'Start with arms at sides, slight bend in elbows',
      'Raise arms out to sides until parallel to floor',
      'Lead with elbows, not hands',
      'Control the lowering phase',
      'Avoid shrugging shoulders'
    ],
    commonMistakes: [
      'Using momentum/swinging',
      'Raising too high (above shoulder height)',
      'Shrugging shoulders up',
      'Straightening elbows completely',
      'Going too heavy'
    ],
    substitutions: ['Cable Lateral Raise', 'Machine Lateral Raise', 'Leaning Lateral Raise']
  },
  {
    key: 'face_pull',
    name: 'Face Pull',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['cable machine', 'resistance band'],
    primaryMuscles: ['rear deltoids', 'rhomboids'],
    secondaryMuscles: ['rotator cuff', 'traps'],
    description: 'Face pulls target the rear deltoids and upper back by pulling a cable or band toward your face. Essential for shoulder health and posture.',
    coachingCues: [
      'Set cable at face height',
      'Pull toward face, separating hands',
      'Rotate hands so thumbs point back',
      'Squeeze shoulder blades together',
      'Control the return'
    ],
    commonMistakes: [
      'Using too much weight',
      'Not pulling hands apart',
      'Shrugging shoulders',
      'Leaning back excessively',
      'Rushing through reps'
    ],
    substitutions: ['Band Pull-Aparts', 'Rear Delt Fly', 'Prone Y Raises', 'Dumbbell Incline Y-Raise']
  },
  {
    key: 'dumbbell_incline_y_raise',
    name: 'Dumbbell Incline Y-Raise',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['dumbbells', 'incline bench'],
    primaryMuscles: ['rear deltoids', 'lower traps'],
    secondaryMuscles: ['rhomboids', 'rotator cuff'],
    description: 'The incline Y-raise targets the rear deltoids and lower traps by raising dumbbells in a Y pattern while lying face down on an incline bench. Excellent for shoulder health and posture.',
    coachingCues: [
      'Set bench to 30-45 degree incline',
      'Lie face down with arms hanging',
      'Raise arms in a Y shape, thumbs up',
      'Lead with pinkies, squeeze at top',
      'Control the descent, avoid momentum'
    ],
    commonMistakes: [
      'Using too much weight',
      'Shrugging shoulders toward ears',
      'Lifting head and breaking neck neutral',
      'Not getting full range of motion',
      'Rushing through reps'
    ],
    substitutions: ['Prone Y-Raise', 'Face Pull', 'Cable Y-Raise']
  },
  {
    key: 'dips',
    name: 'Dips or Push-ups',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['dip bars', 'bodyweight'],
    primaryMuscles: ['triceps', 'pectorals'],
    secondaryMuscles: ['anterior deltoids'],
    description: 'Dips are a bodyweight pushing exercise using parallel bars. Targets triceps and chest depending on torso angle. Push-ups are the floor alternative.',
    coachingCues: [
      'Support body with arms locked out',
      'Lower until upper arms are parallel to floor',
      'Keep elbows relatively close to body',
      'Lean forward for more chest, upright for triceps',
      'Press to full lockout'
    ],
    commonMistakes: [
      'Going too deep (shoulder stress)',
      'Flaring elbows excessively',
      'Shrugging shoulders to ears',
      'Swinging body',
      'Not achieving full lockout'
    ],
    substitutions: ['Bench Dips', 'Push-ups', 'Close-Grip Bench Press']
  },
  {
    key: 'core_circuit',
    name: 'Core Circuit',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['rectus abdominis', 'obliques', 'transverse abdominis'],
    secondaryMuscles: ['hip flexors', 'erector spinae'],
    description: 'A combination of core exercises targeting all aspects of core stability. Typically includes planks, dead bugs, and anti-rotation work.',
    coachingCues: [
      'Maintain neutral spine throughout',
      'Breathe steadily, don\'t hold breath',
      'Focus on quality over speed',
      'Engage core before each movement',
      'Keep lower back pressed to floor for supine exercises'
    ],
    commonMistakes: [
      'Holding breath',
      'Arching lower back',
      'Using momentum',
      'Rushing through movements',
      'Neck strain from pulling head'
    ],
    substitutions: ['Plank', 'Dead Bug', 'Pallof Press', 'Side Plank']
  },
  {
    key: 'core_tabata',
    name: 'Core Tabata',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['rectus abdominis', 'obliques', 'transverse abdominis'],
    secondaryMuscles: ['hip flexors', 'erector spinae', 'quadriceps'],
    description: 'A high-intensity 5-minute core workout using the Tabata protocol (20 seconds work / 10 seconds rest for 10 rounds). Cycles through 5 exercises performed twice: Mountain Climbers, Bicycle Crunches, Plank Jacks, Dead Bugs, and Flutter Kicks.',
    coachingCues: [
      'Go all-out during 20-second work intervals',
      'Use rest periods to breathe and reset',
      'Maintain core engagement throughout',
      'Keep lower back pressed to floor during supine exercises',
      'Focus on quality form even at high intensity'
    ],
    commonMistakes: [
      'Pacing yourself instead of max effort',
      'Holding breath during work intervals',
      'Letting hips sag during plank-based moves',
      'Using momentum instead of controlled movement',
      'Taking too long to transition between exercises'
    ],
    scalingOptions: [
      'Reduce intensity to 70-80% effort',
      'Take an extra 10 seconds rest between rounds',
      'Substitute easier movements (e.g., regular plank for plank jacks)',
      'Do 8 rounds instead of 10'
    ],
    substitutions: ['Core Circuit', 'Plank Hold', 'Dead Bug Circuit']
  },
  {
    key: 'front_squat',
    name: 'Front Squat',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['barbell', 'squat rack'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['core', 'upper back'],
    description: 'The front squat places the barbell on the front of the shoulders, requiring a more upright torso. Emphasizes quadriceps and core stability.',
    coachingCues: [
      'Rack bar on front delts, not in hands',
      'Keep elbows high throughout',
      'Maintain upright torso',
      'Descend with control to full depth',
      'Drive up keeping chest high'
    ],
    commonMistakes: [
      'Letting elbows drop',
      'Leaning forward excessively',
      'Wrist flexibility limiting depth',
      'Losing upper back position',
      'Not bracing core properly'
    ],
    substitutions: ['Goblet Squat', 'Safety Bar Squat', 'Leg Press']
  },
  // ============ CROSSFIT MOVEMENTS ============
  {
    key: 'power_clean',
    name: 'Power Clean',
    modality: 'crossfit',
    movementPattern: 'olympic',
    equipment: ['barbell'],
    primaryMuscles: ['hamstrings', 'glutes', 'traps', 'quadriceps'],
    secondaryMuscles: ['forearms', 'core', 'shoulders'],
    description: 'The power clean is an explosive Olympic lift where you pull a barbell from the floor to the front rack position without squatting below parallel. Builds power and athleticism.',
    coachingCues: [
      'Start with bar over mid-foot, shoulders over bar',
      'First pull: drive legs, keep back angle constant',
      'Second pull: explosively extend hips, shrug, pull under',
      'Catch bar on front delts with high elbows',
      'Land in partial squat, stand to complete'
    ],
    commonMistakes: [
      'Pulling with arms too early',
      'Not extending hips fully',
      'Swinging bar away from body',
      'Catching with low elbows',
      'Not pulling yourself under the bar'
    ],
    scalingOptions: ['Hang Power Clean', 'DB Power Clean', 'Muscle Clean'],
    substitutions: ['Dumbbell Clean', 'Kettlebell Clean', 'High Pull']
  },
  {
    key: 'wall_balls',
    name: 'Wall Balls',
    modality: 'crossfit',
    movementPattern: 'squat',
    equipment: ['medicine ball', 'wall target'],
    primaryMuscles: ['quadriceps', 'glutes', 'shoulders'],
    secondaryMuscles: ['core', 'triceps'],
    description: 'Wall balls combine a front squat with a throw to a target. You squat down with a medicine ball, then explosively stand and throw the ball to a target on the wall.',
    coachingCues: [
      'Hold ball at chest height',
      'Squat to full depth',
      'Use hip drive to throw ball',
      'Aim for consistent target height',
      'Catch ball and flow into next rep'
    ],
    commonMistakes: [
      'Not squatting deep enough',
      'Throwing with arms only',
      'Standing too far from wall',
      'Breaking at hips early',
      'Not maintaining rhythm'
    ],
    scalingOptions: ['Lighter ball', 'Lower target', 'Goblet Squat + Press'],
    substitutions: ['Thrusters', 'Goblet Squats']
  },
  {
    key: 'thrusters',
    name: 'Thrusters',
    modality: 'crossfit',
    movementPattern: 'squat',
    equipment: ['barbell', 'dumbbells'],
    primaryMuscles: ['quadriceps', 'glutes', 'shoulders'],
    secondaryMuscles: ['core', 'triceps'],
    description: 'The thruster combines a front squat with an overhead press in one fluid movement. Highly demanding for conditioning and full-body strength.',
    coachingCues: [
      'Start in front rack position',
      'Squat to full depth',
      'Drive up explosively',
      'Use momentum to press overhead',
      'Lock out arms before lowering'
    ],
    commonMistakes: [
      'Pausing between squat and press',
      'Not using leg drive',
      'Pressing before standing fully',
      'Losing core position',
      'Elbows dropping in squat'
    ],
    scalingOptions: ['Lighter weight', 'DB Thrusters', 'Front Squat + Push Press'],
    substitutions: ['Wall Balls', 'Front Squat + Push Press']
  },
  {
    key: 'toes_to_bar',
    name: 'Toes-to-Bar',
    modality: 'crossfit',
    movementPattern: 'gymnastics',
    equipment: ['pull-up bar'],
    primaryMuscles: ['hip flexors', 'rectus abdominis', 'lats'],
    secondaryMuscles: ['obliques', 'forearms'],
    description: 'Toes-to-bar is a gymnastics movement where you hang from a bar and bring your toes up to touch the bar. Can be done strict or kipping.',
    coachingCues: [
      'Start in active hang',
      'Initiate with kip swing (hollow to arch)',
      'Pull with lats while driving legs up',
      'Touch toes to bar between hands',
      'Control back to hang position'
    ],
    commonMistakes: [
      'Bending arms too early',
      'Not using lat engagement',
      'Swinging out of control',
      'Breaking at knees too much',
      'Not achieving full touch'
    ],
    scalingOptions: ['Hanging Knee Raises', 'Kipping Knee Raises', 'V-ups'],
    substitutions: ['Hanging Knee Raises', 'V-ups', 'GHD Sit-ups']
  },
  {
    key: 'box_jumps',
    name: 'Box Jumps',
    modality: 'crossfit',
    movementPattern: 'squat',
    equipment: ['plyo box'],
    primaryMuscles: ['quadriceps', 'glutes', 'calves'],
    secondaryMuscles: ['hip flexors', 'core'],
    description: 'Box jumps are a plyometric exercise where you jump from the floor onto an elevated box. Builds explosive power and conditioning.',
    coachingCues: [
      'Stand facing box at comfortable distance',
      'Swing arms and load hips',
      'Jump explosively, driving knees up',
      'Land softly with full foot on box',
      'Stand fully, then step or jump down'
    ],
    commonMistakes: [
      'Landing too close to edge',
      'Not opening hips at top',
      'Landing with rounded back',
      'Rebounding too aggressively',
      'Box too high for ability'
    ],
    scalingOptions: ['Box Step-ups', 'Lower box height', 'Jump to plate stack'],
    substitutions: ['Box Step-ups', 'Broad Jumps', 'Squat Jumps']
  },
  {
    key: 'burpees',
    name: 'Burpees',
    modality: 'crossfit',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['full body'],
    secondaryMuscles: ['chest', 'shoulders', 'quadriceps'],
    description: 'The burpee is a full-body conditioning movement combining a squat thrust, push-up, and jump. Extremely demanding for metabolic conditioning.',
    coachingCues: [
      'Drop to floor with control',
      'Chest and thighs touch ground',
      'Push up and jump feet to hands',
      'Stand and jump with hands overhead',
      'Find a sustainable rhythm'
    ],
    commonMistakes: [
      'Worming up instead of proper push-up',
      'Not opening hips fully at top',
      'Holding breath',
      'Going out too fast',
      'Losing core position'
    ],
    scalingOptions: ['Step-back Burpees', 'No push-up Burpees', 'Elevated surface Burpees'],
    substitutions: ['Squat Thrusts', 'Up-Downs']
  },
  {
    key: 'kettlebell_swing',
    name: 'Kettlebell Swing',
    modality: 'crossfit',
    movementPattern: 'hinge',
    equipment: ['kettlebell'],
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['core', 'shoulders', 'lats'],
    description: 'The kettlebell swing is a hip hinge movement where you swing a kettlebell between your legs and up to chest or overhead height using hip power.',
    coachingCues: [
      'Hike kettlebell back between legs',
      'Snap hips forward explosively',
      'Let arms float up, don\'t pull',
      'Keep arms connected to body',
      'Control the backswing'
    ],
    commonMistakes: [
      'Squatting instead of hinging',
      'Using arms to lift weight',
      'Hyperextending at top',
      'Letting bell pull you forward',
      'Rounding lower back'
    ],
    scalingOptions: ['Lighter kettlebell', 'Russian swing (eye level)', 'DB Swing'],
    substitutions: ['Dumbbell Swing', 'Hip Thrust', 'Romanian Deadlift']
  },
  {
    key: 'rowing',
    name: 'Row / Bike / Run',
    modality: 'crossfit',
    movementPattern: 'monostructural',
    equipment: ['rower', 'assault bike', 'track'],
    primaryMuscles: ['full body'],
    secondaryMuscles: ['cardiovascular system'],
    description: 'Monostructural cardio movements used in CrossFit for conditioning. Rowing, biking, and running are the primary options for building engine.',
    coachingCues: [
      'Rowing: Drive with legs first, then pull with arms',
      'Biking: Push and pull with both arms and legs',
      'Running: Quick turnover, relaxed upper body',
      'Pace appropriately for workout duration',
      'Focus on breathing rhythm'
    ],
    commonMistakes: [
      'Rowing: Pulling before legs finish',
      'Biking: Only using legs',
      'Running: Overstriding',
      'Going out too hard',
      'Poor breathing patterns'
    ],
    substitutions: ['Jump Rope', 'Ski Erg', 'Shuttle Runs']
  },
  {
    key: 'push_press',
    name: 'Push Press',
    modality: 'crossfit',
    movementPattern: 'push',
    equipment: ['barbell', 'dumbbells'],
    primaryMuscles: ['shoulders', 'triceps'],
    secondaryMuscles: ['quadriceps', 'core'],
    description: 'The push press uses a dip-drive from the legs to help press weight overhead. Allows you to move more weight than a strict press.',
    coachingCues: [
      'Start in front rack position',
      'Dip straight down with knees',
      'Drive up explosively through legs',
      'Use momentum to press overhead',
      'Lock out arms fully'
    ],
    commonMistakes: [
      'Dipping forward instead of straight down',
      'Not using enough leg drive',
      'Pressing before dip is complete',
      'Excessive back lean',
      'Bar drifting forward'
    ],
    scalingOptions: ['Lighter weight', 'DB Push Press', 'Strict Press'],
    substitutions: ['Strict Press', 'Jerk', 'DB Shoulder Press']
  },
  {
    key: 'handstand_pushups',
    name: 'Handstand Push-ups',
    modality: 'crossfit',
    movementPattern: 'gymnastics',
    equipment: ['wall'],
    primaryMuscles: ['shoulders', 'triceps'],
    secondaryMuscles: ['upper chest', 'core', 'traps'],
    description: 'Handstand push-ups are an inverted pressing movement where you press your body up while in a handstand against a wall. Can be strict or kipping.',
    coachingCues: [
      'Kick up to wall with hands shoulder-width',
      'Lower head to ground/mat with control',
      'Press up to full lockout',
      'Keep core tight throughout',
      'For kipping: use hip drive to assist'
    ],
    commonMistakes: [
      'Hands too wide or narrow',
      'Elbows flaring excessively',
      'Losing core position',
      'Not achieving full depth',
      'Kipping without control'
    ],
    scalingOptions: ['Pike Push-ups', 'Box Pike HSPU', 'DB Shoulder Press'],
    substitutions: ['Pike Push-ups', 'Dumbbell Shoulder Press', 'Strict Press']
  },
  {
    key: 'muscle_up',
    name: 'Muscle-up',
    modality: 'crossfit',
    movementPattern: 'gymnastics',
    equipment: ['rings', 'pull-up bar'],
    primaryMuscles: ['lats', 'chest', 'triceps'],
    secondaryMuscles: ['biceps', 'core', 'shoulders'],
    description: 'The muscle-up is an advanced gymnastics movement combining a pull-up with a dip transition. Requires significant upper body strength and skill.',
    coachingCues: [
      'Generate kip swing',
      'Pull high and lean back',
      'Transition hands over rings/bar quickly',
      'Press out of the bottom of dip',
      'Control descent for next rep'
    ],
    commonMistakes: [
      'Not pulling high enough',
      'Slow transition',
      'Chicken wing (one arm at a time)',
      'Not turning hands over',
      'Insufficient kip'
    ],
    scalingOptions: ['Jumping Muscle-ups', 'Banded Muscle-ups', 'Pull-ups + Dips'],
    substitutions: ['Pull-ups + Ring Dips', 'Chest-to-Bar Pull-ups']
  },
  // ============ WARM-UP / MOBILITY ============
  {
    key: 'general_warmup',
    name: 'General Warm-up',
    modality: 'lift',
    movementPattern: 'monostructural',
    equipment: ['cardio equipment'],
    primaryMuscles: ['cardiovascular system'],
    secondaryMuscles: [],
    description: 'Light cardio to elevate heart rate and increase blood flow before training. Can be done on bike, rower, or with a brisk walk.',
    coachingCues: [
      'Keep intensity low (zone 1-2)',
      'Focus on nasal breathing',
      'Gradually increase pace',
      'Should feel warm but not fatigued',
      'About 5 minutes duration'
    ],
    commonMistakes: [
      'Going too hard',
      'Skipping entirely',
      'Too short duration',
      'Not progressive'
    ],
    substitutions: ['Jump Rope', 'Jumping Jacks', 'Brisk Walk']
  },
  {
    key: 'dynamic_stretching',
    name: 'Dynamic Stretching',
    modality: 'lift',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['full body'],
    secondaryMuscles: [],
    description: 'Active stretches performed through movement to prepare joints and muscles for training. Includes leg swings, arm circles, and mobility drills.',
    coachingCues: [
      'Move through full range of motion',
      'Controlled speed, not ballistic',
      'Progress from general to specific',
      'Target areas you\'ll train',
      'About 5 minutes duration'
    ],
    commonMistakes: [
      'Going too fast/bouncing',
      'Skipping key areas',
      'Not enough range of motion',
      'Static stretching before training'
    ],
    substitutions: ['Yoga Flow', 'Movement Prep', 'Active Stretches']
  },
  {
    key: 'static_stretching',
    name: 'Static Stretching',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['full body'],
    secondaryMuscles: [],
    description: 'Held stretches after training to improve flexibility and aid recovery. Hold each stretch for 30-60 seconds targeting worked muscles.',
    coachingCues: [
      'Hold each stretch 30-60 seconds',
      'Breathe deeply and relax into stretch',
      'No bouncing',
      'Mild discomfort, not pain',
      'Target muscles trained that day'
    ],
    commonMistakes: [
      'Bouncing',
      'Holding breath',
      'Stretching too intensely',
      'Skipping cool-down',
      'Not holding long enough'
    ],
    substitutions: ['Foam Rolling', 'Yoga', 'Mobility Work']
  },

  // ============ HEAVY PARTIALS + DROPSETS (Peak D Variants) ============
  {
    key: 'pin_squat_dropset',
    name: 'Pin Squat + Back Squat Dropset',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['barbell', 'squat rack', 'safety pins'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'lower back'],
    description: 'Heavy partial squat from pins (parallel or slightly above) followed by dropping weight 20% and performing full ROM squats. Builds power through sticking point.',
    coachingCues: [
      'Set pins at or just above parallel',
      'Start each rep from dead stop on pins',
      'Explode through the partial range',
      'Drop 20% weight immediately for full ROM set',
      'Full depth on dropset reps'
    ],
    commonMistakes: [
      'Setting pins too high (less transfer)',
      'Bouncing off pins instead of dead stop',
      'Not dropping enough weight for full ROM',
      'Rushing the transition'
    ],
    substitutions: ['Box Squat', 'Pause Squat', 'Back Squat']
  },
  {
    key: 'rack_pull_dropset',
    name: 'Rack Pull + Deadlift Dropset',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['barbell', 'squat rack', 'safety pins'],
    primaryMuscles: ['erector spinae', 'glutes', 'traps'],
    secondaryMuscles: ['hamstrings', 'lats', 'forearms'],
    description: 'Heavy partial deadlift from knee height followed by dropping weight 20% and performing full ROM deadlifts. Overloads lockout strength.',
    coachingCues: [
      'Set pins at or just below knee height',
      'Dead stop each rep - no bounce',
      'Drive hips through aggressively',
      'Drop 20% weight for full ROM reps',
      'Reset fully between dropset reps'
    ],
    commonMistakes: [
      'Hitching or ramping the bar',
      'Not resetting to dead stop',
      'Hyperextending at lockout',
      'Dropping too little weight for full ROM'
    ],
    substitutions: ['Block Pulls', 'Deficit Deadlift', 'Trap Bar Deadlift']
  },
  {
    key: 'pin_press_dropset',
    name: 'Pin Press + Bench Dropset',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell', 'bench', 'squat rack', 'safety pins'],
    primaryMuscles: ['pectorals', 'anterior deltoids', 'triceps'],
    secondaryMuscles: ['serratus anterior'],
    description: 'Heavy partial bench from pins (mid-range) followed by dropping weight 20% and performing full ROM bench press. Builds lockout power.',
    coachingCues: [
      'Set pins 3-4 inches off chest',
      'Dead stop each rep on pins',
      'Explode through sticking point',
      'Drop 20% weight for full ROM',
      'Touch chest on dropset reps'
    ],
    commonMistakes: [
      'Setting pins too low (defeats purpose)',
      'Bouncing bar off pins',
      'Losing arch on dropset',
      'Not enough weight reduction'
    ],
    substitutions: ['Board Press', 'Spoto Press', 'Pause Bench']
  },
  {
    key: 'pin_ohp_dropset',
    name: 'Pin Press + OHP Dropset',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell', 'squat rack', 'safety pins'],
    primaryMuscles: ['anterior deltoids', 'triceps'],
    secondaryMuscles: ['upper pectorals', 'core'],
    description: 'Heavy partial overhead press from eye level followed by dropping weight 20% and performing full ROM overhead press. Builds lockout strength.',
    coachingCues: [
      'Set pins at eye/forehead level',
      'Dead stop each rep',
      'Press straight up, head through at top',
      'Drop 20% for full ROM presses',
      'Start from shoulders on dropset'
    ],
    commonMistakes: [
      'Excessive back lean',
      'Not locking out fully',
      'Pressing around the head',
      'Rushing the weight drop'
    ],
    substitutions: ['Push Press', 'Z-Press', 'Seated OHP']
  },
  {
    key: 'partial_pulldown_dropset',
    name: 'Partial Pulldown + Full ROM Dropset',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['cable machine', 'lat pulldown'],
    primaryMuscles: ['lats', 'biceps'],
    secondaryMuscles: ['rhomboids', 'rear deltoids', 'forearms'],
    description: 'Heavy partial pulldowns (top half only) followed by dropping weight 20% and performing full ROM pulldowns. Overloads initial pull.',
    coachingCues: [
      'Partial reps from arms extended to eye level',
      'Focus on scapular depression and lat engagement',
      'Drop 20% for full ROM to chest',
      'Full stretch at top on dropset'
    ],
    commonMistakes: [
      'Using momentum on partials',
      'Not enough range on partials',
      'Leaning back excessively',
      'Cutting ROM short on dropset'
    ],
    substitutions: ['Weighted Pull-ups', 'Neutral-Grip Pulldown', 'Lat Pulldown']
  },
  {
    key: 'partial_row_dropset',
    name: 'Heavy Partial Row + Full ROM Dropset',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['cable machine', 'dumbbells'],
    primaryMuscles: ['lats', 'rhomboids', 'rear deltoids'],
    secondaryMuscles: ['biceps', 'forearms', 'erector spinae'],
    description: 'Heavy partial rows focusing on peak contraction (top squeeze) followed by dropping weight 20% for full ROM rows. Builds back thickness.',
    coachingCues: [
      'Partial reps: squeeze only, 4-6 inch ROM',
      'Hold peak contraction 1 second',
      'Drop 20% for full stretch to full squeeze',
      'Control the eccentric on dropset'
    ],
    commonMistakes: [
      'Using momentum instead of control',
      'Not holding the squeeze',
      'Shrugging instead of rowing',
      'Cutting dropset ROM short'
    ],
    substitutions: ['Meadows Row', 'Chest-Supported Row', 'Seated Cable Row']
  },
  {
    key: 'partial_lateral_dropset',
    name: 'Heavy Partial Lateral + Full ROM Dropset',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['dumbbells', 'cable machine'],
    primaryMuscles: ['lateral deltoids'],
    secondaryMuscles: ['anterior deltoids', 'traps'],
    description: 'Heavy partial lateral raises (top half only) followed by dropping weight 20% for full ROM raises. Overloads lateral delt at peak contraction.',
    coachingCues: [
      'Partials from 45 degrees to shoulder height',
      'Control the weight, no swinging',
      'Drop 20% for full ROM from thighs',
      'Slight pinky-up rotation at top'
    ],
    commonMistakes: [
      'Using too much momentum',
      'Shrugging the weight up',
      'Not enough weight reduction',
      'Cutting ROM on dropset'
    ],
    substitutions: ['Cable Lateral Raise', 'Leaning Lateral Raise', 'Machine Lateral Raise']
  },

  // ============ FOUNDATIONAL REBUILD EXERCISES ============
  {
    key: 'band_row_slow',
    name: 'Band Row (Slow Tempo)',
    modality: 'lift',
    movementPattern: 'pull',
    equipment: ['resistance band'],
    primaryMuscles: ['lats', 'rhomboids'],
    secondaryMuscles: ['biceps', 'rear deltoids'],
    description: 'A controlled rowing movement using resistance bands with emphasis on slow tempo and scapular retraction. Ideal for rebuilding upper back strength safely.',
    coachingCues: [
      'Anchor band at chest height',
      'Pull for 3 seconds, squeeze 1 second, release 2 seconds',
      'Focus on squeezing shoulder blades together',
      'Keep elbows close to body',
      'Maintain upright posture throughout'
    ],
    commonMistakes: [
      'Rushing the movement',
      'Shrugging shoulders up',
      'Using momentum instead of control',
      'Not achieving full scapular retraction'
    ],
    substitutions: ['Cable Row', 'TRX Row', 'Dumbbell Row']
  },
  {
    key: 'incline_pushup',
    name: 'Incline Push-up',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['bodyweight', 'bench', 'wall'],
    primaryMuscles: ['pectorals', 'anterior deltoids'],
    secondaryMuscles: ['triceps', 'core'],
    description: 'Push-ups performed with hands elevated on a wall, bench, or stairs. Reduces load on shoulders and chest while building foundational pushing strength.',
    coachingCues: [
      'Choose height based on ability: wall is easiest, lower is harder',
      'Keep body in straight line from head to heels',
      'Lower chest toward surface with control',
      'Elbows at 45-degree angle, not flared',
      'Stop before fatigue compromises form'
    ],
    commonMistakes: [
      'Sagging hips or piking up',
      'Not going deep enough',
      'Flaring elbows to 90 degrees',
      'Holding breath'
    ],
    substitutions: ['Wall Push-up', 'Knee Push-up', 'Band Press']
  },
  {
    key: 'db_floor_press_neutral',
    name: 'DB Floor Press (Neutral Grip)',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['dumbbells', 'mat'],
    primaryMuscles: ['pectorals', 'triceps'],
    secondaryMuscles: ['anterior deltoids'],
    description: 'Dumbbell pressing from the floor with palms facing each other. The floor limits range of motion, protecting shoulders while building pressing strength.',
    coachingCues: [
      'Lie on floor with knees bent, feet flat',
      'Hold dumbbells with palms facing each other',
      'Lower until triceps touch floor',
      'Press up without bouncing',
      'Keep wrists stacked over elbows'
    ],
    commonMistakes: [
      'Going too heavy',
      'Bouncing arms off floor',
      'Arching lower back',
      'Flaring elbows wide'
    ],
    substitutions: ['Incline Push-up', 'Band Press', 'Machine Chest Press']
  },
  {
    key: 'scapular_pushup',
    name: 'Scapular Push-up',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['bodyweight'],
    primaryMuscles: ['serratus anterior'],
    secondaryMuscles: ['core', 'shoulders'],
    description: 'A push-up variation where arms stay locked and only the shoulder blades move. Builds scapular stability essential for shoulder health.',
    coachingCues: [
      'Start in push-up position, arms fully locked',
      'Let shoulder blades pinch together (retract)',
      'Push through hands to spread shoulder blades (protract)',
      'Keep core tight, no hip movement',
      'Move slowly and controlled'
    ],
    commonMistakes: [
      'Bending elbows',
      'Moving hips up and down',
      'Rushing the movement',
      'Not achieving full range of scapular motion'
    ],
    substitutions: ['Wall Scapular Push-up', 'Scapular Pull-up', 'Band Pull-Apart']
  },
  {
    key: 'wall_slides',
    name: 'Scapular Wall Slides',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['wall'],
    primaryMuscles: ['lower traps', 'serratus anterior'],
    secondaryMuscles: ['rotator cuff', 'rhomboids'],
    description: 'Standing with back and arms against wall, slide arms overhead while maintaining contact. Builds shoulder mobility and scapular control.',
    coachingCues: [
      'Stand with entire back flat against wall',
      'Arms at 90 degrees (goalpost position)',
      'Slide arms up while keeping contact with wall',
      'Go only as high as you can maintain wall contact',
      'Lower with control'
    ],
    commonMistakes: [
      'Arching lower back off wall',
      'Forcing arms higher than mobility allows',
      'Losing contact with wall',
      'Shrugging shoulders'
    ],
    substitutions: ['Floor Angels', 'Band Pull-Apart', 'Face Pull']
  },
  {
    key: 'sit_to_stand',
    name: 'Sit-to-Stand',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['chair', 'box', 'bench'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'Standing up from a seated position with control. A foundational movement pattern that builds squat strength and leg power safely.',
    coachingCues: [
      'Sit on edge of chair/box',
      'Feet shoulder-width, slightly back',
      'Lean forward slightly, then stand',
      'Control the descent, don\'t plop down',
      'No pushing off with hands'
    ],
    commonMistakes: [
      'Using momentum to stand',
      'Falling back onto seat',
      'Knees caving inward',
      'Using hands to push up'
    ],
    substitutions: ['Box Squat', 'Goblet Squat', 'Wall Squat']
  },
  {
    key: 'band_rdl',
    name: 'Band-Assisted RDL',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['resistance band'],
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['erector spinae', 'core'],
    description: 'Romanian deadlift pattern using a band for feedback and assistance. Teaches hip hinge mechanics with minimal spinal load.',
    coachingCues: [
      'Anchor band in front at hip height',
      'Hold band with both hands',
      'Push hips back, keeping slight knee bend',
      'Feel stretch in hamstrings',
      'Drive hips forward to stand'
    ],
    commonMistakes: [
      'Rounding lower back',
      'Bending knees too much',
      'Not hinging at hips',
      'Looking up (breaking neck neutral)'
    ],
    substitutions: ['Bodyweight Good Morning', 'Hip Hinge to Wall', 'Light DB RDL']
  },
  {
    key: 'reverse_lunge_short',
    name: 'Reverse Lunge (Short Stride)',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['bodyweight'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'hip flexors'],
    description: 'Stepping backward into a lunge with a shorter-than-normal stride. Reduces stress on knees and hips while building single-leg strength.',
    coachingCues: [
      'Step back only as far as comfortable',
      'Keep front shin relatively vertical',
      'Lower back knee toward floor',
      'Push through front heel to return',
      'Hold wall for balance if needed'
    ],
    commonMistakes: [
      'Stepping too far back',
      'Front knee traveling too far forward',
      'Losing balance',
      'Rushing the movement'
    ],
    substitutions: ['Split Squat', 'Step-up', 'Assisted Lunge']
  },
  {
    key: 'slow_calf_raise',
    name: 'Slow Calf Raise',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['bodyweight', 'wall'],
    primaryMuscles: ['gastrocnemius', 'soleus'],
    secondaryMuscles: [],
    description: 'Calf raises with slow tempo (2-2-2) emphasizing control and full range of motion. Builds ankle stability and calf strength.',
    coachingCues: [
      'Hold wall for balance',
      '2 seconds up, 2 seconds hold, 2 seconds down',
      'Go to full stretch at bottom',
      'Rise onto balls of feet at top',
      'Keep knees slightly soft'
    ],
    commonMistakes: [
      'Bouncing at bottom',
      'Not using full range',
      'Going too fast',
      'Bending knees too much'
    ],
    substitutions: ['Single-Leg Calf Raise', 'Seated Calf Raise']
  },
  {
    key: 'marching_in_place',
    name: 'Marching in Place',
    modality: 'lift',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip flexors', 'core'],
    secondaryMuscles: ['quadriceps', 'calves'],
    description: 'Controlled marching with high knees. A low-impact conditioning movement that builds hip flexor strength and coordination.',
    coachingCues: [
      'Stand tall with shoulders back',
      'Lift knees to hip height',
      'Pump opposite arm with each step',
      'Land softly on balls of feet',
      'Keep core engaged'
    ],
    commonMistakes: [
      'Slouching forward',
      'Not lifting knees high enough',
      'Stomping loudly',
      'Holding breath'
    ],
    substitutions: ['Walking', 'Step Touch', 'Light Jog']
  },
  {
    key: 'farmer_carry_light',
    name: 'Farmer Carry (Light)',
    modality: 'lift',
    movementPattern: 'carry',
    equipment: ['dumbbells', 'kettlebells'],
    primaryMuscles: ['forearms', 'traps'],
    secondaryMuscles: ['core', 'shoulders', 'glutes'],
    description: 'Walking with light weights at your sides. Builds grip strength, core stability, and postural endurance with minimal joint stress.',
    coachingCues: [
      'Hold weights at sides, arms straight',
      'Stand tall, shoulders back',
      'Walk with normal gait',
      'Focus on posture, not load',
      'Breathe normally throughout'
    ],
    commonMistakes: [
      'Going too heavy',
      'Shrugging shoulders up',
      'Leaning to one side',
      'Holding breath'
    ],
    substitutions: ['Suitcase Carry', 'Goblet Carry', 'Band Carries']
  },
  {
    key: 'step_up_low',
    name: 'Step-Up (Low Height)',
    modality: 'lift',
    movementPattern: 'squat',
    equipment: ['step', 'box', 'stairs'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    description: 'Step-ups using a low platform (4-8 inches). Builds single-leg strength with minimal knee stress and controlled movement.',
    coachingCues: [
      'Use 4-8 inch step or lowest stair',
      'Place entire foot on step',
      'Drive through heel to stand',
      'Control lowering, don\'t drop',
      'No push-off from floor foot'
    ],
    commonMistakes: [
      'Using too high a step',
      'Pushing off with bottom foot',
      'Leaning forward excessively',
      'Rushing the lowering phase'
    ],
    substitutions: ['Sit-to-Stand', 'Split Squat', 'Assisted Step-up']
  },
  {
    key: 'landmine_press_light',
    name: 'Landmine or Low-Angle DB Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell', 'landmine attachment', 'dumbbells'],
    primaryMuscles: ['anterior deltoids', 'pectorals'],
    secondaryMuscles: ['triceps', 'core'],
    description: 'Pressing at a 45-degree angle using a landmine or low-angle dumbbell press. Reduces shoulder stress while building pressing strength.',
    coachingCues: [
      'Stand or half-kneel facing landmine',
      'Hold end of barbell at shoulder',
      'Press at 45-degree angle',
      'Keep core engaged, no arching',
      'Use light weight, focus on control'
    ],
    commonMistakes: [
      'Going too heavy',
      'Arching lower back',
      'Pressing straight up instead of forward',
      'Losing core tension'
    ],
    substitutions: ['Incline Push-up', 'DB Floor Press', 'Band Press']
  },
  {
    key: 'side_plank_knee',
    name: 'Side Plank (Knee Down)',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['obliques', 'quadratus lumborum'],
    secondaryMuscles: ['glutes', 'shoulders'],
    description: 'A modified side plank with the bottom knee on the ground. Builds lateral core stability while reducing shoulder and hip demand.',
    coachingCues: [
      'Lie on side, elbow under shoulder',
      'Bottom knee bent, top leg straight or bent',
      'Lift hips to create straight line from knee to shoulder',
      'Stack hips vertically',
      'Breathe normally, hold 20-30 seconds'
    ],
    commonMistakes: [
      'Letting hips sag',
      'Rolling forward or backward',
      'Holding breath',
      'Tensing neck and shoulders'
    ],
    substitutions: ['Dead Bug', 'Pallof Press', 'Bird Dog']
  },
  {
    key: 'breathing_reset',
    name: 'Breathing Reset',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['diaphragm', 'transverse abdominis'],
    secondaryMuscles: ['pelvic floor', 'intercostals'],
    description: 'Diaphragmatic breathing exercise to activate the parasympathetic nervous system and establish core engagement before training.',
    coachingCues: [
      'Lie on back or sit comfortably',
      'Inhale 4 seconds, feeling ribs expand 360 degrees',
      'Hold 4 seconds at top',
      'Exhale 6 seconds, gently pulling navel in',
      'Repeat 5 breaths'
    ],
    commonMistakes: [
      'Breathing only into chest',
      'Tensing shoulders',
      'Rushing the breath',
      'Forcing excessively'
    ],
    substitutions: ['Crocodile Breathing', 'Box Breathing']
  },
  {
    key: 'thoracic_rotation',
    name: 'Thoracic Rotation',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['bodyweight', 'mat'],
    primaryMuscles: ['erector spinae', 'obliques'],
    secondaryMuscles: ['rhomboids', 'intercostals'],
    description: 'Rotational stretching of the mid-back. Opens thoracic spine and improves rotational mobility essential for upper body movements.',
    coachingCues: [
      'Thread the needle or open book position',
      'Keep hips stacked and stable',
      'Rotate through mid-back only',
      'Pause at end range, breathe',
      'Move slowly and controlled'
    ],
    commonMistakes: [
      'Rotating from lower back',
      'Moving too fast',
      'Not pausing at end range',
      'Holding breath'
    ],
    substitutions: ['Cat-Cow', 'Prone Scorpion', 'Seated Rotation']
  },
  {
    key: 'hip_90_90',
    name: 'Hip 90/90 Stretch',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['mat'],
    primaryMuscles: ['hip rotators', 'glutes'],
    secondaryMuscles: ['hip flexors', 'adductors'],
    description: 'Seated hip stretch with both legs at 90-degree angles. Improves internal and external hip rotation mobility.',
    coachingCues: [
      'Sit with both legs at 90-degree angles',
      'Front shin parallel to chest',
      'Back shin parallel to side',
      'Sit tall, lean gently forward',
      'Switch sides by rotating through center'
    ],
    commonMistakes: [
      'Rounding back excessively',
      'Forcing range that isn\'t there',
      'Not sitting up tall',
      'Holding breath'
    ],
    substitutions: ['Pigeon Stretch', 'Figure Four', 'Seated Hip Rotation']
  },
  {
    key: 'worlds_greatest_stretch',
    name: 'World\'s Greatest Stretch',
    modality: 'lift',
    movementPattern: 'accessory',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip flexors', 'thoracic spine'],
    secondaryMuscles: ['hamstrings', 'adductors', 'shoulders'],
    description: 'A multi-planar dynamic stretch combining a lunge with thoracic rotation. Addresses multiple mobility restrictions in one movement.',
    coachingCues: [
      'Start in lunge position',
      'Place same-side hand on floor',
      'Rotate opposite arm to ceiling',
      'Hold briefly, feel the stretch',
      'Breathe deeply into the stretch'
    ],
    commonMistakes: [
      'Back knee collapsing',
      'Not rotating through mid-back',
      'Holding breath',
      'Rushing through the movement'
    ],
    substitutions: ['Lunge with Twist', 'Spiderman Stretch', 'Hip Flexor Stretch']
  }
];

// Helper to find exercise by key
export function getExerciseByKey(key: string): ExerciseLibraryItem | undefined {
  return EXERCISE_LIBRARY.find(e => e.key === key);
}

// Helper to find exercise by name (fuzzy match)
export function getExerciseByName(name: string): ExerciseLibraryItem | undefined {
  const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  // First try exact key match
  const byKey = EXERCISE_LIBRARY.find(e => e.key === normalizedName);
  if (byKey) return byKey;
  
  // Then try name match
  return EXERCISE_LIBRARY.find(e => {
    const exerciseName = e.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    return exerciseName.includes(normalizedName) || normalizedName.includes(exerciseName);
  });
}

// Get all exercises by modality
export function getExercisesByModality(modality: ExerciseModality): ExerciseLibraryItem[] {
  return EXERCISE_LIBRARY.filter(e => e.modality === modality);
}

// Get all exercises by movement pattern
export function getExercisesByPattern(pattern: MovementPattern): ExerciseLibraryItem[] {
  return EXERCISE_LIBRARY.filter(e => e.movementPattern === pattern);
}

// ============ REBUILD EXERCISES ============
// Foundational movement recovery exercises for post-surgery, chronic pain, and long layoffs

const REBUILD_EXERCISES: ExerciseLibraryItem[] = [
  // === WARMUP / BREATHING ===
  {
    key: 'breathing_reset',
    name: 'Breathing Reset',
    modality: 'rebuild',
    movementPattern: 'core',
    equipment: ['mat'],
    primaryMuscles: ['diaphragm', 'core'],
    secondaryMuscles: ['intercostals'],
    description: 'Diaphragmatic breathing to activate the parasympathetic nervous system and prepare for movement. Foundation of all rebuild training.',
    coachingCues: [
      '4-second inhale through nose',
      '4-second hold at top',
      '6-second exhale through mouth',
      'Feel ribs expand 360 degrees',
      'Relax shoulders away from ears'
    ],
    commonMistakes: [
      'Breathing into chest only',
      'Rushing through breaths',
      'Tensing neck and shoulders',
      'Shallow breathing'
    ],
    substitutions: ['Box Breathing', 'Crocodile Breathing']
  },
  
  // === UPPER BODY REBUILD ===
  {
    key: 'band_row_slow',
    name: 'Band Row (Slow Tempo)',
    modality: 'rebuild',
    movementPattern: 'pull',
    equipment: ['resistance band'],
    primaryMuscles: ['lats', 'rhomboids'],
    secondaryMuscles: ['biceps', 'rear deltoids'],
    description: 'A controlled rowing movement using a resistance band with emphasis on tempo and scapular control. Perfect for rebuilding pulling patterns.',
    coachingCues: [
      '3-second pull phase',
      '1-second squeeze at top',
      '2-second release phase',
      'Focus on scapular retraction',
      'Keep shoulders down and back'
    ],
    commonMistakes: [
      'Pulling too fast',
      'Shrugging shoulders',
      'Using momentum',
      'Not squeezing at contraction'
    ],
    substitutions: ['Cable Row (light)', 'TRX Row']
  },
  {
    key: 'incline_pushup',
    name: 'Incline Push-up',
    modality: 'rebuild',
    movementPattern: 'push',
    equipment: ['wall', 'bench', 'stairs'],
    primaryMuscles: ['pectorals', 'anterior deltoids'],
    secondaryMuscles: ['triceps', 'core'],
    description: 'A push-up variation using an elevated surface to reduce load. Allows controlled pressing while respecting shoulder limitations.',
    coachingCues: [
      'Use wall, bench, or stairs',
      'Lower chest to surface with control',
      'Keep core braced',
      'Stop before fatigue',
      'Lower surface = harder'
    ],
    commonMistakes: [
      'Sagging hips',
      'Flaring elbows too wide',
      'Going too deep too soon',
      'Rushing through reps'
    ],
    substitutions: ['Wall Push-up', 'Band Press', 'Kneeling Push-up']
  },
  {
    key: 'band_face_pull',
    name: 'Band Face Pull',
    modality: 'rebuild',
    movementPattern: 'pull',
    equipment: ['resistance band'],
    primaryMuscles: ['rear deltoids', 'rhomboids'],
    secondaryMuscles: ['rotator cuff', 'traps'],
    description: 'Rear deltoid and upper back exercise using a band. Builds shoulder stability and posture without heavy loading.',
    coachingCues: [
      'Pull band to face level',
      'Thumbs point back at finish',
      'Squeeze shoulder blades together',
      'Keep elbows high',
      'Control the return'
    ],
    commonMistakes: [
      'Using band too heavy',
      'Not separating hands',
      'Shrugging shoulders',
      'Leaning back'
    ],
    substitutions: ['Band Pull-Aparts', 'Prone Y-Raises']
  },
  {
    key: 'db_floor_press_neutral',
    name: 'DB Floor Press (Neutral Grip)',
    modality: 'rebuild',
    movementPattern: 'push',
    equipment: ['dumbbells'],
    primaryMuscles: ['pectorals', 'triceps'],
    secondaryMuscles: ['anterior deltoids'],
    description: 'Chest press performed on the floor with palms facing each other. The floor limits range of motion to protect shoulders.',
    coachingCues: [
      'Lie on floor with knees bent',
      'Palms face each other (neutral grip)',
      'Lower until triceps touch floor',
      'Press straight up',
      'Use light weight only'
    ],
    commonMistakes: [
      'Using too much weight',
      'Bouncing arms off floor',
      'Flaring elbows wide',
      'Arching back excessively'
    ],
    substitutions: ['Incline Push-up', 'Band Press']
  },
  {
    key: 'scapular_pushup',
    name: 'Scapular Push-up',
    modality: 'rebuild',
    movementPattern: 'accessory',
    equipment: ['mat'],
    primaryMuscles: ['serratus anterior'],
    secondaryMuscles: ['rhomboids', 'traps'],
    description: 'An isolation exercise for scapular control. Arms stay locked while shoulder blades protract and retract.',
    coachingCues: [
      'Start in plank with arms locked',
      'Only move shoulder blades',
      'Protract: push floor away',
      'Retract: pinch blades together',
      'Keep arms straight throughout'
    ],
    commonMistakes: [
      'Bending elbows',
      'Moving too fast',
      'Sagging hips',
      'Limited range of motion'
    ],
    substitutions: ['Wall Scapular Push-up', 'Serratus Punches']
  },
  {
    key: 'wall_slides',
    name: 'Scapular Wall Slides',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['wall'],
    primaryMuscles: ['rotator cuff', 'lower traps'],
    secondaryMuscles: ['serratus anterior'],
    description: 'Shoulder mobility exercise performed with back against wall. Improves overhead mobility and scapular control.',
    coachingCues: [
      'Back and arms against wall',
      'Elbows at 90 degrees',
      'Slide arms up and down',
      'Keep contact with wall',
      'Move slowly and controlled'
    ],
    commonMistakes: [
      'Losing wall contact',
      'Arching lower back',
      'Moving too fast',
      'Forcing range of motion'
    ],
    substitutions: ['Floor Angels', 'Band Pull-Aparts']
  },
  
  // === LOWER BODY REBUILD ===
  {
    key: 'sit_to_stand',
    name: 'Sit-to-Stand',
    modality: 'rebuild',
    movementPattern: 'squat',
    equipment: ['chair', 'box'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['core', 'hamstrings'],
    description: 'Controlled squat pattern using a chair or box as a target. Builds confidence in the squat movement without fear of falling.',
    coachingCues: [
      'Use chair or box as target',
      'Control the descent (2 seconds)',
      'Touch seat lightly, don\'t plop',
      'Stand without momentum',
      'Keep chest tall'
    ],
    commonMistakes: [
      'Falling onto seat',
      'Using arms to push up',
      'Leaning too far forward',
      'Knees caving inward'
    ],
    substitutions: ['Goblet Squat', 'Wall Squat']
  },
  {
    key: 'band_assisted_rdl',
    name: 'Band-Assisted RDL',
    modality: 'rebuild',
    movementPattern: 'hinge',
    equipment: ['resistance band'],
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['erector spinae'],
    description: 'A hip hinge pattern using a band anchored in front for feedback and light assistance. Teaches proper hinge mechanics.',
    coachingCues: [
      'Hold band anchored in front',
      'Push hips back, not down',
      'Feel hamstrings stretch',
      'Keep slight knee bend',
      'Spine stays neutral'
    ],
    commonMistakes: [
      'Rounding lower back',
      'Bending knees too much',
      'Not pushing hips back',
      'Going too deep'
    ],
    substitutions: ['Good Mornings (bodyweight)', 'RDL with dowel']
  },
  {
    key: 'reverse_lunge_short',
    name: 'Reverse Lunge (Short Stride)',
    modality: 'rebuild',
    movementPattern: 'squat',
    equipment: ['bodyweight', 'wall'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'A controlled lunge stepping backward with a short stride. Easier to balance than forward lunges and gentler on knees.',
    coachingCues: [
      'Step back only as far as comfortable',
      'Lower back knee toward floor',
      'Keep front shin vertical',
      'Hold wall if needed for balance',
      'Push through front heel to return'
    ],
    commonMistakes: [
      'Stride too long',
      'Front knee over toes',
      'Leaning forward',
      'Rushing the movement'
    ],
    substitutions: ['Split Squat (supported)', 'Step-ups (low)']
  },
  {
    key: 'glute_bridge_rebuild',
    name: 'Glute Bridge',
    modality: 'rebuild',
    movementPattern: 'hinge',
    equipment: ['mat', 'resistance band'],
    primaryMuscles: ['glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'Hip extension exercise lying on back. Activates glutes without loading the spine. Foundation movement for rebuild.',
    coachingCues: [
      'Lie on back, knees bent',
      '2 seconds up, 2 seconds hold',
      '2 seconds down',
      'Squeeze glutes at top',
      'Don\'t hyperextend lower back'
    ],
    commonMistakes: [
      'Pushing through toes',
      'Hyperextending at top',
      'Not squeezing glutes',
      'Rushing through reps'
    ],
    substitutions: ['Single-Leg Glute Bridge', 'Hip Thrust (light)']
  },
  {
    key: 'slow_calf_raise',
    name: 'Slow Calf Raise',
    modality: 'rebuild',
    movementPattern: 'accessory',
    equipment: ['wall', 'step'],
    primaryMuscles: ['gastrocnemius', 'soleus'],
    secondaryMuscles: [],
    description: 'Controlled calf raise with tempo emphasis. Builds ankle stability and calf strength.',
    coachingCues: [
      'Hold wall for balance',
      '2 seconds up, 2 seconds hold',
      '2 seconds down',
      'Full range: stretch at bottom',
      'Squeeze at top'
    ],
    commonMistakes: [
      'Bouncing at bottom',
      'Going too fast',
      'Not using full range',
      'Losing balance'
    ],
    substitutions: ['Seated Calf Raise', 'Single-Leg Calf Raise (supported)']
  },
  
  // === MOBILITY + CONDITIONING ===
  {
    key: 'marching_in_place',
    name: 'Marching in Place',
    modality: 'rebuild',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip flexors', 'core'],
    secondaryMuscles: ['quadriceps'],
    description: 'Controlled high-knee marching for light conditioning and hip flexor engagement. Focus on posture.',
    coachingCues: [
      'Lift knees to hip height',
      'Keep core engaged',
      'Maintain tall posture',
      'Swing arms naturally',
      'Stay controlled, not fast'
    ],
    commonMistakes: [
      'Leaning back',
      'Going too fast',
      'Shallow knee lift',
      'Slouching'
    ],
    substitutions: ['Walking', 'Step Touch']
  },
  {
    key: 'farmer_carry_light',
    name: 'Farmer Carry (Light)',
    modality: 'rebuild',
    movementPattern: 'carry',
    equipment: ['dumbbells', 'kettlebells'],
    primaryMuscles: ['core', 'traps', 'forearms'],
    secondaryMuscles: ['glutes', 'quadriceps'],
    description: 'Walking with light weights at sides. Builds core stability and posture under light load.',
    coachingCues: [
      'Hold weights at sides',
      'Stand tall, shoulders back',
      'Walk with normal stride',
      'Focus on posture, not speed',
      'Keep core engaged'
    ],
    commonMistakes: [
      'Using too much weight',
      'Leaning to one side',
      'Hunching shoulders',
      'Walking too fast'
    ],
    substitutions: ['Band Walk', 'Suitcase Carry (single arm)']
  },
  {
    key: 'dead_bug_rebuild',
    name: 'Dead Bug',
    modality: 'rebuild',
    movementPattern: 'core',
    equipment: ['mat'],
    primaryMuscles: ['rectus abdominis', 'transverse abdominis'],
    secondaryMuscles: ['hip flexors', 'obliques'],
    description: 'Core stability exercise lying on back. Teaches bracing while moving limbs independently.',
    coachingCues: [
      'Press lower back into floor',
      'Start with arms up, knees bent 90°',
      'Extend opposite arm and leg',
      'Return slowly, alternate sides',
      'Maintain back contact throughout'
    ],
    commonMistakes: [
      'Lower back lifting off floor',
      'Holding breath',
      'Moving too fast',
      'Not extending fully'
    ],
    substitutions: ['Dead Bug (arms only)', 'Dead Bug (legs only)']
  },
  {
    key: 'bird_dog_rebuild',
    name: 'Bird Dog',
    modality: 'rebuild',
    movementPattern: 'core',
    equipment: ['mat'],
    primaryMuscles: ['erector spinae', 'glutes'],
    secondaryMuscles: ['core', 'rear deltoids'],
    description: 'Quadruped exercise extending opposite arm and leg. Builds spinal stability and coordination.',
    coachingCues: [
      'Start on hands and knees',
      'Extend opposite arm and leg',
      'Hold 2 seconds at top',
      'Keep hips level, no rotation',
      'Return slowly, alternate'
    ],
    commonMistakes: [
      'Rotating hips',
      'Arching lower back',
      'Moving too fast',
      'Not extending fully'
    ],
    substitutions: ['Bird Dog (arms only)', 'Quadruped Hip Extension']
  },
  {
    key: 'worlds_greatest_stretch',
    name: 'World\'s Greatest Stretch',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['mat'],
    primaryMuscles: ['hip flexors', 'adductors', 'thoracic spine'],
    secondaryMuscles: ['hamstrings', 'glutes'],
    description: 'A flowing mobility sequence combining lunge, rotation, and hamstring stretch. Comprehensive full-body mobility.',
    coachingCues: [
      'Start in lunge position',
      'Place inside hand on floor',
      'Rotate and reach other arm up',
      'Hold and breathe deeply',
      'Alternate sides'
    ],
    commonMistakes: [
      'Rushing through positions',
      'Not breathing deeply',
      'Forcing rotation',
      'Losing balance'
    ],
    substitutions: ['Lunge with Rotation', 'Hip Flexor Stretch']
  },
  
  // === FULL BODY CONTROL ===
  {
    key: 'goblet_squat_light',
    name: 'Goblet Squat (Light)',
    modality: 'rebuild',
    movementPattern: 'squat',
    equipment: ['dumbbell', 'kettlebell'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['core', 'upper back'],
    description: 'Front-loaded squat holding a light weight at chest. The counterbalance helps with squat depth and form.',
    coachingCues: [
      'Hold weight at chest level',
      '3 seconds down, 1 second pause',
      '2 seconds up',
      'Keep chest tall',
      'Push knees out'
    ],
    commonMistakes: [
      'Using too much weight',
      'Leaning forward',
      'Knees caving in',
      'Not hitting depth'
    ],
    substitutions: ['Sit-to-Stand', 'Bodyweight Squat']
  },
  {
    key: 'single_arm_band_row',
    name: 'Single-Arm Band Row',
    modality: 'rebuild',
    movementPattern: 'pull',
    equipment: ['resistance band'],
    primaryMuscles: ['lats', 'rhomboids'],
    secondaryMuscles: ['biceps', 'core'],
    description: 'Unilateral rowing movement with a band. Trains anti-rotation while building back strength.',
    coachingCues: [
      'Anchor band at chest height',
      'Square hips, don\'t rotate',
      'Pull elbow back',
      'Squeeze at top',
      'Control the return'
    ],
    commonMistakes: [
      'Rotating torso',
      'Shrugging shoulder',
      'Using momentum',
      'Not squeezing at top'
    ],
    substitutions: ['Cable Row (single arm)', 'Dumbbell Row (light)']
  },
  {
    key: 'landmine_press',
    name: 'Landmine or Low-Angle DB Press',
    modality: 'rebuild',
    movementPattern: 'push',
    equipment: ['landmine', 'dumbbell'],
    primaryMuscles: ['anterior deltoids', 'pectorals'],
    secondaryMuscles: ['triceps', 'core'],
    description: 'Pressing at a 45-degree angle, easier on shoulders than vertical pressing. Can be done standing or half-kneeling.',
    coachingCues: [
      'Stand or half-kneel',
      'Press at 45-degree angle',
      'Keep core engaged',
      'Use light load',
      'Control the descent'
    ],
    commonMistakes: [
      'Using too much weight',
      'Leaning back',
      'Losing core engagement',
      'Pressing straight up'
    ],
    substitutions: ['Incline Push-up', 'Band Press']
  },
  {
    key: 'step_up_low',
    name: 'Step-Up (Low Height)',
    modality: 'rebuild',
    movementPattern: 'squat',
    equipment: ['step', 'box'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core'],
    description: 'Controlled step onto a low platform. Builds single-leg strength without the balance demands of lunges.',
    coachingCues: [
      'Use 4-8 inch step',
      'Drive through top foot',
      'Control both up and down',
      'No push-off from floor',
      'Keep chest tall'
    ],
    commonMistakes: [
      'Step too high',
      'Pushing off back foot',
      'Rushing the movement',
      'Leaning forward'
    ],
    substitutions: ['Sit-to-Stand', 'Reverse Lunge (supported)']
  },
  {
    key: 'pallof_press_rebuild',
    name: 'Pallof Press',
    modality: 'rebuild',
    movementPattern: 'core',
    equipment: ['resistance band', 'cable machine'],
    primaryMuscles: ['obliques', 'transverse abdominis'],
    secondaryMuscles: ['glutes', 'hip stabilizers'],
    description: 'Anti-rotation core exercise. Resist the band pulling you into rotation while pressing out.',
    coachingCues: [
      'Stand perpendicular to anchor',
      'Hold band at chest',
      'Press straight out',
      'Resist rotation, hold 2 seconds',
      'Return and repeat'
    ],
    commonMistakes: [
      'Rotating toward anchor',
      'Leaning away from anchor',
      'Pressing too fast',
      'Not engaging core'
    ],
    substitutions: ['Dead Bug', 'Bird Dog']
  },
  {
    key: 'side_plank_knee',
    name: 'Side Plank (Knee Down)',
    modality: 'rebuild',
    movementPattern: 'core',
    equipment: ['mat'],
    primaryMuscles: ['obliques', 'quadratus lumborum'],
    secondaryMuscles: ['glutes', 'shoulders'],
    description: 'Modified side plank with bottom knee down for support. Builds lateral core stability.',
    coachingCues: [
      'Bottom knee on floor',
      'Stack hips vertically',
      'Push hip up off floor',
      'Breathe normally',
      'Hold 20-30 seconds'
    ],
    commonMistakes: [
      'Hips sagging',
      'Rotating forward or back',
      'Holding breath',
      'Collapsing shoulder'
    ],
    substitutions: ['Side Plank (full)', 'Dead Bug']
  },
  
  // === MOBILITY FINISHERS ===
  {
    key: 'thoracic_rotation',
    name: 'Thoracic Rotation',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['mat'],
    primaryMuscles: ['thoracic spine'],
    secondaryMuscles: ['obliques', 'shoulders'],
    description: 'Rotational mobility for the mid-back. Can be done as thread-the-needle or open book.',
    coachingCues: [
      'Start on hands and knees or side-lying',
      'Rotate through mid-back',
      'Pause at end range',
      'Breathe into the stretch',
      'Move slowly'
    ],
    commonMistakes: [
      'Rotating from lower back',
      'Moving too fast',
      'Not breathing',
      'Forcing range'
    ],
    substitutions: ['Cat-Cow', 'Seated Rotation']
  },
  {
    key: 'cat_cow',
    name: 'Cat-Cow',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['mat'],
    primaryMuscles: ['spine', 'core'],
    secondaryMuscles: ['hip flexors', 'shoulders'],
    description: 'Flowing spinal mobility exercise alternating between flexion (cat) and extension (cow).',
    coachingCues: [
      'Start on hands and knees',
      'Inhale: arch back, look up (cow)',
      'Exhale: round back, tuck chin (cat)',
      'Move segment by segment',
      'Breathe with movement'
    ],
    commonMistakes: [
      'Moving too fast',
      'Not breathing with movement',
      'Moving entire spine at once',
      'Neck strain from looking up too far'
    ],
    substitutions: ['Seated Cat-Cow', 'Thoracic Extensions']
  },
  {
    key: 'hip_90_90',
    name: 'Hip 90/90 Stretch',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['mat'],
    primaryMuscles: ['hip rotators', 'glutes'],
    secondaryMuscles: ['adductors', 'hip flexors'],
    description: 'Seated hip mobility exercise with both legs at 90-degree angles. Improves hip internal and external rotation.',
    coachingCues: [
      'Sit with both legs at 90 degrees',
      'Keep torso tall',
      'Rotate between positions',
      'Don\'t force range',
      'Hold 30 seconds each side'
    ],
    commonMistakes: [
      'Rounding back',
      'Forcing range of motion',
      'Holding breath',
      'Rushing transitions'
    ],
    substitutions: ['Pigeon Stretch', 'Seated Hip Rotation']
  },
  {
    key: 'ankle_circles',
    name: 'Ankle Circles',
    modality: 'rebuild',
    movementPattern: 'mobility',
    equipment: ['chair'],
    primaryMuscles: ['ankle stabilizers'],
    secondaryMuscles: ['calves'],
    description: 'Simple ankle mobility exercise moving through full range of motion in circles.',
    coachingCues: [
      'Seated or standing (hold support)',
      'Lift foot off floor',
      'Make large circles',
      '10 each direction',
      'Move slowly through full range'
    ],
    commonMistakes: [
      'Making circles too small',
      'Moving too fast',
      'Not completing full range',
      'Tensing leg muscles'
    ],
    substitutions: ['Ankle Alphabet', 'Calf Stretches']
  }
];

// Add rebuild exercises to the main library
EXERCISE_LIBRARY.push(...REBUILD_EXERCISES);

// ============ HYROX EXERCISES ============
// Core HYROX race movements and training exercises

const HYROX_EXERCISES: ExerciseLibraryItem[] = [
  // HYROX Race Stations
  {
    key: 'hyrox_sled_push',
    name: 'Sled Push',
    modality: 'hyrox',
    movementPattern: 'push',
    equipment: ['sled', 'weight plates'],
    primaryMuscles: ['quadriceps', 'glutes', 'calves'],
    secondaryMuscles: ['core', 'shoulders', 'chest'],
    description: 'Push a weighted sled across a distance. Core HYROX station requiring full-body engagement and sustained power output. Race distance is 50m.',
    coachingCues: [
      'Start with arms extended, slight lean forward',
      'Drive through legs, not shoulders',
      'Keep core braced and back flat',
      'Short, powerful steps',
      'Breathe rhythmically with steps'
    ],
    commonMistakes: [
      'Pushing with upper body only',
      'Standing too upright',
      'Taking steps too long',
      'Holding breath',
      'Leaning too far forward (face-planting risk)'
    ],
    scalingOptions: ['Reduce weight', 'Shorter distance', 'Band-resisted walk'],
    substitutions: ['Prowler Push', 'Wall Push Holds', 'Weighted Marches']
  },
  {
    key: 'hyrox_sled_pull',
    name: 'Sled Pull',
    modality: 'hyrox',
    movementPattern: 'pull',
    equipment: ['sled', 'rope', 'weight plates'],
    primaryMuscles: ['lats', 'biceps', 'forearms'],
    secondaryMuscles: ['core', 'rear deltoids', 'grip'],
    description: 'Pull a weighted sled toward you using a rope while anchored in place. HYROX race distance is 50m. Tests grip endurance and pulling power.',
    coachingCues: [
      'Anchor feet firmly, sit back into hips',
      'Pull hand over hand with steady rhythm',
      'Keep core tight and chest up',
      'Use hip drive to assist pulls',
      'Stack hands efficiently to save grip'
    ],
    commonMistakes: [
      'Pulling with arms only, no hip drive',
      'Standing too upright',
      'Letting rope pile up messy',
      'Death-gripping (wastes energy)',
      'Irregular pull rhythm'
    ],
    scalingOptions: ['Reduce weight', 'Shorter distance', 'Seated rows'],
    substitutions: ['Rope Climbs', 'Seated Cable Rows', 'Band Pulls']
  },
  {
    key: 'hyrox_burpee_broad_jump',
    name: 'Burpee Broad Jump',
    modality: 'hyrox',
    movementPattern: 'gymnastics',
    equipment: ['bodyweight'],
    primaryMuscles: ['quadriceps', 'glutes', 'chest'],
    secondaryMuscles: ['core', 'shoulders', 'hip flexors'],
    description: 'Burpee followed by a forward jump for distance. HYROX requires 80m total distance covered. High intensity full-body movement.',
    coachingCues: [
      'Chest to floor on burpee',
      'Explode up into standing position',
      'Swing arms for broad jump momentum',
      'Land soft with bent knees',
      'Reset quickly for next rep'
    ],
    commonMistakes: [
      'Not touching chest to floor',
      'Short jumps from poor arm swing',
      'Landing stiff-legged',
      'Going out too hot (pacing issue)',
      'Wasting energy on excessive movements'
    ],
    scalingOptions: ['Step-back burpees', 'Regular burpees (no broad jump)', 'Box step-ups'],
    substitutions: ['Burpees', 'Broad Jumps', 'Squat Jumps']
  },
  {
    key: 'hyrox_rowing',
    name: 'SkiErg / Rowing',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['ski erg', 'rower'],
    primaryMuscles: ['lats', 'triceps', 'core'],
    secondaryMuscles: ['shoulders', 'hip flexors', 'legs'],
    description: 'SkiErg station in HYROX (1000m) or rowing for endurance training. Full-body pulling cardio that taxes the posterior chain.',
    coachingCues: [
      'Hinge at hips, arms follow body',
      'Powerful pull down past hips',
      'Extend arms overhead fully between pulls',
      'Maintain consistent stroke rate',
      'Breathe with each pull'
    ],
    commonMistakes: [
      'Pulling with arms before hip hinge',
      'Not using full range of motion',
      'Inconsistent pacing',
      'Holding breath',
      'Rounded back posture'
    ],
    scalingOptions: ['Reduce distance', 'Lower stroke rate', 'Interval format'],
    substitutions: ['Rower', 'Lat Pulldowns', 'Cable Pull-Throughs']
  },
  {
    key: 'hyrox_farmers_carry',
    name: 'Farmers Carry',
    modality: 'hyrox',
    movementPattern: 'carry',
    equipment: ['kettlebells', 'dumbbells', 'farmers handles'],
    primaryMuscles: ['forearms', 'traps', 'core'],
    secondaryMuscles: ['shoulders', 'glutes', 'quadriceps'],
    description: 'Walk with heavy weight in each hand. HYROX uses 200m total distance. Builds grip endurance, core stability, and mental toughness.',
    coachingCues: [
      'Stand tall, shoulders back and down',
      'Keep core tight, ribs down',
      'Take short, quick steps',
      'Breathe steadily',
      'Squeeze handles hard but don\'t death-grip'
    ],
    commonMistakes: [
      'Leaning to one side',
      'Shrugging shoulders up',
      'Taking steps too large',
      'Holding breath',
      'Rushing and losing form'
    ],
    scalingOptions: ['Reduce weight', 'Shorter distance', 'Break into sets'],
    substitutions: ['Suitcase Carry', 'Trap Bar Carry', 'Dumbbell Carries']
  },
  {
    key: 'hyrox_sandbag_lunges',
    name: 'Sandbag Lunges',
    modality: 'hyrox',
    movementPattern: 'squat',
    equipment: ['sandbag'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'shoulders'],
    description: 'Walking lunges with a sandbag on shoulders. HYROX distance is 100m. Tests single-leg strength under fatigue.',
    coachingCues: [
      'Position sandbag across shoulders/upper back',
      'Step forward into controlled lunge',
      'Back knee should nearly touch ground',
      'Drive through front heel to step forward',
      'Keep torso upright throughout'
    ],
    commonMistakes: [
      'Leaning forward excessively',
      'Not achieving full depth',
      'Front knee caving inward',
      'Rushing and losing balance',
      'Letting sandbag shift position'
    ],
    scalingOptions: ['Reduce weight', 'Shorter distance', 'Stationary lunges', 'Goblet lunges'],
    substitutions: ['Weighted Lunges', 'Walking Lunges', 'Split Squats']
  },
  {
    key: 'hyrox_wall_balls',
    name: 'Wall Balls',
    modality: 'hyrox',
    movementPattern: 'squat',
    equipment: ['medicine ball', 'wall target'],
    primaryMuscles: ['quadriceps', 'glutes', 'shoulders'],
    secondaryMuscles: ['core', 'triceps', 'chest'],
    description: 'Squat with a medicine ball and throw to a target on the wall. HYROX requires 100 reps at 6/9kg. Full-body muscular endurance test.',
    coachingCues: [
      'Hold ball at chest, elbows under ball',
      'Squat to full depth',
      'Drive up and throw in one fluid motion',
      'Aim for consistent target height',
      'Catch ball soft, absorb into squat'
    ],
    commonMistakes: [
      'Not squatting to full depth',
      'Throwing and squatting as separate movements',
      'Arms doing all the work',
      'Inconsistent target height',
      'Going out too fast and hitting a wall'
    ],
    scalingOptions: ['Reduce weight', 'Lower target', 'Thrusters instead', 'Break into sets'],
    substitutions: ['Thrusters', 'Goblet Squats to Press', 'Air Squats + Push Press']
  },
  {
    key: 'hyrox_run',
    name: 'HYROX Run Segments',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['running track', 'treadmill'],
    primaryMuscles: ['quadriceps', 'hamstrings', 'calves'],
    secondaryMuscles: ['core', 'hip flexors', 'glutes'],
    description: 'Running segments between HYROX stations. Each segment is 1km, totaling 8km throughout the race. Pacing is critical.',
    coachingCues: [
      'Start conservative, negative split if possible',
      'Maintain consistent cadence',
      'Quick turnover, not long strides',
      'Breathe rhythmically',
      'Use run segments to recover mentally'
    ],
    commonMistakes: [
      'Starting too fast',
      'Inconsistent pacing between segments',
      'Overstriding',
      'Not using runs for active recovery',
      'Poor breathing patterns'
    ],
    scalingOptions: ['Walk/run intervals', 'Reduce overall pace', 'Shorter segments'],
    substitutions: ['Treadmill Running', 'Track Running', 'Incline Walking']
  },
  // HYROX Training Exercises
  {
    key: 'hyrox_box_step_overs',
    name: 'Box Step-Overs',
    modality: 'hyrox',
    movementPattern: 'squat',
    equipment: ['box', 'plyo box'],
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'core', 'calves'],
    description: 'Step up and over a box continuously. Great HYROX training movement for building single-leg endurance and simulating race fatigue.',
    coachingCues: [
      'Step fully onto box each time',
      'Drive through heel to stand',
      'Control descent on other side',
      'Maintain steady rhythm',
      'Alternate leading leg to balance fatigue'
    ],
    commonMistakes: [
      'Not stepping fully onto box',
      'Pushing off back foot too much',
      'Going too fast and tripping',
      'Leaning forward excessively'
    ],
    scalingOptions: ['Lower box height', 'Step-ups (no step-over)', 'Reduce tempo'],
    substitutions: ['Box Step-Ups', 'Lunges', 'Step-Ups with Weight']
  },
  {
    key: 'hyrox_assault_bike',
    name: 'Assault Bike / Echo Bike',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['assault bike', 'echo bike'],
    primaryMuscles: ['quadriceps', 'hamstrings', 'shoulders'],
    secondaryMuscles: ['core', 'triceps', 'glutes'],
    description: 'Full-body air bike combining upper and lower body effort. Excellent for HYROX conditioning and interval training.',
    coachingCues: [
      'Push and pull with arms actively',
      'Drive through legs on downstroke',
      'Keep core engaged for power transfer',
      'Maintain consistent RPM',
      'Breathe steadily, don\'t hold breath'
    ],
    commonMistakes: [
      'Relying only on legs',
      'Inconsistent effort level',
      'Slouching posture',
      'Going all-out too early',
      'Holding breath during hard efforts'
    ],
    scalingOptions: ['Reduce duration', 'Lower RPM target', 'Interval format'],
    substitutions: ['SkiErg', 'Rower', 'Bike Erg']
  },
  {
    key: 'hyrox_kettlebell_swing',
    name: 'Kettlebell Swing',
    modality: 'hyrox',
    movementPattern: 'hinge',
    equipment: ['kettlebell'],
    primaryMuscles: ['glutes', 'hamstrings', 'core'],
    secondaryMuscles: ['shoulders', 'lats', 'forearms'],
    description: 'Explosive hip hinge swinging a kettlebell. Builds posterior chain power and conditioning essential for HYROX performance.',
    coachingCues: [
      'Hinge at hips, not squat',
      'Snap hips forward explosively',
      'Arms are just along for the ride',
      'Keep core braced at top',
      'Control the backswing with lats'
    ],
    commonMistakes: [
      'Squatting instead of hinging',
      'Using arms to lift the bell',
      'Hyperextending at top',
      'Rounding lower back',
      'Letting bell drop too fast'
    ],
    scalingOptions: ['Reduce weight', 'Russian swings (eye level)', 'Deadlift pattern drill'],
    substitutions: ['Romanian Deadlift', 'Hip Thrust', 'Glute Bridge']
  },
  {
    key: 'hyrox_thrusters',
    name: 'Thrusters',
    modality: 'hyrox',
    movementPattern: 'squat',
    equipment: ['barbell', 'dumbbells', 'kettlebells'],
    primaryMuscles: ['quadriceps', 'glutes', 'shoulders'],
    secondaryMuscles: ['triceps', 'core', 'upper back'],
    description: 'Front squat into overhead press in one fluid movement. Builds full-body strength-endurance similar to wall balls.',
    coachingCues: [
      'Rack weight at shoulders, elbows up',
      'Squat to full depth',
      'Drive up and press in one motion',
      'Lock out overhead with ears through arms',
      'Use leg drive for the press'
    ],
    commonMistakes: [
      'Pressing too early (before standing)',
      'Not squatting deep enough',
      'Elbows dropping during squat',
      'Not locking out overhead',
      'Going too heavy and losing form'
    ],
    scalingOptions: ['Reduce weight', 'Front squat + press (separate)', 'Goblet thrusters'],
    substitutions: ['Wall Balls', 'Front Squat to Press', 'Push Press']
  },
  {
    key: 'hyrox_rower_intervals',
    name: 'Rowing Intervals',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['rower'],
    primaryMuscles: ['quadriceps', 'glutes', 'lats'],
    secondaryMuscles: ['biceps', 'core', 'hamstrings'],
    description: 'Interval training on the rowing machine. Develops the cardiovascular base and race-pace familiarity for HYROX.',
    coachingCues: [
      'Drive through legs first',
      'Lean back slightly, then pull arms',
      'Return: arms, body, legs',
      'Consistent stroke rate during work',
      'Active recovery during rest periods'
    ],
    commonMistakes: [
      'Pulling arms before legs finish driving',
      'Rushing the recovery phase',
      'Inconsistent stroke rate',
      'Rounding back under fatigue',
      'Not pacing for the full interval'
    ],
    scalingOptions: ['Longer rest periods', 'Lower stroke rate', 'Shorter work intervals'],
    substitutions: ['SkiErg Intervals', 'Bike Intervals', 'Run Intervals']
  },
  {
    key: 'hyrox_single_arm_carry',
    name: 'Single-Arm Carry (Suitcase)',
    modality: 'hyrox',
    movementPattern: 'carry',
    equipment: ['kettlebell', 'dumbbell'],
    primaryMuscles: ['obliques', 'core', 'forearms'],
    secondaryMuscles: ['traps', 'shoulders', 'hips'],
    description: 'Carry weight on one side only. Builds anti-lateral flexion core strength and grip endurance for HYROX stations.',
    coachingCues: [
      'Stand tall, resist leaning toward weight',
      'Brace core to stay upright',
      'Keep shoulders level',
      'Walk with controlled steps',
      'Switch sides at halfway point'
    ],
    commonMistakes: [
      'Leaning toward the weight',
      'Shrugging weighted shoulder',
      'Taking steps too large',
      'Not bracing core',
      'Forgetting to switch sides'
    ],
    scalingOptions: ['Reduce weight', 'Shorter distance', 'More frequent switches'],
    substitutions: ['Farmers Carry', 'Overhead Carry', 'Front Rack Carry']
  },
  {
    key: 'hyrox_bear_crawl',
    name: 'Bear Crawl',
    modality: 'hyrox',
    movementPattern: 'core',
    equipment: ['bodyweight'],
    primaryMuscles: ['shoulders', 'core', 'quadriceps'],
    secondaryMuscles: ['hip flexors', 'triceps', 'chest'],
    description: 'Crawl on hands and feet with knees hovering off ground. Builds full-body coordination, core stability, and mental resilience.',
    coachingCues: [
      'Keep knees hovering just off floor',
      'Move opposite hand and foot together',
      'Keep hips level, don\'t sway',
      'Take small, controlled steps',
      'Breathe steadily throughout'
    ],
    commonMistakes: [
      'Lifting hips too high (pike position)',
      'Moving same side hand and foot',
      'Letting knees drag on ground',
      'Going too fast and losing form',
      'Holding breath'
    ],
    scalingOptions: ['Slower pace', 'Shorter distance', 'Hand walkouts'],
    substitutions: ['Plank Shoulder Taps', 'Mountain Climbers', 'Dead Bug']
  },
  // HYROX Warmup & Mobility Exercises
  {
    key: 'hyrox_a_skips',
    name: 'A-Skips',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip flexors', 'quadriceps', 'calves'],
    secondaryMuscles: ['core', 'glutes'],
    description: 'Running drill emphasizing high knee drive and quick ground contact. Essential for developing running mechanics and warming up before intervals.',
    coachingCues: [
      'Drive knee high toward chest',
      'Quick, light foot contact',
      'Stay tall through the torso',
      'Pump opposite arm with each skip',
      'Land on balls of feet'
    ],
    commonMistakes: [
      'Leaning backward',
      'Not driving knee high enough',
      'Heavy, flat-footed landing',
      'Arms not coordinating with legs',
      'Moving too slowly'
    ],
    scalingOptions: ['March in place', 'Slow tempo A-Skips', 'High knees'],
    substitutions: ['High Knees', 'B-Skips', 'Butt Kicks']
  },
  {
    key: 'hyrox_b_skips',
    name: 'B-Skips',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['bodyweight'],
    primaryMuscles: ['hamstrings', 'hip flexors', 'glutes'],
    secondaryMuscles: ['core', 'calves'],
    description: 'Running drill that adds a leg extension and pawing motion to A-Skips. Develops hamstring engagement and proper running mechanics.',
    coachingCues: [
      'Start with A-Skip knee drive',
      'Extend leg out in front',
      'Pull foot down and back (pawing motion)',
      'Land underneath center of mass',
      'Maintain tall posture throughout'
    ],
    commonMistakes: [
      'Not extending leg fully',
      'Passive landing instead of active pull',
      'Leaning backward',
      'Over-striding',
      'Losing rhythm and coordination'
    ],
    scalingOptions: ['Slow tempo B-Skips', 'A-Skips only', 'Walking B-Skip drill'],
    substitutions: ['A-Skips', 'High Knees', 'Strides']
  },
  {
    key: 'hyrox_strides',
    name: 'Strides',
    modality: 'hyrox',
    movementPattern: 'monostructural',
    equipment: ['running track', 'open space'],
    primaryMuscles: ['quadriceps', 'hamstrings', 'glutes'],
    secondaryMuscles: ['calves', 'core', 'hip flexors'],
    description: 'Short accelerations to near-max speed followed by gradual deceleration. Used to activate fast-twitch fibers and prep nervous system before running.',
    coachingCues: [
      'Build speed gradually over first 30m',
      'Hit 75-85% of max speed mid-stride',
      'Float and decelerate for final 20m',
      'Stay relaxed, no tension in face/shoulders',
      'Full recovery between strides'
    ],
    commonMistakes: [
      'Going all-out from the start',
      'Tensing up at top speed',
      'Not decelerating gradually',
      'Insufficient rest between strides',
      'Over-striding'
    ],
    scalingOptions: ['Slower build-up', 'Shorter distance (30m)', 'More rest between'],
    substitutions: ['Tempo Runs', 'Accelerations', 'Pickups']
  },
  {
    key: 'hyrox_hollow_hold',
    name: 'Hollow Hold',
    modality: 'hyrox',
    movementPattern: 'core',
    equipment: ['mat', 'bodyweight'],
    primaryMuscles: ['rectus abdominis', 'transverse abdominis'],
    secondaryMuscles: ['hip flexors', 'quadriceps'],
    description: 'Isometric core exercise with lower back pressed to floor, legs and shoulders elevated. Builds the core endurance needed for HYROX stations.',
    coachingCues: [
      'Press lower back firmly into floor',
      'Extend arms overhead by ears',
      'Legs straight, toes pointed, hovering off ground',
      'Tuck chin slightly, shoulders off ground',
      'Breathe steadily without losing position'
    ],
    commonMistakes: [
      'Lower back arching off floor',
      'Holding breath',
      'Legs too high (reduces difficulty)',
      'Neck strain from pulling chin up',
      'Losing position as fatigue sets in'
    ],
    scalingOptions: ['Tuck knees', 'Hands by sides', 'Feet higher', 'Shorter hold times'],
    substitutions: ['Dead Bug', 'Plank', 'Flutter Kicks']
  },
  {
    key: 'hyrox_dead_bug',
    name: 'Dead Bug',
    modality: 'hyrox',
    movementPattern: 'core',
    equipment: ['mat', 'bodyweight'],
    primaryMuscles: ['transverse abdominis', 'rectus abdominis'],
    secondaryMuscles: ['hip flexors', 'erector spinae'],
    description: 'Anti-extension core exercise with controlled opposite arm/leg movement. Develops coordination and core stability for running and loaded carries.',
    coachingCues: [
      'Press lower back into floor throughout',
      'Start with arms vertical, knees at 90 degrees',
      'Extend opposite arm and leg together',
      'Return to start with control',
      'Exhale as you extend, inhale as you return'
    ],
    commonMistakes: [
      'Lower back arching off floor',
      'Moving too quickly',
      'Not fully extending arm and leg',
      'Holding breath',
      'Same-side arm and leg moving together'
    ],
    scalingOptions: ['Legs only', 'Arms only', 'Smaller range of motion'],
    substitutions: ['Hollow Hold', 'Bird Dog', 'Plank']
  },
  {
    key: 'hyrox_couch_stretch',
    name: 'Couch Stretch',
    modality: 'hyrox',
    movementPattern: 'mobility',
    equipment: ['wall', 'couch', 'box'],
    primaryMuscles: ['hip flexors', 'quadriceps', 'rectus femoris'],
    secondaryMuscles: ['glutes', 'core'],
    description: 'Deep hip flexor and quad stretch with back foot elevated. Essential recovery stretch for runners and anyone doing sled work or lunges.',
    coachingCues: [
      'Back knee against wall or couch',
      'Front foot planted, shin vertical',
      'Squeeze glute of back leg to increase stretch',
      'Maintain tall, upright torso',
      'Breathe deeply into the stretch'
    ],
    commonMistakes: [
      'Leaning forward instead of staying upright',
      'Not engaging glute of stretched leg',
      'Rushing the stretch',
      'Forcing too deep too fast',
      'Holding breath'
    ],
    scalingOptions: ['Pillow under knee', 'Less back extension', 'Shorter hold time'],
    substitutions: ['Half-Kneeling Hip Flexor Stretch', 'Quad Stretch', 'Low Lunge']
  },
  {
    key: 'hyrox_pigeon_stretch',
    name: 'Pigeon Stretch',
    modality: 'hyrox',
    movementPattern: 'mobility',
    equipment: ['mat', 'bodyweight'],
    primaryMuscles: ['piriformis', 'glutes', 'hip external rotators'],
    secondaryMuscles: ['hip flexors', 'lower back'],
    description: 'Deep hip opener targeting the glutes and piriformis. Critical for recovery after running segments and loaded carries in HYROX.',
    coachingCues: [
      'Front shin angled (work toward parallel)',
      'Back leg extended straight behind',
      'Square hips toward floor',
      'Fold forward to increase stretch',
      'Relax and breathe into tight areas'
    ],
    commonMistakes: [
      'Rotating hips to one side',
      'Collapsing onto front hip',
      'Back leg rotating out',
      'Forcing depth too quickly',
      'Not relaxing into the stretch'
    ],
    scalingOptions: ['Figure-4 on back', '90/90 seated stretch', 'Block under front hip'],
    substitutions: ['Figure Four Stretch', '90/90 Hip Stretch', 'Seated Piriformis Stretch']
  },
  {
    key: 'hyrox_box_breathing',
    name: 'Box Breathing',
    modality: 'hyrox',
    movementPattern: 'accessory',
    equipment: ['bodyweight'],
    primaryMuscles: ['diaphragm', 'intercostals'],
    secondaryMuscles: ['transverse abdominis', 'pelvic floor'],
    description: 'Breathing technique used for recovery and nervous system regulation. Activates parasympathetic response after high-intensity HYROX work.',
    coachingCues: [
      'Inhale through nose for 4 seconds',
      'Hold at top for 4 seconds',
      'Exhale through mouth for 4 seconds',
      'Hold at bottom for 4 seconds',
      'Repeat for 2-5 minutes'
    ],
    commonMistakes: [
      'Breathing too shallow',
      'Counting too fast',
      'Tensing up during holds',
      'Breathing only into chest',
      'Getting impatient and rushing'
    ],
    scalingOptions: ['3-second intervals', 'Remove holds', 'Shorter total duration'],
    substitutions: ['4-7-8 Breathing', 'Crocodile Breathing', 'Nasal Breathing']
  }
];

// Add HYROX exercises to the main library
EXERCISE_LIBRARY.push(...HYROX_EXERCISES);

// ============ SWIM EXERCISES ============
const SWIM_EXERCISES: ExerciseLibraryItem[] = [
  {
    key: 'catch_up_drill',
    name: 'Catch-Up Drill',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool'],
    primaryMuscles: ['lats', 'shoulders'],
    secondaryMuscles: ['core', 'triceps'],
    description: 'A freestyle drill where one hand stays extended in front until the other hand "catches up" to meet it. Forces you to complete each stroke fully before starting the next, improving timing and reach.',
    coachingCues: [
      'Keep lead arm fully extended and still until the other hand touches it',
      'Rotate your body with each stroke — don\'t swim flat',
      'Exhale steadily underwater between strokes',
      'Focus on a long, smooth reach with each arm entry',
      'Keep a gentle kick throughout — legs stay relaxed'
    ],
    commonMistakes: [
      'Starting the next stroke before the recovering hand arrives',
      'Dropping the lead arm below shoulder level',
      'Holding breath instead of exhaling underwater',
      'Flat body position with no rotation',
      'Rushing — this drill is about patience, not speed'
    ],
    scalingOptions: ['Use fins for easier body position', 'Do 25m repeats with rest', 'Alternate drill/swim laps'],
    substitutions: ['Fingertip Drag Drill', '3/4 Catch-Up (start next stroke slightly early)', 'Single-Arm Freestyle']
  },
  {
    key: 'fingertip_drag',
    name: 'Fingertip Drag Drill',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool'],
    primaryMuscles: ['shoulders', 'lats'],
    secondaryMuscles: ['triceps', 'core'],
    description: 'A freestyle drill where you drag your fingertips along the water surface during the recovery phase. Promotes a high elbow recovery and relaxed arm swing, improving stroke efficiency.',
    coachingCues: [
      'Keep elbow high — fingertips skim the surface lightly',
      'Relax the hand and wrist completely during recovery',
      'Enter the water fingertips-first, reaching forward',
      'Rotate hips and shoulders together with each stroke',
      'Maintain a steady, relaxed kick'
    ],
    commonMistakes: [
      'Lifting the entire arm out of the water instead of dragging',
      'Tensing the hand and forearm during recovery',
      'Dropping the elbow below the hand',
      'Entering the water with a flat palm slap',
      'Forgetting to breathe rhythmically'
    ],
    scalingOptions: ['Use fins for stability', 'Alternate 25m drill / 25m swim', 'Start with fist drill first'],
    substitutions: ['Catch-Up Drill', 'Zipper Drill', 'Single-Arm Freestyle']
  },
  {
    key: 'freestyle_breathing',
    name: 'Freestyle Breathing',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool'],
    primaryMuscles: ['core', 'obliques'],
    secondaryMuscles: ['neck', 'shoulders'],
    description: 'Bilateral or unilateral breathing technique for freestyle. Proper breathing is the single most important skill for distance swimming — it determines your comfort, rhythm, and endurance in the water.',
    coachingCues: [
      'Exhale continuously through nose/mouth while face is in water',
      'Turn head to breathe — don\'t lift it',
      'One goggle stays in the water during the breath',
      'Breathe into the pocket created by your bow wave',
      'Inhale quickly through mouth, exhale slowly underwater',
      'Practice bilateral breathing (every 3 strokes) for balance'
    ],
    commonMistakes: [
      'Holding breath underwater then gasping at the surface',
      'Lifting the entire head to breathe (causes hips to sink)',
      'Over-rotating or looking forward during the breath',
      'Only breathing to one side (creates asymmetric stroke)',
      'Breathing too frequently out of anxiety — trust the exhale'
    ],
    scalingOptions: ['Start breathing every 2 strokes on one side', 'Use a kickboard for isolated breathing practice', 'Practice exhale drills standing in shallow end'],
    substitutions: ['Side Kick Drill', 'Rotary Breathing Drill', '6-3-6 Drill']
  },
  {
    key: 'freestyle_swim',
    name: 'Freestyle (Front Crawl)',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool'],
    primaryMuscles: ['lats', 'shoulders', 'triceps'],
    secondaryMuscles: ['core', 'hip flexors', 'quadriceps'],
    description: 'The primary stroke for distance swimming. An alternating arm stroke with a flutter kick and rotational breathing. The foundation of the 1600m Swim Operator program.',
    coachingCues: [
      'Enter water with fingertips, reach forward before pulling',
      'Pull with high elbow — hand stays below elbow throughout',
      'Rotate from hips, not just shoulders',
      'Keep a steady 2-beat or 6-beat kick',
      'Head position: look down, not forward',
      'Streamline off every wall'
    ],
    commonMistakes: [
      'Crossing over the center line with hand entry',
      'Pulling with a straight arm (no early vertical forearm)',
      'Kicking from the knees instead of the hips',
      'Head too high — creates drag and sinks legs',
      'Sprinting the first 100m and dying at 400m'
    ],
    scalingOptions: ['Pull buoy to isolate upper body', 'Paddles for strength emphasis', 'Fins for kick assistance'],
    substitutions: ['Catch-Up Drill', 'Single-Arm Freestyle', 'Tarzan Drill (head-up freestyle)']
  },
  {
    key: 'side_kick_drill',
    name: 'Side Kick Drill',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool'],
    primaryMuscles: ['core', 'obliques', 'hip flexors'],
    secondaryMuscles: ['quadriceps', 'glutes'],
    description: 'A body position drill where you kick on your side with one arm extended and the other resting on your hip. Builds rotational awareness and a strong kick foundation for distance freestyle.',
    coachingCues: [
      'Stack shoulders vertically — bottom shoulder points to pool floor',
      'Keep extended arm just below the surface, reaching forward',
      'Kick from the hips with a narrow, steady flutter',
      'Breathe by turning head slightly — don\'t lift',
      'Switch sides every 25m to build bilateral balance'
    ],
    commonMistakes: [
      'Rolling onto stomach instead of staying on side',
      'Bending at the waist instead of staying long',
      'Wide, splashy kick instead of tight flutter',
      'Extended arm sinking too deep',
      'Holding breath instead of exhaling underwater'
    ],
    scalingOptions: ['Use fins for easier propulsion', 'Use a kickboard for support', 'Do 25m repeats with generous rest'],
    substitutions: ['6-3-6 Drill', 'Catch-Up Drill', 'Freestyle Breathing Drill']
  },
  {
    key: 'pull_buoy_swim',
    name: 'Pull Buoy Swim',
    modality: 'swim',
    movementPattern: 'monostructural',
    equipment: ['pool', 'pull buoy'],
    primaryMuscles: ['lats', 'shoulders', 'triceps'],
    secondaryMuscles: ['core', 'pectorals'],
    description: 'Swimming freestyle with a pull buoy between your thighs to eliminate the kick and isolate your upper body pull. Excellent for building arm strength and improving body position awareness.',
    coachingCues: [
      'Place pull buoy between upper thighs, not knees',
      'Focus on a strong catch and high-elbow pull',
      'Keep core engaged — don\'t let hips sway side to side',
      'Maintain rotation even without kicking',
      'Use this to practice pacing — it\'s harder than you think'
    ],
    commonMistakes: [
      'Placing buoy too low (between ankles)',
      'Losing body rotation without the kick to drive it',
      'Pulling too wide — keep hands inside shoulder width',
      'Going too fast — use it for technique, not speed',
      'Forgetting to breathe bilaterally'
    ],
    scalingOptions: ['Add paddles for extra resistance', 'Alternate 50m pull / 50m swim', 'Use ankle band for advanced challenge'],
    substitutions: ['Freestyle Swim', 'Catch-Up Drill', 'Fingertip Drag Drill']
  }
];

EXERCISE_LIBRARY.push(...SWIM_EXERCISES);

// ── Athletic Foundation Exercises ──
const AF_EXERCISES: ExerciseLibraryItem[] = [
  {
    key: 'pallof_press',
    name: 'Pallof Press',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['cable machine', 'band'],
    primaryMuscles: ['obliques', 'transverse abdominis'],
    secondaryMuscles: ['rectus abdominis', 'glutes'],
    description: 'An anti-rotation core exercise where you press a cable or band straight out from your chest while resisting rotational force. Builds the trunk stability needed for all athletic movement.',
    coachingCues: [
      'Stand perpendicular to the anchor point',
      'Hold handle at sternum, then press straight out',
      'Resist the pull — don\'t let your torso rotate',
      'Squeeze glutes and brace core throughout',
      'Hold the extended position for 1-2 seconds'
    ],
    commonMistakes: [
      'Allowing the torso to rotate toward the anchor',
      'Flaring elbows wide instead of pressing straight',
      'Using too much weight and compensating with shoulders',
      'Not bracing the core before pressing'
    ],
    scalingOptions: ['Lighter band', 'Half-kneeling position', 'Shorter hold'],
    substitutions: ['Dead Bug', 'Side Plank', 'Bird Dog']
  },
  {
    key: 'dead_bug',
    name: 'Dead Bug',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight'],
    primaryMuscles: ['rectus abdominis', 'transverse abdominis'],
    secondaryMuscles: ['hip flexors', 'obliques'],
    description: 'A supine anti-extension exercise where you lower opposite arm and leg while maintaining a flat lower back. Teaches core bracing under movement — foundational for all lifting.',
    coachingCues: [
      'Lie on back with arms straight up and knees at 90°',
      'Press lower back firmly into the floor',
      'Slowly extend opposite arm and leg',
      'Exhale as you extend, inhale to return',
      'If your back arches off the floor, reduce range of motion'
    ],
    commonMistakes: [
      'Lower back lifting off the floor',
      'Moving too fast and losing control',
      'Extending same-side arm and leg instead of opposite',
      'Holding breath instead of coordinating breathing'
    ],
    scalingOptions: ['Arms only', 'Legs only', 'Reduced range of motion'],
    substitutions: ['Pallof Press', 'Bird Dog', 'Plank']
  },
  {
    key: 'side_plank',
    name: 'Side Plank',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['bodyweight'],
    primaryMuscles: ['obliques', 'quadratus lumborum'],
    secondaryMuscles: ['glutes', 'transverse abdominis'],
    description: 'A lateral hold that builds anti-lateral flexion strength. Critical for hip stability, spinal health, and balanced core development that planks alone can\'t provide.',
    coachingCues: [
      'Stack shoulder directly over elbow',
      'Keep body in a straight line — no sagging hips',
      'Squeeze top glute to stabilize pelvis',
      'Breathe steadily — don\'t hold your breath',
      'Hold for prescribed time, then switch sides'
    ],
    commonMistakes: [
      'Hips sagging toward the floor',
      'Rolling forward or backward out of alignment',
      'Placing elbow too far from shoulder',
      'Holding breath'
    ],
    scalingOptions: ['Knee down (bottom knee bent)', 'Shorter hold', 'Wall-supported'],
    substitutions: ['Pallof Press', 'Side-Lying Hip Raise', 'Suitcase Carry']
  },
  {
    key: 'neutral_grip_db_press',
    name: 'Neutral-Grip DB Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['dumbbells', 'bench'],
    primaryMuscles: ['chest', 'triceps'],
    secondaryMuscles: ['anterior deltoids'],
    description: 'A dumbbell bench press with palms facing each other. The neutral grip reduces shoulder stress while still building pressing strength — ideal for athletes prioritizing joint health.',
    coachingCues: [
      'Palms face each other throughout the movement',
      'Keep elbows at roughly 45° from torso',
      'Lower dumbbells to chest level with control',
      'Press up without flaring elbows',
      'Squeeze chest at the top'
    ],
    commonMistakes: [
      'Rotating wrists during the press',
      'Flaring elbows out wide',
      'Bouncing dumbbells off the chest',
      'Uneven pressing speed left vs right'
    ],
    scalingOptions: ['Floor press (reduced ROM)', 'Lighter weight', 'Push-ups instead'],
    substitutions: ['Push-Ups', 'Incline DB Press', 'Machine Chest Press']
  },
  {
    key: 'landmine_press_af',
    name: 'Landmine Press',
    modality: 'lift',
    movementPattern: 'push',
    equipment: ['barbell', 'landmine attachment'],
    primaryMuscles: ['anterior deltoids', 'chest'],
    secondaryMuscles: ['triceps', 'core', 'serratus anterior'],
    description: 'A pressing movement using a barbell anchored at one end. The angled path is shoulder-friendly and trains pressing strength with built-in core demand. Can be done standing or half-kneeling.',
    coachingCues: [
      'Start with barbell end at shoulder height',
      'Press up and slightly forward along the bar\'s arc',
      'Keep core braced — don\'t lean back',
      'Half-kneeling variation increases core demand',
      'Control the eccentric back to the shoulder'
    ],
    commonMistakes: [
      'Leaning back excessively to compensate',
      'Not bracing core during the press',
      'Pressing too far forward and losing balance',
      'Using too much weight and losing form'
    ],
    scalingOptions: ['Half-kneeling position', 'Lighter weight', 'DB shoulder press instead'],
    substitutions: ['Half-Kneeling DB Press', 'Push Press', 'Incline DB Press']
  },
  {
    key: 'farmer_carry',
    name: 'Farmer Carry',
    modality: 'lift',
    movementPattern: 'carry',
    equipment: ['dumbbells', 'kettlebells', 'trap bar'],
    primaryMuscles: ['forearms', 'traps', 'core'],
    secondaryMuscles: ['glutes', 'obliques', 'calves'],
    description: 'Walk with heavy weights in each hand. Builds grip strength, trunk stability, and total-body durability. One of the most transferable exercises for athletic and daily-life performance.',
    coachingCues: [
      'Stand tall — shoulders packed down and back',
      'Engage core and squeeze glutes',
      'Take controlled, even steps',
      'Don\'t let weights swing or bounce',
      'Breathe steadily throughout the carry'
    ],
    commonMistakes: [
      'Shrugging shoulders up toward ears',
      'Leaning to one side',
      'Taking steps that are too long',
      'Holding breath'
    ],
    scalingOptions: ['Lighter weight', 'Shorter distance', 'Suitcase carry (one side)'],
    substitutions: ['Suitcase Carry', 'Trap Bar Carry', 'Plate Pinch Walk']
  },
  {
    key: 'trap_bar_deadlift',
    name: 'Trap Bar Deadlift',
    modality: 'lift',
    movementPattern: 'hinge',
    equipment: ['trap bar'],
    primaryMuscles: ['quads', 'glutes', 'hamstrings'],
    secondaryMuscles: ['erector spinae', 'traps', 'forearms'],
    description: 'A deadlift variation using a hexagonal bar that positions the load at your sides. More quad-dominant and spine-friendly than conventional deadlifts. Excellent for athletic power development.',
    coachingCues: [
      'Step inside the bar and center yourself',
      'Hinge at hips, grip the handles, brace core',
      'Drive through the floor — stand up tall',
      'Keep chest up and back neutral throughout',
      'Lower with control back to the floor'
    ],
    commonMistakes: [
      'Rounding the lower back',
      'Starting with hips too high (stiff-leg)',
      'Not centering in the bar',
      'Jerking the weight off the floor'
    ],
    scalingOptions: ['Elevated handles (high setting)', 'Lighter weight', 'Kettlebell deadlift'],
    substitutions: ['Conventional Deadlift', 'Romanian Deadlift', 'Kettlebell Deadlift']
  },
  {
    key: 'med_ball_slam',
    name: 'Med Ball Slam',
    modality: 'lift',
    movementPattern: 'core',
    equipment: ['medicine ball'],
    primaryMuscles: ['lats', 'rectus abdominis'],
    secondaryMuscles: ['anterior deltoids', 'triceps', 'glutes'],
    description: 'An explosive full-body movement where you lift a medicine ball overhead and slam it into the ground. Builds power, conditioning, and aggression in a joint-friendly way.',
    coachingCues: [
      'Reach ball fully overhead with straight arms',
      'Slam down with your whole body — not just arms',
      'Hinge at hips as you throw down',
      'Catch or pick up the ball and reset',
      'Keep a steady rhythm for conditioning sets'
    ],
    commonMistakes: [
      'Only using arms instead of full body',
      'Not hinging at hips during the slam',
      'Using a ball that bounces back dangerously',
      'Rounding the back on pickup'
    ],
    scalingOptions: ['Lighter ball', 'Overhead throw (no slam)', 'Fewer reps'],
    substitutions: ['Kettlebell Swing', 'Battle Ropes', 'Cable Woodchop']
  },
  {
    key: 'hip_flexor_stretch',
    name: 'Hip Flexor Stretch',
    modality: 'lift',
    movementPattern: 'mobility',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip flexors'],
    secondaryMuscles: ['quads', 'psoas'],
    description: 'A kneeling or standing stretch targeting the hip flexors — muscles that become chronically tight from sitting. Essential for hip extension, squat depth, and lower back health.',
    coachingCues: [
      'Half-kneeling position — back knee on pad',
      'Squeeze the glute of the back leg',
      'Shift hips gently forward until you feel stretch',
      'Keep torso upright — don\'t lean forward',
      'Hold for 30-60 seconds per side'
    ],
    commonMistakes: [
      'Leaning torso forward instead of shifting hips',
      'Not squeezing the glute on the stretching side',
      'Bouncing instead of holding',
      'Rounding the lower back'
    ],
    substitutions: ['Couch Stretch', '90/90 Hip Stretch', 'Pigeon Stretch']
  },
  {
    key: '90_90_hip_stretch',
    name: '90/90 Hip Stretch',
    modality: 'lift',
    movementPattern: 'mobility',
    equipment: ['bodyweight'],
    primaryMuscles: ['hip rotators', 'glutes'],
    secondaryMuscles: ['hip flexors', 'adductors'],
    description: 'A seated position with both legs at 90° angles to stretch internal and external hip rotation. Unlocks hip mobility for squats, lunges, and general athletic movement.',
    coachingCues: [
      'Sit with front shin parallel to your body, back shin perpendicular',
      'Both knees at approximately 90°',
      'Sit tall — lengthen your spine',
      'Lean gently over the front shin for deeper stretch',
      'Switch sides and repeat'
    ],
    commonMistakes: [
      'Rounding the back instead of hinging at hips',
      'Forcing the position if hips are too tight',
      'Not keeping both sit bones on the floor',
      'Holding breath'
    ],
    substitutions: ['Pigeon Stretch', 'Hip Flexor Stretch', 'Figure-4 Stretch']
  },
  {
    key: 't_spine_rotation',
    name: 'T-Spine Rotation',
    modality: 'lift',
    movementPattern: 'mobility',
    equipment: ['bodyweight'],
    primaryMuscles: ['thoracic spine', 'rhomboids'],
    secondaryMuscles: ['rear deltoids', 'obliques'],
    description: 'A rotational mobility drill targeting the thoracic spine. Improves overhead position, pressing mechanics, and reduces compensatory lower back rotation.',
    coachingCues: [
      'Start on all fours or side-lying',
      'Place one hand behind your head',
      'Rotate toward the ceiling, opening the chest',
      'Follow your elbow with your eyes',
      'Return with control — don\'t flop back down'
    ],
    commonMistakes: [
      'Rotating from the lower back instead of mid-back',
      'Moving too fast without control',
      'Not breathing into the stretch',
      'Shifting hips instead of isolating thoracic rotation'
    ],
    substitutions: ['Cat-Cow', 'Foam Roller Extension', 'Open Book Stretch']
  }
];

EXERCISE_LIBRARY.push(...AF_EXERCISES);

// Supplemental exercises referenced by program templates
const _existingKeys = new Set(EXERCISE_LIBRARY.map(e => e.key));
const _existingNames = new Set(EXERCISE_LIBRARY.map(e => e.name.toLowerCase()));
for (const ex of [...PROGRAM_EXERCISES, ...BICEPS_EXERCISES, ...TRICEPS_EXERCISES, ...CHEST_EXERCISES, ...BACK_EXERCISES, ...SHOULDER_EXERCISES, ...FOREARM_EXERCISES, ...LEG_EXERCISES]) {
  if (!_existingKeys.has(ex.key) && !_existingNames.has(ex.name.toLowerCase())) {
    EXERCISE_LIBRARY.push(ex);
    _existingKeys.add(ex.key);
    _existingNames.add(ex.name.toLowerCase());
  }
}

// Find a library item by exercise name (case-insensitive, fuzzy fallback).
export function findLibraryItemByName(name: string): ExerciseLibraryItem | null {
  if (!name) return null;
  const norm = name.trim().toLowerCase();
  // 1) Exact match
  let found = EXERCISE_LIBRARY.find(e => e.name.toLowerCase() === norm);
  if (found) return found;
  // 2) Strip parenthetical qualifiers e.g. "Hammer Curl (DB or Rope)"
  const stripped = norm.replace(/\s*\(.*?\)\s*/g, '').trim();
  found = EXERCISE_LIBRARY.find(e => e.name.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim() === stripped);
  if (found) return found;
  // 3) Contains either direction
  found = EXERCISE_LIBRARY.find(e => {
    const en = e.name.toLowerCase();
    return en.includes(stripped) || stripped.includes(en);
  });
  return found ?? null;
}
