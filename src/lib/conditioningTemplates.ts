// Conditioning mission types and templates for Hybrid Training v1

export type ConditioningType = 'aerobic_base' | 'intervals' | 'chassis';

export interface ConditioningModality {
  id: string;
  name: string;
}

export interface ConditioningTemplate {
  type: ConditioningType;
  title: string;
  subtitle: string;
  duration: string;
  instruction: string;
  structure?: string;
  exercises?: Array<{
    name: string;
    reps: string;
  }>;
  modalities: ConditioningModality[];
}

export const CONDITIONING_TEMPLATES: Record<ConditioningType, ConditioningTemplate> = {
  aerobic_base: {
    type: 'aerobic_base',
    title: 'AEROBIC BASE',
    subtitle: 'Sustained Low-Intensity',
    duration: '20–30 min',
    instruction: 'Sustain a pace where nasal breathing is possible. Finish capable.',
    modalities: [
      { id: 'run', name: 'Run' },
      { id: 'bike', name: 'Bike' },
      { id: 'row', name: 'Row' },
      { id: 'ruck', name: 'Ruck' },
      { id: 'walk', name: 'Brisk Walk' },
    ],
  },
  intervals: {
    type: 'intervals',
    title: 'INTERVALS',
    subtitle: 'High-Intensity Repeats',
    duration: '15–25 min',
    structure: '6–10 rounds: 30s hard / 90s easy',
    instruction: 'Push hard. Fully recover between efforts.',
    modalities: [
      { id: 'run', name: 'Run' },
      { id: 'bike', name: 'Bike' },
      { id: 'row', name: 'Row' },
      { id: 'sled', name: 'Sled' },
      { id: 'assault_bike', name: 'Assault Bike' },
    ],
  },
  chassis: {
    type: 'chassis',
    title: 'CHASSIS / WORK CAPACITY',
    subtitle: 'Circuit Training',
    duration: '20–30 min',
    structure: '4–6 rounds',
    instruction: 'Maintain movement quality. No redlining.',
    exercises: [
      { name: 'KB Swings', reps: '15' },
      { name: 'Push-ups', reps: '15' },
      { name: 'Air Squats', reps: '20' },
      { name: 'Plank', reps: '30s' },
    ],
    modalities: [],
  },
};

// Rotation order for conditioning types
export const CONDITIONING_ROTATION: ConditioningType[] = ['aerobic_base', 'intervals', 'chassis'];

/**
 * Calculate which conditioning type is assigned to a given non-lifting day index
 * @param nonLiftingDays Array of day indices (0-6) that are non-lifting days
 * @param targetDay The day index to get conditioning type for
 * @returns The conditioning type for that day, or null if not a non-lifting day
 */
export function getConditioningTypeForDay(
  nonLiftingDays: number[],
  targetDay: number
): ConditioningType | null {
  const sortedDays = [...nonLiftingDays].sort((a, b) => a - b);
  const position = sortedDays.indexOf(targetDay);
  
  if (position === -1) return null;
  
  return CONDITIONING_ROTATION[position % CONDITIONING_ROTATION.length];
}

/**
 * Get all non-lifting days given the training days
 */
export function getNonLiftingDays(trainingDays: number[]): number[] {
  const allDays = [0, 1, 2, 3, 4, 5, 6];
  return allDays.filter(d => !trainingDays.includes(d));
}
