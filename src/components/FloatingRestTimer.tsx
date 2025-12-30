import { useState, useEffect } from 'react';
import { getActiveRestTimer, subscribeToActiveRestTimer } from '@/hooks/useRestTimer';
import { Button } from '@/components/ui/button';
import { Timer, X, Check } from 'lucide-react';

const formatTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export default function FloatingRestTimer() {
  const [activeTimer, setActiveTimer] = useState(getActiveRestTimer());

  useEffect(() => {
    const unsubscribe = subscribeToActiveRestTimer(() => {
      setActiveTimer(getActiveRestTimer());
    });
    return unsubscribe;
  }, []);

  if (!activeTimer) return null;

  const isComplete = !activeTimer.isRunning && activeTimer.remainingSeconds === 0;

  return (
    <div className="fixed bottom-20 right-4 z-40">
      <div 
        className={`
          rounded-full px-4 py-2 shadow-lg backdrop-blur-sm
          flex items-center gap-3 border
          ${isComplete 
            ? 'bg-green-500/90 border-green-400/50 text-white' 
            : 'bg-card/95 border-primary/30'
          }
        `}
      >
        {isComplete ? (
          <>
            <Check className="w-4 h-4" />
            <span className="text-sm font-mono font-semibold">REST DONE</span>
          </>
        ) : (
          <>
            <Timer className="w-4 h-4 text-primary animate-pulse" />
            <div className="flex flex-col">
              <span className="text-lg font-mono font-bold text-primary">
                {formatTime(activeTimer.remainingSeconds)}
              </span>
              <span className="text-[10px] text-muted-foreground truncate max-w-24">
                {activeTimer.exerciseName}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-full hover:bg-muted"
              onClick={activeTimer.onSkip}
            >
              <X className="w-3 h-3" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
