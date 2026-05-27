export type HeroWodScoreType = 'time' | 'rounds_reps' | 'reps';

export interface HeroWod {
  key: string;
  name: string;
  description: string;
  scoreType: HeroWodScoreType;
  timeCapMin?: number;
  movements: string[];
}

export const HERO_WODS: HeroWod[] = [
  {
    key: 'murph',
    name: 'Murph',
    description: 'For time. Wear a 20/14 lb vest if you have one.',
    scoreType: 'time',
    timeCapMin: 60,
    movements: ['1 mile Run', '100 Pull-ups', '200 Push-ups', '300 Air Squats', '1 mile Run'],
  },
  {
    key: 'dt',
    name: 'DT',
    description: '5 rounds for time at 155/105 lb.',
    scoreType: 'time',
    movements: ['12 Deadlifts', '9 Hang Power Cleans', '6 Push Jerks'],
  },
  {
    key: 'fran',
    name: 'Fran',
    description: '21-15-9 reps for time. Thruster 95/65 lb.',
    scoreType: 'time',
    movements: ['Thrusters', 'Pull-ups'],
  },
  {
    key: 'cindy',
    name: 'Cindy',
    description: 'AMRAP in 20 minutes.',
    scoreType: 'rounds_reps',
    timeCapMin: 20,
    movements: ['5 Pull-ups', '10 Push-ups', '15 Air Squats'],
  },
  {
    key: 'helen',
    name: 'Helen',
    description: '3 rounds for time.',
    scoreType: 'time',
    movements: ['400 m Run', '21 KB Swings (53/35 lb)', '12 Pull-ups'],
  },
  {
    key: 'jackie',
    name: 'Jackie',
    description: 'For time.',
    scoreType: 'time',
    movements: ['1000 m Row', '50 Thrusters (45/35 lb)', '30 Pull-ups'],
  },
  {
    key: 'kelly',
    name: 'Kelly',
    description: '5 rounds for time.',
    scoreType: 'time',
    movements: ['400 m Run', '30 Box Jumps (24/20 in)', '30 Wall Balls (20/14 lb)'],
  },
  {
    key: 'angie',
    name: 'Angie',
    description: 'For time. Complete all reps of each before moving on.',
    scoreType: 'time',
    movements: ['100 Pull-ups', '100 Push-ups', '100 Sit-ups', '100 Air Squats'],
  },
  {
    key: 'chelsea',
    name: 'Chelsea',
    description: 'EMOM for 30 minutes.',
    scoreType: 'rounds_reps',
    timeCapMin: 30,
    movements: ['5 Pull-ups', '10 Push-ups', '15 Air Squats'],
  },
  {
    key: 'grace',
    name: 'Grace',
    description: '30 Clean & Jerks for time at 135/95 lb.',
    scoreType: 'time',
    movements: ['30 Clean & Jerks (135/95 lb)'],
  },
  {
    key: 'isabel',
    name: 'Isabel',
    description: '30 Snatches for time at 135/95 lb.',
    scoreType: 'time',
    movements: ['30 Snatches (135/95 lb)'],
  },
  {
    key: 'diane',
    name: 'Diane',
    description: '21-15-9 reps for time.',
    scoreType: 'time',
    movements: ['Deadlifts (225/155 lb)', 'Handstand Push-ups'],
  },
  {
    key: 'elizabeth',
    name: 'Elizabeth',
    description: '21-15-9 reps for time.',
    scoreType: 'time',
    movements: ['Cleans (135/95 lb)', 'Ring Dips'],
  },
  {
    key: 'karen',
    name: 'Karen',
    description: '150 Wall Balls for time (20/14 lb).',
    scoreType: 'time',
    movements: ['150 Wall Balls (20/14 lb)'],
  },
  {
    key: 'nancy',
    name: 'Nancy',
    description: '5 rounds for time.',
    scoreType: 'time',
    movements: ['400 m Run', '15 Overhead Squats (95/65 lb)'],
  },
  {
    key: 'mary',
    name: 'Mary',
    description: 'AMRAP in 20 minutes.',
    scoreType: 'rounds_reps',
    timeCapMin: 20,
    movements: ['5 Handstand Push-ups', '10 Pistols (alternating)', '15 Pull-ups'],
  },
];

export function getHeroWod(key: string): HeroWod | undefined {
  return HERO_WODS.find((w) => w.key === key);
}

export function formatTime(seconds: number | null | undefined): string {
  if (!seconds && seconds !== 0) return '--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
