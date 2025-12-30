import { useEffect } from 'react';
import { useRestTimer, REST_PRESETS, setActiveRestTimer } from '@/hooks/useRestTimer';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Play, Pause, RotateCcw, Plus, Check, Timer } from 'lucide-react';

interface RestTimerControlProps {
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
}

const formatPreset = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (secs === 0) return `${mins}:00`;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default function RestTimerControl({
  sessionId,
  exerciseId,
  exerciseName,
}: RestTimerControlProps) {
  const {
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
  } = useRestTimer({
    sessionId,
    exerciseId,
    exerciseName,
  });

  // Update global active timer state for floating timer
  useEffect(() => {
    if (isRunning) {
      setActiveRestTimer({
        exerciseName,
        remainingSeconds,
        isRunning: true,
        onSkip: skip,
      });
    } else if (isComplete) {
      setActiveRestTimer({
        exerciseName,
        remainingSeconds: 0,
        isRunning: false,
        onSkip: skip,
      });
      // Clear after a brief moment
      const timeout = setTimeout(() => setActiveRestTimer(null), 3000);
      return () => clearTimeout(timeout);
    } else {
      // Only clear if this timer was the active one
      setActiveRestTimer(null);
    }
  }, [isRunning, isComplete, remainingSeconds, exerciseName, skip]);

  return (
    <div className="mt-3 pt-3 border-t border-border/30">
      <div className="flex items-center gap-2 mb-2">
        <Timer className="w-3 h-3 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-mono">REST TIMER</span>
        <span className="text-[10px] text-muted-foreground">(optional)</span>
      </div>

      {isComplete ? (
        // Rest complete state
        <div className="flex items-center justify-between bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-sm font-mono text-green-500">REST COMPLETE</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="h-7 px-2 text-xs"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Reset
          </Button>
        </div>
      ) : isRunning ? (
        // Timer running state
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-mono font-bold text-primary">
              {displayTime}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addTime(30)}
                className="h-7 px-2 text-xs font-mono"
              >
                <Plus className="w-3 h-3 mr-0.5" />
                30s
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addTime(60)}
                className="h-7 px-2 text-xs font-mono"
              >
                <Plus className="w-3 h-3 mr-0.5" />
                60s
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={skip}
                className="h-7 px-2 text-xs"
              >
                Skip
              </Button>
            </div>
          </div>
          <Progress value={progress} className="h-1" />
        </div>
      ) : (
        // Idle state - show start button and duration selector
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={start}
            className="h-8 px-3 font-mono text-xs"
          >
            <Play className="w-3 h-3 mr-1" />
            Start Rest
          </Button>
          
          <Select
            value={targetDuration.toString()}
            onValueChange={(val) => setRestDuration(parseInt(val))}
          >
            <SelectTrigger className="w-20 h-8 text-xs font-mono">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REST_PRESETS.map((preset) => (
                <SelectItem key={preset} value={preset.toString()} className="font-mono text-xs">
                  {formatPreset(preset)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
