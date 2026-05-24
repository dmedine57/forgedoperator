import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp,
  Volume2,
  VolumeX,
  Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TabataTimerProps {
  sessionId: string;
  exercises?: string[];
  onComplete?: (completed: boolean) => void;
  className?: string;
}

type TabataPhase = 'idle' | 'work' | 'rest' | 'complete';

const WORK_SECONDS = 20;
const REST_SECONDS = 10;
const TOTAL_ROUNDS = 10;
const ROUND_LENGTH = WORK_SECONDS + REST_SECONDS;
const TOTAL_DURATION = ROUND_LENGTH * TOTAL_ROUNDS;

const DEFAULT_EXERCISES = [
  'Mountain Climbers',
  'Bicycle Crunches',
  'Plank Jacks',
  'Dead Bugs',
  'Flutter Kicks',
];

const STORAGE_KEY_PREFIX = 'tabata_timer_';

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
    console.log('Audio not available');
  }
};

const playStartBeep = () => playBeep(880, 200);
const playWorkBeep = () => playBeep(660, 150);
const playRestBeep = () => playBeep(440, 150);
const playCompleteBeep = () => {
  playBeep(880, 150);
  setTimeout(() => playBeep(1100, 150), 200);
  setTimeout(() => playBeep(1320, 300), 400);
};

// Countdown: boop boop boop beeeeep (3, 2, 1, 0)
const playCountdownBeep = (secondsLeft: number) => {
  if (secondsLeft > 0) {
    // Short boop for 3, 2, 1
    playBeep(600, 100);
  } else {
    // Long beeeep for 0 (transition)
    playBeep(900, 500);
  }
};

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export function TabataTimer({ 
  sessionId, 
  exercises = DEFAULT_EXERCISES,
  onComplete,
  className 
}: TabataTimerProps) {
  const storageKey = `${STORAGE_KEY_PREFIX}${sessionId}`;
  
  // Load persisted state
  const loadPersistedState = useCallback(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
          return parsed;
        }
      }
    } catch (e) {
      console.log('Failed to load tabata timer state');
    }
    return null;
  }, [storageKey]);
  
  const persistedState = loadPersistedState();
  
  const [isExpanded, setIsExpanded] = useState(true);
  const [phase, setPhase] = useState<TabataPhase>(persistedState?.phase || 'idle');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(persistedState?.elapsedSeconds || 0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(persistedState?.soundEnabled ?? true);
  
  const startTimeRef = useRef<number | null>(persistedState?.startTime || null);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPhaseRef = useRef<TabataPhase>(phase);
  const lastCountdownRef = useRef<number>(-1);
  
  // Calculate current state from elapsed time
  const currentRound = Math.min(Math.floor(elapsedSeconds / ROUND_LENGTH) + 1, TOTAL_ROUNDS);
  const positionInRound = elapsedSeconds % ROUND_LENGTH;
  const isWorkPhase = positionInRound < WORK_SECONDS;
  const phaseTimeRemaining = isWorkPhase 
    ? WORK_SECONDS - positionInRound 
    : ROUND_LENGTH - positionInRound;
  const totalRemaining = Math.max(0, TOTAL_DURATION - elapsedSeconds);
  const progress = (elapsedSeconds / TOTAL_DURATION) * 100;
  
  // Current exercise (cycle through the 5 exercises twice for 10 rounds)
  const currentExerciseIndex = (currentRound - 1) % exercises.length;
  const currentExercise = exercises[currentExerciseIndex];
  
  // Persist state
  const persistState = useCallback(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        phase,
        elapsedSeconds,
        soundEnabled,
        startTime: startTimeRef.current,
        timestamp: Date.now(),
      }));
    } catch (e) {
      console.log('Failed to persist tabata timer state');
    }
  }, [storageKey, phase, elapsedSeconds, soundEnabled]);
  
  // Timer tick
  const tick = useCallback(() => {
    if (!startTimeRef.current) return;
    
    const now = Date.now();
    const elapsed = Math.floor((now - startTimeRef.current) / 1000);
    setElapsedSeconds(elapsed);
    
    // Check phase transitions
    const newPositionInRound = elapsed % ROUND_LENGTH;
    const newIsWorkPhase = newPositionInRound < WORK_SECONDS;
    const newPhase: TabataPhase = newIsWorkPhase ? 'work' : 'rest';
    
    // Play transition sounds on phase change
    if (soundEnabled && lastPhaseRef.current !== newPhase && phase !== 'idle' && phase !== 'complete') {
      if (newIsWorkPhase) {
        playWorkBeep();
      } else {
        playRestBeep();
      }
      lastCountdownRef.current = -1; // Reset countdown tracking on phase change
    }
    lastPhaseRef.current = newPhase;
    setPhase(newPhase);

    // Countdown beeps: boop boop boop beeeep at 3, 2, 1, 0 seconds remaining
    if (soundEnabled && (newPhase === 'work' || newPhase === 'rest')) {
      const newPositionInRound = elapsed % ROUND_LENGTH;
      const phaseRemaining = newIsWorkPhase
        ? WORK_SECONDS - newPositionInRound
        : ROUND_LENGTH - newPositionInRound;

      if (phaseRemaining <= 3 && phaseRemaining !== lastCountdownRef.current) {
        lastCountdownRef.current = phaseRemaining;
        playCountdownBeep(phaseRemaining);
      }
    }
    
    // Check for completion
    if (elapsed >= TOTAL_DURATION) {
      setPhase('complete');
      if (soundEnabled) playCompleteBeep();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      onComplete?.(true);
    }
  }, [soundEnabled, phase, onComplete]);
  
  // Start timer
  const start = useCallback(() => {
    if (soundEnabled) playStartBeep();
    startTimeRef.current = Date.now();
    setElapsedSeconds(0);
    setPhase('work');
    lastPhaseRef.current = 'work';
    
    intervalRef.current = setInterval(tick, 100);
  }, [soundEnabled, tick]);
  
  // Pause timer
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPhase('idle');
  }, []);
  
  // Resume timer
  const resume = useCallback(() => {
    const now = Date.now();
    startTimeRef.current = now - (elapsedSeconds * 1000);
    setPhase(isWorkPhase ? 'work' : 'rest');
    
    intervalRef.current = setInterval(tick, 100);
  }, [elapsedSeconds, isWorkPhase, tick]);
  
  // Reset timer
  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    setElapsedSeconds(0);
    setPhase('idle');
    lastPhaseRef.current = 'idle';
    
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {
      console.log('Failed to clear tabata timer state');
    }
  }, [storageKey]);
  
  // Persist state on changes
  useEffect(() => {
    persistState();
  }, [phase, elapsedSeconds, soundEnabled, persistState]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
  
  // Resume timer on refresh if it was running
  useEffect(() => {
    if (persistedState && persistedState.startTime && 
        (persistedState.phase === 'work' || persistedState.phase === 'rest')) {
      const now = Date.now();
      const elapsed = Math.floor((now - persistedState.startTime) / 1000);
      
      if (elapsed >= TOTAL_DURATION) {
        setPhase('complete');
        setElapsedSeconds(TOTAL_DURATION);
      } else {
        startTimeRef.current = persistedState.startTime;
        setElapsedSeconds(elapsed);
        const newPositionInRound = elapsed % ROUND_LENGTH;
        const newIsWorkPhase = newPositionInRound < WORK_SECONDS;
        setPhase(newIsWorkPhase ? 'work' : 'rest');
        intervalRef.current = setInterval(tick, 100);
      }
    }
  }, []); // Only run once on mount
  
  const isActive = phase === 'work' || phase === 'rest';
  const isPaused = phase === 'idle' && elapsedSeconds > 0;
  const isComplete = phase === 'complete';
  const isIdle = phase === 'idle' && elapsedSeconds === 0;
  
  const getPhaseBackground = () => {
    if (phase === 'complete') return 'bg-green-500/10 border-green-500/30';
    if (phase === 'rest') return 'bg-blue-500/10 border-blue-500/30';
    if (phase === 'work') return 'bg-orange-500/10 border-orange-500/30';
    return 'bg-muted/30 border-border/50';
  };
  
  const getPhaseColor = () => {
    if (phase === 'complete') return 'text-green-500';
    if (phase === 'rest') return 'text-blue-400';
    if (phase === 'work') return 'text-orange-400';
    return 'text-muted-foreground';
  };
  
  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card className={cn("bg-card/50 border-border/50", className)}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-muted/10 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                CORE TABATA
                <span className="text-xs text-muted-foreground font-normal">
                  (5 min • 20/10 x 10)
                </span>
              </CardTitle>
              <div className="flex items-center gap-2">
                {isActive && (
                  <span className={cn("text-xs font-mono animate-pulse", getPhaseColor())}>
                    {formatTime(phaseTimeRemaining)}
                  </span>
                )}
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {/* Timer Display */}
            <div className={cn(
              "rounded-lg p-4 border transition-colors",
              getPhaseBackground()
            )}>
              {/* Phase Label */}
              <div className="text-center mb-2">
                <span className={cn("text-xs font-mono font-bold", getPhaseColor())}>
                  {phase === 'complete' ? 'COMPLETE' : phase === 'rest' ? 'REST' : phase === 'work' ? 'WORK' : 'READY'}
                </span>
              </div>
              
              {/* Current Exercise */}
              {(isActive || isPaused) && (
                <div className="text-center mb-2">
                  <span className="text-sm font-semibold text-foreground">
                    {currentExercise}
                  </span>
                </div>
              )}
              
              {/* Time Display */}
              <div className="text-center">
                <span className={cn(
                  "font-mono font-bold text-5xl transition-colors",
                  getPhaseColor()
                )}>
                  {isActive || isPaused ? formatTime(phaseTimeRemaining) : formatTime(totalRemaining)}
                </span>
              </div>
              
              {/* Round Indicator */}
              <div className="text-center mt-2">
                <span className="text-xs font-mono text-muted-foreground">
                  Round {currentRound} of {TOTAL_ROUNDS}
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-3">
                <Progress value={progress} className="h-1.5" />
              </div>
              
              {/* Exercise Queue */}
              {isIdle && (
                <div className="mt-4 space-y-1">
                  <p className="text-xs text-muted-foreground font-mono text-center">EXERCISES:</p>
                  <div className="flex flex-wrap gap-1 justify-center">
                    {exercises.map((ex, i) => (
                      <span key={i} className="text-xs bg-muted/50 px-2 py-0.5 rounded">
                        {i + 1}. {ex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Controls */}
            <div className="flex items-center justify-center gap-2">
              {isIdle && (
                <Button 
                  onClick={start}
                  className="font-mono flex-1 bg-orange-600 hover:bg-orange-700"
                  size="lg"
                >
                  <Play className="w-4 h-4 mr-2" />
                  START TABATA
                </Button>
              )}
              
              {isActive && (
                <Button 
                  onClick={pause}
                  variant="outline"
                  className="font-mono flex-1"
                  size="lg"
                >
                  <Pause className="w-4 h-4 mr-2" />
                  PAUSE
                </Button>
              )}
              
              {isPaused && (
                <Button 
                  onClick={resume}
                  className="font-mono flex-1 bg-orange-600 hover:bg-orange-700"
                  size="lg"
                >
                  <Play className="w-4 h-4 mr-2" />
                  RESUME
                </Button>
              )}
              
              {(isActive || isPaused || isComplete) && (
                <Button 
                  onClick={reset}
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
              
              {/* Sound Toggle */}
              <Button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                variant="ghost"
                size="icon"
                className="shrink-0"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            
            {/* Info */}
            <div className="text-xs text-muted-foreground text-center">
              20 seconds work • 10 seconds rest • 10 rounds
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}