import { useState, useEffect, useCallback, useRef } from 'react';
import { preloadCountdownVoice, playCountdownClip } from '@/lib/countdownVoice';

// Rest presets in seconds
export const REST_PRESETS = [45, 60, 90, 120, 150, 180] as const;
export type RestPreset = typeof REST_PRESETS[number];

// Exercise classification for default rest times
type ExerciseCategory = 'compound' | 'secondary' | 'accessory';

const COMPOUND_KEYWORDS = ['squat', 'deadlift', 'bench', 'overhead', 'press', 'row', 'pull-up', 'pullup', 'clean', 'barbell'];
const SECONDARY_KEYWORDS = ['lunge', 'split squat', 'rdl', 'hip thrust', 'leg press', 'pulldown', 'lat pull', 'incline'];

export function classifyExercise(exerciseName: string): ExerciseCategory {
  const name = exerciseName.toLowerCase();
  
  // Check for compound movements first
  for (const keyword of COMPOUND_KEYWORDS) {
    if (name.includes(keyword)) {
      return 'compound';
    }
  }
  
  // Check for secondary compound movements
  for (const keyword of SECONDARY_KEYWORDS) {
    if (name.includes(keyword)) {
      return 'secondary';
    }
  }
  
  // Default to accessory
  return 'accessory';
}

export function getDefaultRestDuration(exerciseName: string): number {
  const category = classifyExercise(exerciseName);
  switch (category) {
    case 'compound':
      return 120; // 2:00
    case 'secondary':
      return 90; // 1:30
    case 'accessory':
    default:
      return 60; // 1:00
  }
}

// Storage keys
const REST_PREF_KEY = 'rest_timer_preferences';
const REST_STATE_KEY_PREFIX = 'rest_timer_state_';

interface RestTimerState {
  isRunning: boolean;
  startedAt: number | null;
  targetDuration: number;
  exerciseId: string;
}

interface UseRestTimerOptions {
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  onComplete?: () => void;
}

interface UseRestTimerReturn {
  // State
  isRunning: boolean;
  isComplete: boolean;
  remainingSeconds: number;
  targetDuration: number;
  progress: number; // 0-100
  displayTime: string;
  
  // Controls
  start: () => void;
  addTime: (seconds: number) => void;
  skip: () => void;
  reset: () => void;
  setRestDuration: (seconds: number) => void;
  
  // Audio
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

// Simple beep using Web Audio API
const playBeep = (frequency: number = 800, duration: number = 150) => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
  } catch (e) {
    // Audio not available, fail silently
  }
};

const playRestCompleteBeep = () => {
  playBeep(660, 150);
  setTimeout(() => playBeep(880, 200), 180);
};

const formatTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export function useRestTimer({
  sessionId,
  exerciseId,
  exerciseName,
  onComplete,
}: UseRestTimerOptions): UseRestTimerReturn {
  const stateKey = `${REST_STATE_KEY_PREFIX}${sessionId}_${exerciseId}`;
  
  // Load saved rest preference for this exercise
  const loadRestPreference = useCallback((): number => {
    try {
      const prefs = localStorage.getItem(REST_PREF_KEY);
      if (prefs) {
        const parsed = JSON.parse(prefs);
        if (parsed[exerciseName]) {
          return parsed[exerciseName];
        }
      }
    } catch (e) {
      // Ignore
    }
    return getDefaultRestDuration(exerciseName);
  }, [exerciseName]);
  
  // Load persisted timer state
  const loadPersistedState = useCallback((): RestTimerState | null => {
    try {
      const stored = localStorage.getItem(stateKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Only valid for 10 minutes
        if (Date.now() - (parsed.startedAt || 0) < 10 * 60 * 1000) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore
    }
    return null;
  }, [stateKey]);
  
  const persistedState = loadPersistedState();
  const defaultDuration = loadRestPreference();
  
  const [targetDuration, setTargetDuration] = useState<number>(
    persistedState?.targetDuration || defaultDuration
  );
  const [isRunning, setIsRunning] = useState<boolean>(persistedState?.isRunning || false);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(targetDuration);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  const startedAtRef = useRef<number | null>(persistedState?.startedAt || null);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpokenRef = useRef<number | null>(null);
  
  const progress = targetDuration > 0 
    ? Math.min(100, ((targetDuration - remainingSeconds) / targetDuration) * 100)
    : 0;
  
  const displayTime = formatTime(remainingSeconds);
  
  // Save rest preference
  const saveRestPreference = useCallback((duration: number) => {
    try {
      const prefs = JSON.parse(localStorage.getItem(REST_PREF_KEY) || '{}');
      prefs[exerciseName] = duration;
      localStorage.setItem(REST_PREF_KEY, JSON.stringify(prefs));
    } catch (e) {
      // Ignore
    }
  }, [exerciseName]);
  
  // Persist timer state
  const persistState = useCallback(() => {
    if (isRunning && startedAtRef.current) {
      try {
        localStorage.setItem(stateKey, JSON.stringify({
          isRunning,
          startedAt: startedAtRef.current,
          targetDuration,
          exerciseId,
        }));
      } catch (e) {
        // Ignore
      }
    } else {
      try {
        localStorage.removeItem(stateKey);
      } catch (e) {
        // Ignore
      }
    }
  }, [stateKey, isRunning, targetDuration, exerciseId]);
  
  // Timer tick
  const tick = useCallback(() => {
    if (!startedAtRef.current) return;
    
    const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
    const remaining = Math.max(0, targetDuration - elapsed);
    setRemainingSeconds(remaining);

    // Voice countdown: speak each second transition through 3, 2, 1, then GO at 0.
    if (soundEnabled && remaining <= 3 && remaining !== lastSpokenRef.current) {
      lastSpokenRef.current = remaining;
      if (remaining === 3) playCountdownClip('three');
      else if (remaining === 2) playCountdownClip('two');
      else if (remaining === 1) playCountdownClip('one');
      else if (remaining === 0) playCountdownClip('go');
    }
    
    if (remaining === 0) {
      setIsComplete(true);
      setIsRunning(false);
      onComplete?.();
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      startedAtRef.current = null;
    }
  }, [targetDuration, soundEnabled, onComplete]);
  
  // Start timer
  const start = useCallback(() => {
    setIsComplete(false);
    setRemainingSeconds(targetDuration);
    startedAtRef.current = Date.now();
    lastSpokenRef.current = null;
    setIsRunning(true);
    // Kick off voice preload — runs in background, harmless if disabled
    if (soundEnabled) void preloadCountdownVoice();
    intervalRef.current = setInterval(tick, 100);
  }, [targetDuration, tick, soundEnabled]);
  
  // Add time
  const addTime = useCallback((seconds: number) => {
    if (!isRunning || !startedAtRef.current) return;
    
    // Extend the target duration
    const newTarget = targetDuration + seconds;
    setTargetDuration(newTarget);
    
    // Recalculate remaining
    const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
    setRemainingSeconds(Math.max(0, newTarget - elapsed));
  }, [isRunning, targetDuration]);
  
  // Skip (stop immediately)
  const skip = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startedAtRef.current = null;
    setIsRunning(false);
    setIsComplete(false);
    setRemainingSeconds(targetDuration);
    
    try {
      localStorage.removeItem(stateKey);
    } catch (e) {
      // Ignore
    }
  }, [stateKey, targetDuration]);
  
  // Reset
  const reset = useCallback(() => {
    skip();
    const defaultDur = loadRestPreference();
    setTargetDuration(defaultDur);
    setRemainingSeconds(defaultDur);
  }, [skip, loadRestPreference]);
  
  // Set rest duration
  const setRestDuration = useCallback((seconds: number) => {
    setTargetDuration(seconds);
    setRemainingSeconds(seconds);
    saveRestPreference(seconds);
  }, [saveRestPreference]);
  
  // Persist state on changes
  useEffect(() => {
    persistState();
  }, [isRunning, targetDuration, persistState]);
  
  // Resume if was running
  useEffect(() => {
    if (persistedState?.isRunning && persistedState.startedAt) {
      const elapsed = Math.floor((Date.now() - persistedState.startedAt) / 1000);
      const remaining = Math.max(0, persistedState.targetDuration - elapsed);
      
      if (remaining > 0) {
        startedAtRef.current = persistedState.startedAt;
        setRemainingSeconds(remaining);
        setIsRunning(true);
        intervalRef.current = setInterval(tick, 100);
      } else {
        // Timer would have completed
        setIsComplete(true);
        setIsRunning(false);
        setRemainingSeconds(0);
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  
  // Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
  
  return {
    isRunning,
    isComplete,
    remainingSeconds,
    targetDuration,
    progress,
    displayTime,
    start,
    addTime,
    skip,
    reset,
    setRestDuration,
    soundEnabled,
    setSoundEnabled,
  };
}

// Global active rest timer state for floating timer
let activeRestTimer: {
  exerciseName: string;
  remainingSeconds: number;
  isRunning: boolean;
  onSkip: () => void;
} | null = null;

const listeners: Set<() => void> = new Set();

export function setActiveRestTimer(timer: typeof activeRestTimer) {
  activeRestTimer = timer;
  listeners.forEach(l => l());
}

export function getActiveRestTimer() {
  return activeRestTimer;
}

export function subscribeToActiveRestTimer(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
