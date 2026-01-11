/**
 * Exercise Library Data
 * Static definitions for all exercises used across lifting and CrossFit programs
 */

export type ExerciseModality = 'lift' | 'crossfit' | 'run' | 'bike';
export type MovementPattern = 'squat' | 'hinge' | 'push' | 'pull' | 'carry' | 'core' | 'monostructural' | 'olympic' | 'gymnastics' | 'accessory';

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
