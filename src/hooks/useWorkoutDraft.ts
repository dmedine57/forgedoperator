import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';

// Types for draft data
export interface SetData {
  setIndex: number;
  weight: string;
  reps: string;
  rpe: number | null;
  isComplete: boolean;
}

export interface ExerciseDraft {
  exerciseId: string;
  exerciseName: string;
  slotKey?: string;
  /** Name of the programmed exercise when the user swapped it */
  originalName?: string;
  sets: SetData[];
}

export interface StrengthDraftState {
  workoutType: 'strength';
  workoutId: string;
  dayIndex: number;
  sessionStarted: boolean;
  completedExercises: string[];
  exercises: ExerciseDraft[];
  sessionRpe: number | null;
  notes: string;
  lastUpdated: number;
}

export interface CardioDraftState {
  workoutType: 'bike' | 'run' | 'conditioning';
  sessionType: string;
  dayIndex: number;
  sessionStarted: boolean;
  durationMin: string;
  distanceMi: string;
  distanceKm?: string;
  timeInput: string;
  rpe: string;
  notes: string;
  lastUpdated: number;
}

export type DraftState = StrengthDraftState | CardioDraftState;

interface UseWorkoutDraftOptions<T extends DraftState> {
  draftKey: string;
  initialState: T;
  debounceMs?: number;
}

interface UseWorkoutDraftReturn<T extends DraftState> {
  draftState: T;
  setDraftState: React.Dispatch<React.SetStateAction<T>>;
  hasDraft: boolean;
  saveDraft: () => void;
  clearDraft: () => void;
  loadDraft: () => T | null;
  showResumeBanner: boolean;
  dismissResumeBanner: () => void;
  resumeDraft: () => void;
  discardDraft: () => void;
}

// Helper to check if Capacitor Preferences is available
async function getCapacitorPreferences() {
  try {
    // Dynamic import to avoid issues when not in Capacitor
    const { Preferences } = await import('@capacitor/preferences');
    return Preferences;
  } catch {
    return null;
  }
}

// Storage abstraction that tries Capacitor first, falls back to localStorage
const storage = {
  async get(key: string): Promise<string | null> {
    try {
      const prefs = await getCapacitorPreferences();
      if (prefs) {
        const { value } = await prefs.get({ key });
        return value;
      }
    } catch {
      // Fall through to localStorage
    }
    return localStorage.getItem(key);
  },

  async set(key: string, value: string): Promise<void> {
    try {
      const prefs = await getCapacitorPreferences();
      if (prefs) {
        await prefs.set({ key, value });
        return;
      }
    } catch {
      // Fall through to localStorage
    }
    localStorage.setItem(key, value);
  },

  async remove(key: string): Promise<void> {
    try {
      const prefs = await getCapacitorPreferences();
      if (prefs) {
        await prefs.remove({ key });
        return;
      }
    } catch {
      // Fall through to localStorage
    }
    localStorage.removeItem(key);
  }
};

// Generate a draft key based on user, date, and workout type
export function generateDraftKey(
  userId: string | undefined,
  dateStr: string,
  workoutType: string,
  dayIndex?: number
): string {
  const userPart = userId || 'anonymous';
  const dayPart = dayIndex !== undefined ? `day${dayIndex}` : '';
  return `forgedop:draft:${userPart}:${dateStr}:${workoutType}${dayPart ? ':' + dayPart : ''}`;
}

// Check if a draft exists for a given key
export async function checkDraftExists(draftKey: string): Promise<boolean> {
  const data = await storage.get(draftKey);
  return data !== null;
}

// Get all draft keys for a user (for Week view indicator)
export async function getUserDraftKeys(userId: string): Promise<string[]> {
  const keys: string[] = [];
  const prefix = `forgedop:draft:${userId}:`;
  
  // Check localStorage for drafts
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix)) {
      keys.push(key);
    }
  }
  
  return keys;
}

export function useWorkoutDraft<T extends DraftState>({
  draftKey,
  initialState,
  debounceMs = 300
}: UseWorkoutDraftOptions<T>): UseWorkoutDraftReturn<T> {
  const { user } = useAuth();
  const [draftState, setDraftState] = useState<T>(initialState);
  const [hasDraft, setHasDraft] = useState(false);
  const [showResumeBanner, setShowResumeBanner] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>('');

  // Load draft from storage
  const loadDraft = useCallback((): T | null => {
    try {
      const data = localStorage.getItem(draftKey);
      if (data) {
        const parsed = JSON.parse(data) as T;
        // Only consider drafts less than 24 hours old
        if (parsed.lastUpdated && Date.now() - parsed.lastUpdated < 24 * 60 * 60 * 1000) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load draft:', e);
    }
    return null;
  }, [draftKey]);

  // Save draft to storage (debounced)
  const saveDraft = useCallback(() => {
    const stateToSave = { ...draftState, lastUpdated: Date.now() };
    const serialized = JSON.stringify(stateToSave);
    
    // Skip if nothing changed
    if (serialized === lastSavedRef.current) return;
    
    lastSavedRef.current = serialized;
    
    try {
      localStorage.setItem(draftKey, serialized);
      setHasDraft(true);
    } catch (e) {
      console.error('Failed to save draft:', e);
    }
  }, [draftKey, draftState]);

  // Clear draft from storage
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(draftKey);
      setHasDraft(false);
      setShowResumeBanner(false);
      lastSavedRef.current = '';
    } catch (e) {
      console.error('Failed to clear draft:', e);
    }
  }, [draftKey]);

  // Resume from draft
  const resumeDraft = useCallback(() => {
    const draft = loadDraft();
    if (draft) {
      setDraftState(draft);
      setShowResumeBanner(false);
    }
  }, [loadDraft]);

  // Discard draft and start fresh
  const discardDraft = useCallback(() => {
    clearDraft();
    setDraftState(initialState);
  }, [clearDraft, initialState]);

  // Dismiss banner without action
  const dismissResumeBanner = useCallback(() => {
    setShowResumeBanner(false);
  }, []);

  // Check for existing draft on mount
  useEffect(() => {
    if (draftLoaded) return;
    
    const draft = loadDraft();
    if (draft) {
      setHasDraft(true);
      // Show resume banner if there's meaningful data
      const hasData = draft.sessionStarted || 
        (draft.workoutType === 'strength' && (draft as StrengthDraftState).exercises.some(e => e.sets.some(s => s.weight || s.reps))) ||
        (draft.workoutType !== 'strength' && ((draft as CardioDraftState).durationMin || (draft as CardioDraftState).timeInput));
      
      if (hasData) {
        setShowResumeBanner(true);
      }
    }
    setDraftLoaded(true);
  }, [draftKey, loadDraft, draftLoaded]);

  // Debounced autosave on state change
  useEffect(() => {
    if (!draftLoaded) return;
    
    // Only save if session has started or there's meaningful input
    const shouldSave = draftState.sessionStarted || 
      (draftState.workoutType === 'strength' && (draftState as StrengthDraftState).exercises.some(e => e.sets.some(s => s.weight || s.reps))) ||
      (draftState.workoutType !== 'strength' && ((draftState as CardioDraftState).durationMin || (draftState as CardioDraftState).timeInput || (draftState as CardioDraftState).notes));
    
    if (!shouldSave) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    debounceTimerRef.current = setTimeout(() => {
      saveDraft();
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [draftState, debounceMs, saveDraft, draftLoaded]);

  // Save on visibility change (app backgrounded)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && draftState.sessionStarted) {
        saveDraft();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [draftState, saveDraft]);

  // Save on beforeunload (page refresh/close)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (draftState.sessionStarted) {
        saveDraft();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [draftState, saveDraft]);

  // Save on unmount
  useEffect(() => {
    return () => {
      if (draftState.sessionStarted) {
        // Sync save on unmount
        const stateToSave = { ...draftState, lastUpdated: Date.now() };
        try {
          localStorage.setItem(draftKey, JSON.stringify(stateToSave));
        } catch (e) {
          console.error('Failed to save draft on unmount:', e);
        }
      }
    };
  }, [draftKey, draftState]);

  return {
    draftState,
    setDraftState,
    hasDraft,
    saveDraft,
    clearDraft,
    loadDraft,
    showResumeBanner,
    dismissResumeBanner,
    resumeDraft,
    discardDraft
  };
}
