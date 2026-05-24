import { useState, useEffect, useCallback, useRef } from 'react';

export type TimerType = 'amrap' | 'for_time' | 'intervals' | 'emom' | null;
export type TimerState = 'idle' | 'running' | 'paused' | 'work' | 'rest' | 'complete';

export interface TimerConfig {
  timer_type: TimerType;
  duration_sec?: number; // AMRAP total seconds, EMOM total seconds
  interval_work_sec?: number; // Intervals work duration
  interval_rest_sec?: number; // Intervals rest duration  
  interval_rounds?: number; // Intervals total rounds
  emom_minutes?: number; // EMOM interval length (default 60)
  emom_total_minutes?: number; // EMOM total duration
}

export interface TimerResult {
  elapsed_sec: number;
  completed: boolean;
  rounds?: number;
  reps?: number;
}

interface UseWorkoutTimerOptions {
  sessionId: string;
  config: TimerConfig | null;
  onComplete?: (result: TimerResult) => void;
}

interface UseWorkoutTimerReturn {
  // State
  timerState: TimerState;
  elapsedSeconds: number;
  remainingSeconds: number;
  displayTime: string;
  currentRound: number;
  totalRounds: number;
  isWorkPhase: boolean;
  phaseLabel: string;
  progress: number; // 0-100
  
  // Controls
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  finish: () => TimerResult;
  
  // Audio
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  
  // Config
  timerType: TimerType;
  hasTimer: boolean;
}

const STORAGE_KEY_PREFIX = 'workout_timer_';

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
    console.log('Audio not available');
  }
};

const playStartBeep = () => playBeep(880, 200);
const playTransitionBeep = () => playBeep(660, 150);
const playCompleteBeep = () => {
  playBeep(880, 150);
  setTimeout(() => playBeep(1100, 150), 200);
  setTimeout(() => playBeep(1320, 300), 400);
};

const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export function useWorkoutTimer({ 
  sessionId, 
  config, 
  onComplete 
}: UseWorkoutTimerOptions): UseWorkoutTimerReturn {
  const storageKey = `${STORAGE_KEY_PREFIX}${sessionId}`;
  
  // Load persisted state
  const loadPersistedState = useCallback(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Check if the stored state is still valid (within 24 hours)
        if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
          return parsed;
        }
      }
    } catch (e) {
      console.log('Failed to load timer state');
    }
    return null;
  }, [storageKey]);
  
  const persistedState = loadPersistedState();
  
  const [timerState, setTimerState] = useState<TimerState>(persistedState?.timerState || 'idle');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(persistedState?.elapsedSeconds || 0);
  const [currentRound, setCurrentRound] = useState<number>(persistedState?.currentRound || 1);
  const [isWorkPhase, setIsWorkPhase] = useState<boolean>(persistedState?.isWorkPhase ?? true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(persistedState?.soundEnabled ?? true);
  
  // Use refs for values that need to persist across renders without causing re-renders
  const startTimeRef = useRef<number | null>(persistedState?.startTime || null);
  const pausedAtRef = useRef<number>(persistedState?.pausedAt || 0);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBeepRef = useRef<number>(0);
  
  const timerType = config?.timer_type || null;
  const hasTimer = timerType !== null;
  
  // Calculate total duration and rounds based on timer type
  const getTotalDuration = useCallback((): number => {
    if (!config) return 0;
    switch (config.timer_type) {
      case 'amrap':
        return config.duration_sec || 0;
      case 'emom':
        return (config.emom_total_minutes || 0) * 60;
      case 'intervals':
        const workTime = config.interval_work_sec || 60;
        const restTime = config.interval_rest_sec || 60;
        const rounds = config.interval_rounds || 1;
        return (workTime + restTime) * rounds;
      case 'for_time':
        return config.duration_sec || 3600; // Default 1 hour max
      default:
        return 0;
    }
  }, [config]);
  
  const getTotalRounds = useCallback((): number => {
    if (!config) return 1;
    switch (config.timer_type) {
      case 'intervals':
        return config.interval_rounds || 1;
      case 'emom':
        const intervalLen = config.emom_minutes || 1;
        return Math.ceil((config.emom_total_minutes || 0) / intervalLen);
      default:
        return 1;
    }
  }, [config]);
  
  const totalDuration = getTotalDuration();
  const totalRounds = getTotalRounds();
  
  // Calculate remaining time
  const remainingSeconds = timerType === 'for_time' 
    ? elapsedSeconds 
    : Math.max(0, totalDuration - elapsedSeconds);
  
  // Calculate display time based on timer type
  const displayTime = timerType === 'for_time' || timerType === null
    ? formatTime(elapsedSeconds)
    : formatTime(remainingSeconds);
  
  // Calculate progress (0-100)
  const progress = totalDuration > 0 
    ? Math.min(100, (elapsedSeconds / totalDuration) * 100) 
    : 0;
  
  // Get phase label
  const getPhaseLabel = useCallback((): string => {
    switch (timerType) {
      case 'amrap':
        if (timerState === 'complete') return 'TIME';
        return 'AMRAP';
      case 'for_time':
        if (timerState === 'complete') return 'FINISHED';
        return 'FOR TIME';
      case 'intervals':
        if (timerState === 'complete') return 'COMPLETE';
        return isWorkPhase ? 'WORK' : 'REST';
      case 'emom':
        if (timerState === 'complete') return 'COMPLETE';
        return `MINUTE ${currentRound} OF ${totalRounds}`;
      default:
        return 'TIMER';
    }
  }, [timerType, timerState, isWorkPhase, currentRound, totalRounds]);
  
  // Persist state
  const persistState = useCallback(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        timerState,
        elapsedSeconds,
        currentRound,
        isWorkPhase,
        soundEnabled,
        startTime: startTimeRef.current,
        pausedAt: pausedAtRef.current,
        timestamp: Date.now(),
      }));
    } catch (e) {
      console.log('Failed to persist timer state');
    }
  }, [storageKey, timerState, elapsedSeconds, currentRound, isWorkPhase, soundEnabled]);
  
  // Timer tick logic
  const tick = useCallback(() => {
    if (!startTimeRef.current) return;
    
    const now = Date.now();
    const elapsed = Math.floor((now - startTimeRef.current) / 1000);
    setElapsedSeconds(elapsed);
    
    // Handle interval/EMOM phase transitions
    if (config?.timer_type === 'intervals' && config.interval_work_sec && config.interval_rest_sec) {
      const cycleLength = config.interval_work_sec + config.interval_rest_sec;
      const positionInCycle = elapsed % cycleLength;
      const newIsWorkPhase = positionInCycle < config.interval_work_sec;
      const newRound = Math.floor(elapsed / cycleLength) + 1;
      
      // Check for phase transition
      if (newIsWorkPhase !== isWorkPhase && soundEnabled && now - lastBeepRef.current > 500) {
        playTransitionBeep();
        lastBeepRef.current = now;
      }
      
      setIsWorkPhase(newIsWorkPhase);
      setCurrentRound(Math.min(newRound, totalRounds));
    }
    
    if (config?.timer_type === 'emom' && config.emom_minutes) {
      const intervalLength = config.emom_minutes * 60;
      const newRound = Math.floor(elapsed / intervalLength) + 1;
      
      // Check for minute transition
      if (newRound !== currentRound && soundEnabled && now - lastBeepRef.current > 500) {
        playTransitionBeep();
        lastBeepRef.current = now;
      }
      
      setCurrentRound(Math.min(newRound, totalRounds));
    }
    
    // Check for completion
    if (timerType !== 'for_time' && elapsed >= totalDuration && totalDuration > 0) {
      setTimerState('complete');
      if (soundEnabled) playCompleteBeep();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      onComplete?.({ elapsed_sec: elapsed, completed: true, rounds: currentRound });
    }
  }, [config, isWorkPhase, currentRound, totalRounds, totalDuration, timerType, soundEnabled, onComplete]);
  
  // Start timer
  const start = useCallback(() => {
    if (soundEnabled) playStartBeep();
    startTimeRef.current = Date.now();
    pausedAtRef.current = 0;
    setElapsedSeconds(0);
    setCurrentRound(1);
    setIsWorkPhase(true);
    setTimerState(timerType === 'intervals' ? 'work' : 'running');
    
    intervalRef.current = setInterval(tick, 100);
  }, [timerType, soundEnabled, tick]);
  
  // Pause timer
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    pausedAtRef.current = elapsedSeconds;
    setTimerState('paused');
  }, [elapsedSeconds]);
  
  // Resume timer
  const resume = useCallback(() => {
    const now = Date.now();
    // Adjust start time to account for paused duration
    startTimeRef.current = now - (pausedAtRef.current * 1000);
    setTimerState(timerType === 'intervals' ? (isWorkPhase ? 'work' : 'rest') : 'running');
    
    intervalRef.current = setInterval(tick, 100);
  }, [timerType, isWorkPhase, tick]);
  
  // Reset timer
  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    pausedAtRef.current = 0;
    setElapsedSeconds(0);
    setCurrentRound(1);
    setIsWorkPhase(true);
    setTimerState('idle');
    
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {
      console.log('Failed to clear timer state');
    }
  }, [storageKey]);
  
  // Finish timer (for "For Time" workouts)
  const finish = useCallback((): TimerResult => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (soundEnabled) playCompleteBeep();
    setTimerState('complete');
    
    const result: TimerResult = {
      elapsed_sec: elapsedSeconds,
      completed: true,
      rounds: currentRound,
    };
    
    onComplete?.(result);
    return result;
  }, [elapsedSeconds, currentRound, soundEnabled, onComplete]);
  
  // Persist state on changes
  useEffect(() => {
    persistState();
  }, [timerState, elapsedSeconds, currentRound, isWorkPhase, soundEnabled, persistState]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
  
  // Resume timer if it was running (handle page refresh)
  useEffect(() => {
    if (persistedState && persistedState.startTime && 
        (persistedState.timerState === 'running' || 
         persistedState.timerState === 'work' || 
         persistedState.timerState === 'rest')) {
      // Calculate elapsed time since the timer started
      const now = Date.now();
      const elapsed = Math.floor((now - persistedState.startTime) / 1000);
      
      // Check if timer should have completed
      if (timerType !== 'for_time' && elapsed >= totalDuration && totalDuration > 0) {
        setTimerState('complete');
        setElapsedSeconds(totalDuration);
      } else {
        // Resume the timer
        startTimeRef.current = persistedState.startTime;
        setElapsedSeconds(elapsed);
        intervalRef.current = setInterval(tick, 100);
      }
    }
  }, []); // Only run once on mount
  
  return {
    timerState,
    elapsedSeconds,
    remainingSeconds,
    displayTime,
    currentRound,
    totalRounds,
    isWorkPhase,
    phaseLabel: getPhaseLabel(),
    progress,
    start,
    pause,
    resume,
    reset,
    finish,
    soundEnabled,
    setSoundEnabled,
    timerType,
    hasTimer,
  };
}
