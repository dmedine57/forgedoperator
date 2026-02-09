export interface EventLeg {
  modality: 'swim' | 'bike' | 'run';
  label: string;
  distance: string;
}

export interface EventDefinition {
  key: string;
  name: string;
  category: 'running' | 'cycling' | 'swimming' | 'triathlon';
  legs: EventLeg[];
  /** If true, the event has multiple legs and we collect split times */
  isMultiLeg: boolean;
}

export const EVENT_DEFINITIONS: EventDefinition[] = [
  // Running
  { key: '1mi', name: '1 Mile', category: 'running', isMultiLeg: false, legs: [{ modality: 'run', label: '1 Mile', distance: '1 mi' }] },
  { key: '5k', name: '5K', category: 'running', isMultiLeg: false, legs: [{ modality: 'run', label: '5K', distance: '3.1 mi' }] },
  { key: '10k', name: '10K', category: 'running', isMultiLeg: false, legs: [{ modality: 'run', label: '10K', distance: '6.2 mi' }] },
  { key: 'half_marathon', name: 'Half Marathon', category: 'running', isMultiLeg: false, legs: [{ modality: 'run', label: 'Half Marathon', distance: '13.1 mi' }] },
  { key: 'marathon', name: 'Marathon', category: 'running', isMultiLeg: false, legs: [{ modality: 'run', label: 'Marathon', distance: '26.2 mi' }] },

  // Cycling
  { key: 'bike_20mi', name: '20 Mile Ride', category: 'cycling', isMultiLeg: false, legs: [{ modality: 'bike', label: '20 Mile', distance: '20 mi' }] },
  { key: 'bike_40mi', name: '40 Mile Ride', category: 'cycling', isMultiLeg: false, legs: [{ modality: 'bike', label: '40 Mile', distance: '40 mi' }] },
  { key: 'century', name: 'Century (100 mi)', category: 'cycling', isMultiLeg: false, legs: [{ modality: 'bike', label: 'Century', distance: '100 mi' }] },

  // Swimming
  { key: 'swim_400m', name: '400m Swim', category: 'swimming', isMultiLeg: false, legs: [{ modality: 'swim', label: '400m', distance: '400 m' }] },
  { key: 'swim_800m', name: '800m Swim', category: 'swimming', isMultiLeg: false, legs: [{ modality: 'swim', label: '800m', distance: '800 m' }] },
  { key: 'swim_1500m', name: '1500m Swim', category: 'swimming', isMultiLeg: false, legs: [{ modality: 'swim', label: '1500m', distance: '1500 m' }] },
  { key: 'swim_1mi', name: '1 Mile Swim', category: 'swimming', isMultiLeg: false, legs: [{ modality: 'swim', label: '1 Mile', distance: '1609 m' }] },

  // Triathlons
  {
    key: 'sprint_tri',
    name: 'Sprint Triathlon',
    category: 'triathlon',
    isMultiLeg: true,
    legs: [
      { modality: 'swim', label: 'Swim', distance: '800 m' },
      { modality: 'bike', label: 'Bike', distance: '17 mi' },
      { modality: 'run', label: 'Run', distance: '5K (3.1 mi)' },
    ],
  },
  {
    key: 'daytona_tri',
    name: 'Daytona Triathlon',
    category: 'triathlon',
    isMultiLeg: true,
    legs: [
      { modality: 'swim', label: 'Swim', distance: '1 mi' },
      { modality: 'bike', label: 'Bike', distance: '35 mi' },
      { modality: 'run', label: 'Run', distance: '9 mi' },
    ],
  },
];

export function getEventByKey(key: string): EventDefinition | undefined {
  return EVENT_DEFINITIONS.find(e => e.key === key);
}

export function getEventsByCategory(category: EventDefinition['category']): EventDefinition[] {
  return EVENT_DEFINITIONS.filter(e => e.category === category);
}

/** Format seconds to hh:mm:ss or mm:ss */
export function formatEventTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Parse mm:ss or hh:mm:ss string to total seconds */
export function parseTimeToSeconds(timeStr: string): number | null {
  const parts = timeStr.split(':').map(Number);
  if (parts.some(isNaN)) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}
