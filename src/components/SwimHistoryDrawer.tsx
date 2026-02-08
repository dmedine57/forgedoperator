import { useState, useEffect, useCallback } from 'react';
import { format, parseISO } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Waves, Clock, Target, TrendingDown, TrendingUp, Minus, Loader2 } from 'lucide-react';

interface SwimLog {
  id: string;
  session_date: string;
  session_type: string;
  distance_m: number | null;
  duration_min: number | null;
  time_seconds: number | null;
  rpe: number | null;
  notes: string | null;
}

interface SwimHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatPacePer100(distanceM: number, timeSeconds: number): string {
  if (!distanceM || distanceM <= 0 || !timeSeconds || timeSeconds <= 0) return '--:--';
  const pace = (timeSeconds / distanceM) * 100;
  const mins = Math.floor(pace / 60);
  const secs = Math.round(pace % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getTimeSeconds(log: SwimLog): number | null {
  if (log.time_seconds) return log.time_seconds;
  if (log.duration_min) return Math.round(Number(log.duration_min) * 60);
  return null;
}

export default function SwimHistoryDrawer({ isOpen, onClose }: SwimHistoryDrawerProps) {
  const { user } = useAuth();
  const [logs, setLogs] = useState<SwimLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('swim_logs')
        .select('id, session_date, session_type, distance_m, duration_min, time_seconds, rpe, notes')
        .eq('user_id', user.id)
        .order('session_date', { ascending: false })
        .limit(20);

      if (error) throw error;
      setLogs((data as SwimLog[]) || []);
    } catch (err) {
      console.error('Error fetching swim history:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isOpen) fetchLogs();
  }, [isOpen, fetchLogs]);

  const getPaceTrend = (index: number): 'up' | 'down' | 'same' | null => {
    if (index >= logs.length - 1) return null;
    const current = logs[index];
    const previous = logs[index + 1];
    const curTime = getTimeSeconds(current);
    const prevTime = getTimeSeconds(previous);
    if (!curTime || !prevTime || !current.distance_m || !previous.distance_m) return null;
    const curPace = curTime / current.distance_m;
    const prevPace = prevTime / previous.distance_m;
    if (curPace < prevPace - 0.01) return 'up'; // faster = improvement
    if (curPace > prevPace + 0.01) return 'down';
    return 'same';
  };

  const sessionLabel = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader>
          <DrawerTitle className="font-mono flex items-center gap-2">
            <Waves className="w-5 h-5 text-cyan-400" />
            SWIM HISTORY
          </DrawerTitle>
          <DrawerDescription className="font-mono text-xs">
            Last {logs.length} sessions
          </DrawerDescription>
        </DrawerHeader>
        <ScrollArea className="px-4 pb-6 max-h-[65vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8">
              <Waves className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground font-mono">No swim sessions logged yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log, index) => {
                const timeS = getTimeSeconds(log);
                const trend = getPaceTrend(index);
                return (
                  <div
                    key={log.id}
                    className="rounded-lg border border-border/50 bg-card/50 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">
                          {format(parseISO(log.session_date), 'MMM d, yyyy')}
                        </span>
                        {trend === 'up' && <TrendingDown className="w-3 h-3 text-green-400" />}
                        {trend === 'down' && <TrendingUp className="w-3 h-3 text-red-400" />}
                        {trend === 'same' && <Minus className="w-3 h-3 text-muted-foreground" />}
                      </div>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-400/10 text-cyan-400">
                        {sessionLabel(log.session_type)}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <Target className="w-3 h-3 mx-auto mb-0.5 text-muted-foreground" />
                        <p className="text-sm font-bold font-mono text-foreground">
                          {log.distance_m ? `${log.distance_m}m` : '--'}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">Distance</p>
                      </div>
                      <div className="text-center">
                        <Clock className="w-3 h-3 mx-auto mb-0.5 text-muted-foreground" />
                        <p className="text-sm font-bold font-mono text-foreground">
                          {timeS ? formatDuration(timeS) : '--'}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">Duration</p>
                      </div>
                      <div className="text-center">
                        <Waves className="w-3 h-3 mx-auto mb-0.5 text-cyan-400" />
                        <p className="text-sm font-bold font-mono text-cyan-400">
                          {log.distance_m && timeS ? formatPacePer100(log.distance_m, timeS) : '--'}
                        </p>
                        <p className="text-[10px] font-mono text-muted-foreground">/100m</p>
                      </div>
                    </div>

                    {(log.rpe || log.notes) && (
                      <div className="flex items-center gap-3 pt-1 border-t border-border/30">
                        {log.rpe && (
                          <span className="text-[10px] font-mono text-muted-foreground">
                            RPE: <span className="text-foreground">{log.rpe}/10</span>
                          </span>
                        )}
                        {log.notes && (
                          <span className="text-[10px] font-mono text-muted-foreground truncate">
                            {log.notes}
                          </span>
                        )}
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
