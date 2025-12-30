import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ExerciseLog } from '@/lib/supabase';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';

interface ExerciseHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  exerciseName: string;
  slotKey?: string;
  fetchHistory: (name: string, slotKey?: string, limit?: number) => Promise<ExerciseLog[]>;
}

export default function ExerciseHistoryModal({
  isOpen,
  onClose,
  exerciseName,
  slotKey,
  fetchHistory,
}: ExerciseHistoryModalProps) {
  const [history, setHistory] = useState<ExerciseLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && exerciseName) {
      setLoading(true);
      fetchHistory(exerciseName, slotKey, 10).then((data) => {
        setHistory(data);
        setLoading(false);
      });
    }
  }, [isOpen, exerciseName, slotKey, fetchHistory]);

  const getTrend = (current: ExerciseLog, previous: ExerciseLog | null) => {
    if (!previous || current.weight === null || previous.weight === null) return null;
    if (current.weight > previous.weight) return 'up';
    if (current.weight < previous.weight) return 'down';
    return 'same';
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card border-border max-w-md max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-mono text-primary">
            EXECUTION HISTORY
          </DialogTitle>
          <p className="text-sm text-muted-foreground">{exerciseName}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-2 py-2">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground font-mono text-sm">
              LOADING...
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-mono text-sm">
              NO HISTORY RECORDED
            </div>
          ) : (
            history.map((log, index) => {
              const previous = history[index + 1] || null;
              const trend = getTrend(log, previous);

              return (
                <div
                  key={log.id}
                  className="bg-muted/30 rounded-lg p-3 border border-border/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{format(new Date(log.created_at), 'MMM d, yyyy')}</span>
                    </div>
                    {trend && (
                      <div className={`flex items-center gap-1 text-xs ${
                        trend === 'up' ? 'text-green-400' : 
                        trend === 'down' ? 'text-red-400' : 
                        'text-muted-foreground'
                      }`}>
                        {trend === 'up' && <TrendingUp className="w-3 h-3" />}
                        {trend === 'down' && <TrendingDown className="w-3 h-3" />}
                        {trend === 'same' && <Minus className="w-3 h-3" />}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground font-mono">WEIGHT</p>
                      <p className="font-mono font-medium text-foreground">
                        {log.weight !== null ? `${log.weight} lb` : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-mono">REPS</p>
                      <p className="font-mono font-medium text-foreground">
                        {log.reps !== null ? log.reps : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-mono">RPE</p>
                      <p className={`font-mono font-medium ${
                        log.rpe !== null && log.rpe >= 9 ? 'text-red-400' : 
                        log.rpe !== null && log.rpe <= 7 ? 'text-green-400' : 
                        'text-foreground'
                      }`}>
                        {log.rpe !== null ? log.rpe : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
