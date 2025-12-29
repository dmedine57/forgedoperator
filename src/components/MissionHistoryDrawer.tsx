import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useMissionDebriefs } from '@/hooks/useMissionDebriefs';
import { MissionDebrief } from '@/lib/supabase';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, Dumbbell, Flame, Target } from 'lucide-react';

interface MissionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workoutTitle: string;
}

export default function MissionHistoryDrawer({ isOpen, onClose, workoutTitle }: MissionHistoryDrawerProps) {
  const { getMissionHistory } = useMissionDebriefs();
  const [history, setHistory] = useState<MissionDebrief[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && workoutTitle) {
      setLoading(true);
      getMissionHistory(workoutTitle, 5).then(data => {
        setHistory(data);
        setLoading(false);
      });
    }
  }, [isOpen, workoutTitle, getMissionHistory]);

  const formatVolume = (vol: number) => {
    if (vol >= 1000) {
      return `${(vol / 1000).toFixed(1)}k lb`;
    }
    return `${vol.toLocaleString()} lb`;
  };

  const getVolumeTrend = (index: number): 'up' | 'down' | 'same' | null => {
    if (index >= history.length - 1) return null;
    const current = history[index].total_volume;
    const previous = history[index + 1].total_volume;
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'same';
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader>
          <DrawerTitle className="font-mono flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            MISSION HISTORY
          </DrawerTitle>
          <DrawerDescription className="font-mono text-xs">
            {workoutTitle?.toUpperCase()} - Last 5 completions
          </DrawerDescription>
        </DrawerHeader>
        
        <ScrollArea className="px-4 pb-6 max-h-[60vh]">
          {loading ? (
            <div className="py-8 text-center">
              <p className="text-sm font-mono text-muted-foreground animate-pulse">LOADING INTEL...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="py-8 text-center">
              <Dumbbell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-mono text-muted-foreground">No mission history yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((debrief, index) => {
                const trend = getVolumeTrend(index);
                return (
                  <div
                    key={debrief.id}
                    className="bg-muted/30 rounded-lg p-3 border border-border/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-muted-foreground">
                        {format(new Date(debrief.created_at), 'MMM d, yyyy')}
                      </span>
                      {index === 0 && (
                        <span className="text-[10px] font-mono bg-primary/20 text-primary px-2 py-0.5 rounded">
                          LATEST
                        </span>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <div className="flex items-center justify-center gap-1">
                          <p className="text-sm font-mono font-bold text-primary">
                            {formatVolume(debrief.total_volume)}
                          </p>
                          {trend === 'up' && <span className="text-green-500 text-xs">↑</span>}
                          {trend === 'down' && <span className="text-red-500 text-xs">↓</span>}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-mono">VOLUME</p>
                      </div>
                      <div>
                        <p className="text-sm font-mono font-bold">{debrief.total_reps}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">REPS</p>
                      </div>
                      <div>
                        <p className="text-sm font-mono font-bold">{debrief.total_exercises}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">TASKS</p>
                      </div>
                      <div>
                        <p className="text-sm font-mono font-bold">
                          {debrief.avg_rpe !== null ? debrief.avg_rpe : '-'}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">RPE</p>
                      </div>
                    </div>

                    {debrief.notes && (
                      <div className="mt-2 pt-2 border-t border-border/30">
                        <p className="text-xs text-muted-foreground">{debrief.notes}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
}
