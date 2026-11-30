import { EXERCISE_LIBRARY, findLibraryItemByName, type ExerciseLibraryItem } from '@/lib/exerciseLibraryData';

/**
 * Suggested swaps for an exercise: the library's listed substitutions first,
 * then other lifts with the same movement pattern and a shared primary muscle.
 */
export function getSubstitutionOptions(exerciseName: string, limit = 8): string[] {
  const item = findLibraryItemByName(exerciseName);
  if (!item) return [];
  const self = item.name.toLowerCase();
  const out: string[] = [];
  const add = (n: string) => {
    const k = n.toLowerCase();
    if (k !== self && !out.some(o => o.toLowerCase() === k)) out.push(n);
  };
  for (const s of item.substitutions || []) {
    const match = findLibraryItemByName(s);
    add(match ? match.name : s);
  }
  if (out.length < limit) {
    const muscles = new Set(item.primaryMuscles.map(m => m.toLowerCase()));
    EXERCISE_LIBRARY.filter((e: ExerciseLibraryItem) =>
      e.modality === item.modality &&
      e.movementPattern === item.movementPattern &&
      e.primaryMuscles.some(m => muscles.has(m.toLowerCase()))
    ).forEach(e => out.length < limit && add(e.name));
  }
  return out.slice(0, limit);
}
