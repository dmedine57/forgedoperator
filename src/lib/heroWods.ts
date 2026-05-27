export type HeroWodScoreType = 'time' | 'rounds_reps' | 'reps';

export interface HeroWod {
  key: string;
  name: string;
  category: string;
  description: string;
  scoreType: HeroWodScoreType;
  timeCapMin?: number;
  movements: string[];
}

export const HERO_WOD_CATEGORIES = [
  'Classic',
  'Military / Tactical',
  'Long Endurance',
  'Pure Suffering',
  'First Responder',
  'SEAL / SOF',
] as const;

export const HERO_WODS: HeroWod[] = [
  // ===== Classic / Most Famous =====
  {
    key: 'murph',
    name: 'Murph',
    category: 'Classic',
    description: 'For time. 20 lb vest optional.',
    scoreType: 'time',
    movements: ['1 mile Run', '100 Pull-ups', '200 Push-ups', '300 Air Squats', '1 mile Run'],
  },
  {
    key: 'dt',
    name: 'DT',
    category: 'Classic',
    description: '5 rounds for time at 155/105 lb.',
    scoreType: 'time',
    movements: ['12 Deadlifts', '9 Hang Power Cleans', '6 Push Jerks'],
  },
  {
    key: 'michael',
    name: 'Michael',
    category: 'Classic',
    description: '3 rounds for time.',
    scoreType: 'time',
    movements: ['800 m Run', '50 Back Extensions', '50 Sit-ups'],
  },
  {
    key: 'nate',
    name: 'Nate',
    category: 'Classic',
    description: 'AMRAP in 20 minutes.',
    scoreType: 'rounds_reps',
    timeCapMin: 20,
    movements: ['2 Muscle-ups', '4 Handstand Push-ups', '8 KB Swings (70/53 lb)'],
  },
  {
    key: 'randy',
    name: 'Randy',
    category: 'Classic',
    description: '75 Power Snatches for time at 75/55 lb.',
    scoreType: 'time',
    movements: ['75 Power Snatches (75/55 lb)'],
  },
  {
    key: 'tommy_v',
    name: 'Tommy V',
    category: 'Classic',
    description: '21-15-9 reps for time. Thruster 115/75, weighted pull-up 45/25 lb.',
    scoreType: 'time',
    movements: ['Thrusters (115/75 lb)', 'Weighted Pull-ups (45/25 lb)'],
  },
  {
    key: 'jt',
    name: 'JT',
    category: 'Classic',
    description: '21-15-9 reps for time.',
    scoreType: 'time',
    movements: ['Handstand Push-ups', 'Ring Dips', 'Push-ups'],
  },
  {
    key: 'badger',
    name: 'Badger',
    category: 'Classic',
    description: '3 rounds for time. Squat clean 95/65 lb.',
    scoreType: 'time',
    movements: ['30 Squat Cleans (95/65 lb)', '30 Pull-ups', '800 m Run'],
  },
  {
    key: 'daniel',
    name: 'Daniel',
    category: 'Classic',
    description: 'For time.',
    scoreType: 'time',
    movements: [
      '50 Pull-ups',
      '400 m Run',
      '21 Thrusters (95 lb)',
      '800 m Run',
      '21 Thrusters (95 lb)',
      '400 m Run',
      '50 Pull-ups',
    ],
  },
  {
    key: 'whitten',
    name: 'Whitten',
    category: 'Classic',
    description: '5 rounds for time. KB 70/53 lb, box 24/20 in, wall ball 20/14 lb.',
    scoreType: 'time',
    movements: ['22 KB Swings', '22 Box Jumps', '400 m Run', '22 Burpees', '22 Wall Balls'],
  },

  // ===== Military / Tactical =====
  {
    key: 'clovis',
    name: 'Clovis',
    category: 'Military / Tactical',
    description: 'For time.',
    scoreType: 'time',
    movements: ['10 mile Run', '150 Burpee Pull-ups'],
  },
  {
    key: 'holleyman',
    name: 'Holleyman',
    category: 'Military / Tactical',
    description: '30 rounds for time. Power clean 225/155 lb.',
    scoreType: 'time',
    movements: ['5 Wall Balls (20/14 lb)', '3 Handstand Push-ups', '1 Power Clean (225/155 lb)'],
  },
  {
    key: 'manion',
    name: 'Manion',
    category: 'Military / Tactical',
    description: '7 rounds for time. Back squat 135/95 lb.',
    scoreType: 'time',
    movements: ['400 m Run', '29 Back Squats (135/95 lb)'],
  },
  {
    key: 'mcghee',
    name: 'McGhee',
    category: 'Military / Tactical',
    description: 'AMRAP in 30 minutes. Deadlift 275/185 lb, box 24/20 in.',
    scoreType: 'rounds_reps',
    timeCapMin: 30,
    movements: ['5 Deadlifts', '13 Push-ups', '9 Box Jumps'],
  },
  {
    key: 'wittman',
    name: 'Wittman',
    category: 'Military / Tactical',
    description: '7 rounds for time. KB 53/35 lb, power clean 95/65 lb.',
    scoreType: 'time',
    movements: ['15 KB Swings', '15 Power Cleans', '15 Box Jumps'],
  },
  {
    key: 'bull',
    name: 'Bull',
    category: 'Military / Tactical',
    description: '2 rounds for time. OHS 135/95 lb.',
    scoreType: 'time',
    movements: ['200 Double-unders', '50 Overhead Squats', '50 Pull-ups', '1 mile Run'],
  },
  {
    key: 'glen',
    name: 'Glen',
    category: 'Military / Tactical',
    description: 'For time. Clean & jerk 135/95 lb.',
    scoreType: 'time',
    movements: ['30 Clean & Jerks', '1 mile Run', '10 Rope Climbs', '100 Burpees'],
  },
  {
    key: 'luce',
    name: 'Luce',
    category: 'Military / Tactical',
    description: 'For time. Wear a 20/14 lb vest.',
    scoreType: 'time',
    movements: ['1 mile Run', '100 Pull-ups', '100 Push-ups', '100 Lunges', '100 Air Squats', '1 mile Run'],
  },
  {
    key: 'morrison',
    name: 'Morrison',
    category: 'Military / Tactical',
    description: '50-40-30-20-10 reps for time. Wall ball 20/14 lb, KB 53/35 lb.',
    scoreType: 'time',
    movements: ['Wall Balls', 'Box Jumps', 'KB Swings'],
  },
  {
    key: 'jag28',
    name: 'Jag 28',
    category: 'Military / Tactical',
    description: 'AMRAP in 28 minutes.',
    scoreType: 'rounds_reps',
    timeCapMin: 28,
    movements: ['28 KB Swings (53/35 lb)', '28 Push-ups', '28 Pull-ups', '28 Walking Lunges'],
  },

  // ===== Long Endurance =====
  {
    key: 'chad',
    name: 'Chad',
    category: 'Long Endurance',
    description: '1000 Box Step-ups for time wearing ruck/vest.',
    scoreType: 'time',
    movements: ['1000 Box Step-ups (20 in, 45 lb ruck/vest)'],
  },
  {
    key: 'the_seven',
    name: 'The Seven',
    category: 'Long Endurance',
    description: '7 rounds for time. HSPU, thrusters 135/95, deadlifts 245/165, KB 70/53.',
    scoreType: 'time',
    movements: [
      '7 Handstand Push-ups',
      '7 Thrusters',
      '7 Knees-to-Elbows',
      '7 Deadlifts',
      '7 Burpees',
      '7 KB Swings',
      '7 Pull-ups',
    ],
  },
  {
    key: 'hammer',
    name: 'Hammer',
    category: 'Long Endurance',
    description: '5 rounds for time. 90 sec rest between rounds.',
    scoreType: 'time',
    movements: [
      '5 Power Cleans (135 lb)',
      '10 Front Squats (135 lb)',
      '5 Jerks (135 lb)',
      '20 Pull-ups',
    ],
  },
  {
    key: 'roy',
    name: 'Roy',
    category: 'Long Endurance',
    description: '5 rounds for time. Deadlift 225/155 lb, box 24/20 in.',
    scoreType: 'time',
    movements: ['15 Deadlifts', '20 Box Jumps', '25 Pull-ups'],
  },
  {
    key: 'small',
    name: 'Small',
    category: 'Long Endurance',
    description: '3 rounds for time.',
    scoreType: 'time',
    movements: ['1000 m Row', '50 Burpees', '50 Box Jumps (24/20 in)', '800 m Run'],
  },

  // ===== Pure Suffering / Mental Toughness =====
  {
    key: 'nutts',
    name: 'Nutts',
    category: 'Pure Suffering',
    description: 'For time. Deadlift 250/175, box 30/24 in, wall ball 20/14, plate 45/25 lb.',
    scoreType: 'time',
    movements: [
      '10 Handstand Push-ups',
      '15 Deadlifts',
      '25 Box Jumps',
      '50 Pull-ups',
      '100 Wall Balls',
      '200 Double-unders',
      '400 m Run with Plate',
    ],
  },
  {
    key: 'kalsu',
    name: 'Kalsu',
    category: 'Pure Suffering',
    description: '100 Thrusters (135/95 lb) for time. EMOM 5 burpees before continuing.',
    scoreType: 'time',
    movements: ['100 Thrusters (135/95 lb)', 'EMOM: 5 Burpees'],
  },
  {
    key: 'jason',
    name: 'Jason',
    category: 'Pure Suffering',
    description: 'For time.',
    scoreType: 'time',
    movements: [
      '100 Squats',
      '5 Muscle-ups',
      '75 Squats',
      '10 Muscle-ups',
      '50 Squats',
      '15 Muscle-ups',
      '25 Squats',
      '20 Muscle-ups',
    ],
  },
  {
    key: 'donny',
    name: 'Donny',
    category: 'Pure Suffering',
    description: '21-15-9-9-15-21 reps for time. DL 225/155, bench 165/115, back squat 225/155.',
    scoreType: 'time',
    movements: ['Deadlifts', 'Bench Press', 'Back Squats'],
  },
  {
    key: 'rj',
    name: 'RJ',
    category: 'Pure Suffering',
    description: '5 rounds for time.',
    scoreType: 'time',
    movements: ['800 m Run', '5 Rope Climbs (15 ft)', '50 Push-ups'],
  },

  // ===== First Responder =====
  {
    key: 'garrett',
    name: 'Garrett',
    category: 'First Responder',
    description: '3 rounds for time.',
    scoreType: 'time',
    movements: ['75 Squats', '25 Ring Handstand Push-ups', '25 L-Pull-ups'],
  },
  {
    key: 'erin',
    name: 'Erin',
    category: 'First Responder',
    description: '5 rounds for time. DB 40/25 lb each.',
    scoreType: 'time',
    movements: ['15 DB Split Cleans', '21 Pull-ups'],
  },
  {
    key: 'tyler',
    name: 'Tyler',
    category: 'First Responder',
    description: '5 rounds for time. SDHP 95/65 lb.',
    scoreType: 'time',
    movements: ['7 Muscle-ups', '21 Sumo Deadlift High Pulls'],
  },
  {
    key: 'the_chief',
    name: 'The Chief',
    category: 'First Responder',
    description: '5 cycles of AMRAP 3, 1 min rest between. Power clean 135/95 lb. Score = total rounds + reps.',
    scoreType: 'rounds_reps',
    timeCapMin: 19,
    movements: ['3 Power Cleans', '6 Push-ups', '9 Squats'],
  },

  // ===== Navy SEAL / SOF Favorites =====
  {
    key: 'josh',
    name: 'Josh',
    category: 'SEAL / SOF',
    description: 'For time. OHS 95/65 lb.',
    scoreType: 'time',
    movements: [
      '21 Overhead Squats',
      '42 Pull-ups',
      '15 Overhead Squats',
      '30 Pull-ups',
      '9 Overhead Squats',
      '18 Pull-ups',
    ],
  },
  {
    key: 'arnie',
    name: 'Arnie',
    category: 'SEAL / SOF',
    description: 'With single 2 pood (70/53 lb) KB, for time.',
    scoreType: 'time',
    movements: [
      '21 Turkish Get-ups (R)',
      '50 KB Swings',
      '21 Overhead Squats (L)',
      '50 KB Swings',
      '21 Overhead Squats (R)',
      '50 KB Swings',
      '21 Turkish Get-ups (L)',
    ],
  },
  {
    key: 'pk',
    name: 'PK',
    category: 'SEAL / SOF',
    description: '5 rounds for time. Deadlift 225/155, KB 53/35, box 24/20.',
    scoreType: 'time',
    movements: ['10 Deadlifts', '10 Box Jumps', '10 KB Swings', '400 m Run'],
  },
  {
    key: 'dork',
    name: 'Dork',
    category: 'SEAL / SOF',
    description: '6 rounds for time. Squat clean 155/105 lb.',
    scoreType: 'time',
    movements: ['60 Double-unders', '30 Toes-to-Bar', '15 Squat Cleans'],
  },
];

export function getHeroWod(key: string): HeroWod | undefined {
  return HERO_WODS.find((w) => w.key === key);
}

export function getHeroWodsByCategory(category: string): HeroWod[] {
  return HERO_WODS.filter((w) => w.category === category);
}

export function formatTime(seconds: number | null | undefined): string {
  if (!seconds && seconds !== 0) return '--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
