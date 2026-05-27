import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ArrowLeft, Shield, Timer, Trophy, ChevronRight, Trash2, Plus } from 'lucide-react';
import { HERO_WODS, HERO_WOD_CATEGORIES, HeroWod, formatTime, getHeroWodsByCategory } from '@/lib/heroWods';
import { useHeroWodResults } from '@/hooks/useHeroWodResults';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function HeroWods() {
  const navigate = useNavigate();
  const { addResult, deleteResult, getResultsForWod, getBestForWod } = useHeroWodResults();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [logWod, setLogWod] = useState<HeroWod | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [completedAt, setCompletedAt] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [rounds, setRounds] = useState('');
  const [extraReps, setExtraReps] = useState('');
  const [scaled, setScaled] = useState<string>('Rx');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setCompletedAt(format(new Date(), 'yyyy-MM-dd'));
    setMinutes('');
    setSeconds('');
    setRounds('');
    setExtraReps('');
    setScaled('Rx');
    setNotes('');
  };

  const openLog = (wod: HeroWod) => {
    resetForm();
    setLogWod(wod);
  };

  const handleSubmit = async () => {
    if (!logWod) return;
    setSubmitting(true);
    const payload = {
      wod_key: logWod.key,
      wod_name: logWod.name,
      completed_at: completedAt,
      score_type: logWod.scoreType,
      time_seconds:
        logWod.scoreType === 'time'
          ? (Number(minutes || 0) * 60) + Number(seconds || 0)
          : null,
      rounds: logWod.scoreType === 'rounds_reps' ? Number(rounds || 0) : null,
      reps:
        logWod.scoreType === 'rounds_reps'
          ? Number(extraReps || 0)
          : logWod.scoreType === 'reps'
          ? Number(rounds || 0)
          : null,
      scaled,
      notes: notes || null,
    };

    if (logWod.scoreType === 'time' && !payload.time_seconds) {
      toast.error('Enter a time');
      setSubmitting(false);
      return;
    }
    if (logWod.scoreType === 'rounds_reps' && payload.rounds == null) {
      toast.error('Enter rounds');
      setSubmitting(false);
      return;
    }

    const ok = await addResult(payload);
    setSubmitting(false);
    if (ok) {
      toast.success(`${logWod.name} logged`);
      setLogWod(null);
    } else {
      toast.error('Failed to log result');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const ok = await deleteResult(deleteId);
    if (ok) toast.success('Result deleted');
    else toast.error('Failed to delete');
    setDeleteId(null);
  };

  const formatBest = (wod: HeroWod) => {
    const best = getBestForWod(wod.key);
    if (!best) return null;
    if (wod.scoreType === 'time' && best.time_seconds != null) {
      return formatTime(best.time_seconds);
    }
    if (wod.scoreType === 'rounds_reps') {
      return `${best.rounds ?? 0}+${best.reps ?? 0}`;
    }
    return `${best.reps ?? 0} reps`;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/profile')}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="font-mono text-lg font-bold tracking-wider">HERO WODs</h1>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="font-mono text-sm tracking-wider">
              SELECT A HERO WOD
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Honor the fallen. Pick a workout, push hard, and log your result.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {HERO_WOD_CATEGORIES.map((cat) => {
              const wods = getHeroWodsByCategory(cat);
              if (wods.length === 0) return null;
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="w-3.5 h-3.5 text-primary" />
                    <span className="font-mono text-xs text-muted-foreground tracking-wider">
                      {cat.toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-2">
            {wods.map((wod) => {
              const isExpanded = expanded === wod.key;
              const best = formatBest(wod);
              const all = getResultsForWod(wod.key);
              return (
                <div key={wod.key}>
                  <button
                    onClick={() => setExpanded(isExpanded ? null : wod.key)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-background/50 hover:bg-background/80 border border-border/30 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold">{wod.name}</span>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {wod.scoreType === 'time' ? 'For Time' : wod.scoreType === 'rounds_reps' ? 'AMRAP' : 'Reps'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {best && (
                        <span className="font-mono text-xs text-primary font-bold">{best}</span>
                      )}
                      <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="ml-2 mt-1 mb-3 space-y-2 border-l-2 border-primary/20 pl-3">
                      <p className="font-mono text-xs text-muted-foreground">{wod.description}</p>
                      <ul className="font-mono text-xs space-y-0.5">
                        {wod.movements.map((m, i) => (
                          <li key={i} className="text-foreground/80">• {m}</li>
                        ))}
                      </ul>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full font-mono text-xs border-dashed"
                        onClick={() => openLog(wod)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        LOG RESULT
                      </Button>

                      {all.length > 0 && (
                        <div className="space-y-1 pt-2">
                          <p className="font-mono text-[10px] text-muted-foreground tracking-wider">HISTORY</p>
                          {all.map((r) => {
                            const isBest = getBestForWod(wod.key)?.id === r.id;
                            const scoreLabel =
                              r.score_type === 'time'
                                ? formatTime(r.time_seconds)
                                : r.score_type === 'rounds_reps'
                                ? `${r.rounds ?? 0}+${r.reps ?? 0}`
                                : `${r.reps ?? 0} reps`;
                            return (
                              <div
                                key={r.id}
                                className="flex items-center justify-between px-3 py-2 rounded bg-card/50 border border-border/20"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    {isBest && <Trophy className="w-3 h-3 text-yellow-500" />}
                                    <span className="font-mono text-sm font-bold text-primary">{scoreLabel}</span>
                                    {r.scaled && (
                                      <Badge variant="outline" className="text-[9px] font-mono">{r.scaled}</Badge>
                                    )}
                                  </div>
                                  <p className="font-mono text-[10px] text-muted-foreground">
                                    {format(new Date(r.completed_at), 'MMM d, yyyy')}
                                    {r.notes ? ` — ${r.notes}` : ''}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                  onClick={() => setDeleteId(r.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Log dialog */}
      <Dialog open={!!logWod} onOpenChange={(o) => !o && setLogWod(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <Timer className="w-4 h-4 text-primary" />
              LOG {logWod?.name?.toUpperCase()}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              {logWod?.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="font-mono text-xs">DATE</Label>
              <Input
                type="date"
                value={completedAt}
                onChange={(e) => setCompletedAt(e.target.value)}
                className="font-mono"
              />
            </div>

            {logWod?.scoreType === 'time' && (
              <div className="space-y-1.5">
                <Label className="font-mono text-xs">TIME</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="min"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="font-mono"
                  />
                  <span className="font-mono text-muted-foreground">:</span>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="sec"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            )}

            {logWod?.scoreType === 'rounds_reps' && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label className="font-mono text-xs">ROUNDS</Label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    value={rounds}
                    onChange={(e) => setRounds(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-mono text-xs">EXTRA REPS</Label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    value={extraReps}
                    onChange={(e) => setExtraReps(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            )}

            {logWod?.scoreType === 'reps' && (
              <div className="space-y-1.5">
                <Label className="font-mono text-xs">TOTAL REPS</Label>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={rounds}
                  onChange={(e) => setRounds(e.target.value)}
                  className="font-mono"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="font-mono text-xs">SCALING</Label>
              <Select value={scaled} onValueChange={setScaled}>
                <SelectTrigger className="font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Rx" className="font-mono">Rx</SelectItem>
                  <SelectItem value="Rx+" className="font-mono">Rx+ (Vest)</SelectItem>
                  <SelectItem value="Scaled" className="font-mono">Scaled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="font-mono text-xs">NOTES</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did it go?"
                className="font-mono text-sm min-h-[60px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLogWod(null)} className="font-mono">
              CANCEL
            </Button>
            <Button onClick={handleSubmit} disabled={submitting} className="font-mono">
              {submitting ? 'SAVING…' : 'SAVE RESULT'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono">DELETE RESULT?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono">CANCEL</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="font-mono bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              DELETE
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
