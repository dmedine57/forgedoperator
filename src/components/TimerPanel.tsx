import { useState } from 'react';
import { TimerConfig, useWorkoutTimer, TimerResult } from '@/hooks/useWorkoutTimer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Square, 
  ChevronDown, 
  ChevronUp,
  Volume2,
  VolumeX,
  Clock,
  Timer,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimerPanelProps {
  sessionId: string;
  config: TimerConfig | null;
  onTimerComplete?: (result: TimerResult) => void;
  onElapsedTimeChange?: (seconds: number) => void;
  className?: string;
}

export function TimerPanel({ 
  sessionId, 
  config, 
  onTimerComplete,
  onElapsedTimeChange,
  className 
}: TimerPanelProps) {
  const [isExpanded, setIsExpanded] = useState(config?.timer_type !== null);
  
  const timer = useWorkoutTimer({
    sessionId,
    config,
    onComplete: (result) => {
      onTimerComplete?.(result);
    },
  });
  
  // Notify parent of elapsed time changes
  if (onElapsedTimeChange && timer.elapsedSeconds > 0) {
    onElapsedTimeChange(timer.elapsedSeconds);
  }
  
  if (!timer.hasTimer) {
    return null;
  }
  
  const getTimerTypeLabel = () => {
    switch (config?.timer_type) {
      case 'amrap': return 'AMRAP';
      case 'for_time': return 'FOR TIME';
      case 'intervals': return 'INTERVALS';
      case 'emom': return 'EMOM';
      default: return 'TIMER';
    }
  };
  
  const getPhaseColor = () => {
    if (timer.timerState === 'complete') return 'text-green-500';
    if (timer.timerState === 'rest') return 'text-blue-400';
    if (timer.timerState === 'work') return 'text-orange-400';
    if (timer.timerState === 'running') return 'text-primary';
    return 'text-muted-foreground';
  };
  
  const getPhaseBackground = () => {
    if (timer.timerState === 'complete') return 'bg-green-500/10 border-green-500/30';
    if (timer.timerState === 'rest') return 'bg-blue-500/10 border-blue-500/30';
    if (timer.timerState === 'work') return 'bg-orange-500/10 border-orange-500/30';
    if (timer.timerState === 'running') return 'bg-primary/10 border-primary/30';
    return 'bg-muted/30 border-border/50';
  };
  
  const isActive = timer.timerState !== 'idle' && timer.timerState !== 'complete';
  const isPaused = timer.timerState === 'paused';
  const isComplete = timer.timerState === 'complete';
  const isIdle = timer.timerState === 'idle';
  
  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card className={cn("bg-card/50 border-border/50", className)}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-2 cursor-pointer hover:bg-muted/10 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Timer className="w-4 h-4 text-primary" />
                MISSION CLOCK
                <span className="text-xs text-muted-foreground font-normal">
                  ({getTimerTypeLabel()})
                </span>
              </CardTitle>
              <div className="flex items-center gap-2">
                {isActive && !isPaused && (
                  <span className="text-xs font-mono text-primary animate-pulse">
                    {timer.displayTime}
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
                  {timer.phaseLabel}
                </span>
              </div>
              
              {/* Time Display */}
              <div className="text-center">
                <span className={cn(
                  "font-mono font-bold transition-colors",
                  timer.timerState === 'complete' ? 'text-5xl text-green-500' : 'text-5xl',
                  getPhaseColor()
                )}>
                  {timer.displayTime}
                </span>
              </div>
              
              {/* Round Indicator (for intervals/EMOM) */}
              {(config?.timer_type === 'intervals' || config?.timer_type === 'emom') && (
                <div className="text-center mt-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    Round {timer.currentRound} of {timer.totalRounds}
                  </span>
                </div>
              )}
              
              {/* Progress Bar */}
              {config?.timer_type !== 'for_time' && (
                <div className="mt-3">
                  <Progress 
                    value={timer.progress} 
                    className="h-1.5"
                  />
                </div>
              )}
            </div>
            
            {/* Controls */}
            <div className="flex items-center justify-center gap-2">
              {isIdle && (
                <Button 
                  onClick={timer.start}
                  className="font-mono flex-1"
                  size="lg"
                >
                  <Play className="w-4 h-4 mr-2" />
                  START TIMER
                </Button>
              )}
              
              {isActive && !isPaused && (
                <Button 
                  onClick={timer.pause}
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
                  onClick={timer.resume}
                  className="font-mono flex-1"
                  size="lg"
                >
                  <Play className="w-4 h-4 mr-2" />
                  RESUME
                </Button>
              )}
              
              {config?.timer_type === 'for_time' && isActive && !isPaused && (
                <Button 
                  onClick={timer.finish}
                  variant="secondary"
                  className="font-mono"
                  size="lg"
                >
                  <Square className="w-4 h-4 mr-2" />
                  FINISH
                </Button>
              )}
              
              {(isActive || isPaused || isComplete) && (
                <Button 
                  onClick={timer.reset}
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
              
              {/* Sound Toggle */}
              <Button 
                onClick={() => timer.setSoundEnabled(!timer.soundEnabled)}
                variant="ghost"
                size="icon"
                className="shrink-0"
              >
                {timer.soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            
            {/* Optional Note */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3 h-3" />
              <span>Timer optional — manual logging always available.</span>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
