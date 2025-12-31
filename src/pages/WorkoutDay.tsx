import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTrainingData, WorkoutWithItems, getDeloadSets, getDeloadWeight } from '@/hooks/useTrainingData';
import { useProgression, ExercisePerformance } from '@/hooks/useProgression';
import { useMissionDebriefs, DebriefMetrics } from '@/hooks/useMissionDebriefs';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { MissionDebrief } from '@/lib/supabase';
import { getVariantLabel } from '@/lib/programTemplates';
import { getEffectiveVariantCycle } from '@/lib/exerciseSlots';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ExerciseHistoryModal from '@/components/ExerciseHistoryModal';
import MissionHistoryDrawer from '@/components/MissionHistoryDrawer';
import FatigueWarningBanner from '@/components/FatigueWarningBanner';
import RestTimerControl from '@/components/RestTimerControl';
import FloatingRestTimer from '@/components/FloatingRestTimer';
import KilroyFooter from '@/components/KilroyFooter';
import { 
  ArrowLeft, 
  Dumbbell, 
  Play, 
  CheckCircle2, 
  Clock, 
  Target,
  TrendingUp,
  History,
  Flame,
  Activity,
  AlertTriangle,
  Shuffle
} from 'lucide-react';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface ExerciseInputs {
  weight: string;
  reps: string;
  rpe: number | null;
}

export default function WorkoutDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { workouts, loading, logWorkoutCompletion, getDeloadInfo, getVariantCycle } = useTrainingData();
  const { getSuggestedWeight, getLastExecution, getExerciseHistory, getStreakCount, processProgression, loading: progressLoading } = useProgression();
  const { calculateMetrics, createDebrief, updateDebriefNotes } = useMissionDebriefs();
  const { getMostSevereWarning } = useFatigueWarnings();
  
  const deloadInfo = getDeloadInfo();
  const dayIndexNum = parseInt(dayIndex || '0', 10);
  const fatigueWarning = getMostSevereWarning(dayIndexNum);
  
  const [workout, setWorkout] = useState<WorkoutWithItems | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  const [exerciseInputs, setExerciseInputs] = useState<Record<string, ExerciseInputs>>({});
  const [sessionRpe, setSessionRpe] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [debriefNotes, setDebriefNotes] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progressionResults, setProgressionResults] = useState<Array<{exerciseName: string; outcome: string}>>([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | undefined>(undefined);
  const [missionHistoryOpen, setMissionHistoryOpen] = useState(false);
  const [currentDebrief, setCurrentDebrief] = useState<MissionDebrief | null>(null);
  const [debriefMetrics, setDebriefMetrics] = useState<DebriefMetrics | null>(null);
  const variantCycle = getVariantCycle();
  
  // Check if Variant D should be downgraded due to fatigue
  const { effectiveCycle, wasDowngraded } = getEffectiveVariantCycle(
    variantCycle, 
    fatigueWarning?.severity || null
  );

  const openHistory = useCallback((exerciseName: string, slotKey?: string) => {
    setSelectedExercise(exerciseName);
    setSelectedSlotKey(slotKey || undefined);
    setHistoryModalOpen(true);
  }, []);


  // Set workout when data loads
  useEffect(() => {
    if (!loading && workouts.length > 0) {
      const found = workouts.find(w => w.day_index === dayIndexNum);
      setWorkout(found || null);
    }
  }, [workouts, loading, dayIndexNum]);

  // Initialize exercise inputs only once when workout is set and progression data is ready
  useEffect(() => {
    if (workout && !progressLoading && Object.keys(exerciseInputs).length === 0) {
      const initialInputs: Record<string, ExerciseInputs> = {};
      workout.items.forEach(item => {
        if (item.name) {
          const suggested = getSuggestedWeight(item.name, item.slot_key || undefined);
          initialInputs[item.id] = {
            weight: suggested > 0 ? suggested.toString() : '',
            reps: '',
            rpe: null
          };
        }
      });
      setExerciseInputs(initialInputs);
    }
  }, [workout, progressLoading, getSuggestedWeight, exerciseInputs]);

  const handleStartSession = () => {
    setSessionStarted(true);
    toast({ title: 'Mission Started', description: 'Complete each task as you go.' });
  };

  const toggleExercise = (itemId: string) => {
    setCompletedExercises(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const updateExerciseInput = (itemId: string, field: keyof ExerciseInputs, value: string | number | null) => {
    setExerciseInputs(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value
      }
    }));
  };

  const allCompleted = workout?.items.length === completedExercises.size && completedExercises.size > 0;

  const handleCompleteSession = async () => {
    if (!workout) return;

    setIsSubmitting(true);
    
    // Create workout log first
    const { data: logData, error } = await logWorkoutCompletion(workout.id, sessionRpe || undefined, notes || undefined);
    
    if (error || !logData) {
      toast({ variant: 'destructive', title: 'Error', description: error?.message || 'Failed to log workout' });
      setIsSubmitting(false);
      return;
    }

    // Build exercise performances with slot_key
    const performances: ExercisePerformance[] = workout.items
      .filter(item => item.name)
      .map(item => {
        const inputs = exerciseInputs[item.id] || { weight: '', reps: '', rpe: null };
        return {
          exerciseName: item.name!,
          slotKey: item.slot_key || undefined,
          weight: inputs.weight ? parseFloat(inputs.weight) : null,
          reps: inputs.reps ? parseInt(inputs.reps) : null,
          rpe: inputs.rpe,
          targetReps: item.reps || ''
        };
      });

    // Process progression
    const results = await processProgression(logData.id, performances);
    setProgressionResults(results.map(r => ({ exerciseName: r.exerciseName, outcome: r.outcome })));

    // Calculate and save mission debrief metrics
    const perfData = performances.map(p => ({ weight: p.weight, reps: p.reps, rpe: p.rpe }));
    const metrics = calculateMetrics(perfData);
    setDebriefMetrics(metrics);

    const { data: debrief } = await createDebrief(
      logData.id,
      workout.title || 'Workout',
      metrics
    );
    setCurrentDebrief(debrief);
    
    setIsSubmitting(false);
    setShowSummary(true);
  };

  const handleSaveDebriefNotes = async () => {
    if (!currentDebrief || !debriefNotes.trim()) return;
    await updateDebriefNotes(currentDebrief.id, debriefNotes);
    toast({ title: 'Notes Saved', description: 'After action notes recorded.' });
  };

  if (loading || progressLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">LOADING MISSION...</div>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-mono font-bold">{DAY_NAMES[dayIndexNum]}</h1>
          </div>
        </header>
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <Card className="bg-card/50 border-border/50 max-w-md w-full">
            <CardContent className="py-8 text-center">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="font-mono text-muted-foreground">RECOVERY / OPTIONAL</p>
              <p className="text-sm text-muted-foreground mt-2">No mission scheduled for this day.</p>
              <Button variant="outline" className="mt-6" onClick={() => navigate('/week')}>
                Back to Week
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Summary screen - Mission Debrief
  if (showSummary) {
    const increases = progressionResults.filter(r => r.outcome === 'increase').length;
    const decreases = progressionResults.filter(r => r.outcome === 'decrease').length;

    const formatVolume = (vol: number) => {
      if (vol >= 1000) return `${(vol / 1000).toFixed(1)}k`;
      return vol.toLocaleString();
    };

    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <h1 className="text-lg font-mono font-bold">MISSION DEBRIEF</h1>
          </div>
        </header>
        <main className="flex-1 container mx-auto px-4 py-6">
          <Card className="bg-card/50 border-border/50 max-w-md mx-auto">
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-center text-green-500">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2" />
                MISSION COMPLETE
              </CardTitle>
              <CardDescription className="text-center font-mono">
                {workout.title?.toUpperCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Execution Summary */}
              <div className="bg-muted/30 rounded-lg p-3">
                <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  EXECUTION SUMMARY
                </p>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-xl font-mono font-bold text-primary">
                      {debriefMetrics ? formatVolume(debriefMetrics.totalVolume) : '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">VOLUME (lb)</p>
                  </div>
                  <div>
                    <p className="text-xl font-mono font-bold">{debriefMetrics?.totalReps || 0}</p>
                    <p className="text-[10px] text-muted-foreground">TOTAL REPS</p>
                  </div>
                  <div>
                    <p className="text-xl font-mono font-bold">{debriefMetrics?.totalExercises || 0}</p>
                    <p className="text-[10px] text-muted-foreground">TASKS</p>
                  </div>
                  <div>
                    <p className="text-xl font-mono font-bold">
                      {debriefMetrics?.avgRpe !== null ? debriefMetrics?.avgRpe : '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">AVG RPE</p>
                  </div>
                </div>
              </div>

              {/* Load Changes */}
              {(increases > 0 || decreases > 0) && (
                <div className="grid grid-cols-2 gap-2">
                  {increases > 0 && (
                    <div className="bg-green-950/30 border border-green-600/30 rounded p-2 text-center">
                      <p className="text-lg font-mono font-bold text-green-500">{increases}</p>
                      <p className="text-[10px] text-green-400">LOAD INCREASED ↑</p>
                    </div>
                  )}
                  {decreases > 0 && (
                    <div className="bg-red-950/30 border border-red-600/30 rounded p-2 text-center">
                      <p className="text-lg font-mono font-bold text-red-500">{decreases}</p>
                      <p className="text-[10px] text-red-400">LOAD DECREASED ↓</p>
                    </div>
                  )}
                </div>
              )}

              {/* After Action Notes */}
              <div className="space-y-2">
                <Label className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                  AFTER ACTION NOTES
                </Label>
                <Textarea
                  value={debriefNotes}
                  onChange={(e) => setDebriefNotes(e.target.value)}
                  placeholder="Record observations, adjustments, or notes for next time..."
                  className="bg-background/50 font-mono text-sm resize-none"
                  rows={3}
                />
                {debriefNotes.trim() && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveDebriefNotes}
                    className="w-full text-xs font-mono"
                  >
                    SAVE NOTES
                  </Button>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-2">
                <Button
                  variant="outline"
                  className="w-full font-mono"
                  onClick={() => setMissionHistoryOpen(true)}
                >
                  <History className="w-4 h-4 mr-2" />
                  VIEW MISSION HISTORY
                </Button>
                <Button className="w-full font-mono" onClick={() => navigate('/week')}>
                  RETURN TO WEEK
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>

        <MissionHistoryDrawer
          isOpen={missionHistoryOpen}
          onClose={() => setMissionHistoryOpen(false)}
          workoutTitle={workout.title || ''}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground font-mono">{DAY_NAMES[dayIndexNum]}</p>
              {deloadInfo.isDeloadWeek && (
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  DELOAD WEEK
                </span>
              )}
            </div>
            <h1 className="text-lg font-mono font-bold">TODAY'S MISSION: {workout.title?.toUpperCase()}</h1>
          </div>
          {sessionStarted && (
            <div className="text-xs font-mono text-primary">
              {completedExercises.size}/{workout.items.length}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Fatigue Warning */}
        {fatigueWarning && !sessionStarted && (
          <div className="mb-4">
            <FatigueWarningBanner warning={fatigueWarning} />
          </div>
        )}

        {/* Variant D Downgrade Notice */}
        {wasDowngraded && !sessionStarted && (
          <div className="mb-4 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-mono text-foreground">Peak Phase Adjusted</p>
              <p className="text-xs font-mono text-muted-foreground">
                Using Advanced (C) variants today due to elevated fatigue.
              </p>
            </div>
          </div>
        )}

        {!sessionStarted ? (
          // Pre-session view
          <div className="space-y-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-mono text-lg">
                  <Dumbbell className="w-5 h-5 text-primary" />
                  MISSION BRIEFING
                </CardTitle>
                <CardDescription>
                  {workout.items.length} tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {workout.items.map((item, index) => {
                  const suggested = item.name ? getSuggestedWeight(item.name, item.slot_key || undefined) : 0;
                  const lastExec = item.name ? getLastExecution(item.name, item.slot_key || undefined) : null;
                  const streakCount = item.name ? getStreakCount(item.name, item.slot_key || undefined) : 0;
                  const originalSets = item.sets || 0;
                  const deloadSets = getDeloadSets(originalSets, deloadInfo.isTransitionDeload);
                  const deloadSuggested = getDeloadWeight(suggested, deloadInfo.isTransitionDeload);
                  const variantLabel = item.slot_key ? getVariantLabel(item.slot_key, effectiveCycle) : null;
                  
                  return (
                    <div key={item.id} className="py-3 border-b border-border/30 last:border-0">
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded bg-muted flex items-center justify-center text-xs font-mono">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-mono text-sm">{item.name}</p>
                            {variantLabel && (
                              <span className="text-[10px] font-mono bg-violet-500/20 text-violet-400 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                <Shuffle className="w-2.5 h-2.5" />
                                {variantLabel}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {deloadInfo.isDeloadWeek && originalSets !== deloadSets ? (
                              <span className="text-xs text-amber-400">
                                <span className="line-through text-muted-foreground">{originalSets}</span> → {deloadSets} sets × {item.reps}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">{originalSets} sets × {item.reps}</span>
                            )}
                            {item.intensity && (
                              <span className="text-xs text-primary">{item.intensity}</span>
                            )}
                            {item.rest_seconds && (
                              <span className="text-xs text-muted-foreground">{item.rest_seconds}s rest</span>
                            )}
                          </div>
                          {/* Suggested Load, Streak & Last Execution */}
                          <div className="flex flex-wrap gap-3 mt-2">
                            {suggested > 0 && (
                              <div className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                <TrendingUp className="w-3 h-3" />
                                {deloadInfo.isDeloadWeek ? (
                                  <span>
                                    <span className="line-through opacity-60">{suggested}</span> → {deloadSuggested} lb
                                  </span>
                                ) : (
                                  <span>Suggested: {suggested} lb</span>
                                )}
                              </div>
                            )}
                            {streakCount > 0 && (
                              <div className="flex items-center gap-1 text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded">
                                <Flame className="w-3 h-3" />
                                <span>Streak: {streakCount}/2</span>
                              </div>
                            )}
                            {lastExec && lastExec.last_weight && (
                              <button
                                onClick={() => item.name && openHistory(item.name, item.slot_key || undefined)}
                                className="flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-1 rounded hover:bg-muted/80 transition-colors"
                              >
                                <History className="w-3 h-3" />
                                <span>Last: {lastExec.last_weight} lb × {lastExec.last_reps}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Button className="w-full" size="lg" onClick={handleStartSession}>
              <Play className="w-5 h-5 mr-2" />
              START MISSION
            </Button>
          </div>
        ) : (
          // Active session view
          <div className="space-y-4">
            {workout.items.map((item, index) => {
              const isCompleted = completedExercises.has(item.id);
              const inputs = exerciseInputs[item.id] || { weight: '', reps: '', rpe: null };
              const suggested = item.name ? getSuggestedWeight(item.name) : 0;
              const lastExec = item.name ? getLastExecution(item.name) : null;
              const originalSets = item.sets || 0;
              const deloadSets = getDeloadSets(originalSets);
              const deloadSuggested = getDeloadWeight(suggested);
              
              return (
                <Card 
                  key={item.id} 
                  className={`bg-card/50 border-border/50 transition-all ${
                    isCompleted ? 'opacity-60 border-green-600/30' : ''
                  }`}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isCompleted}
                        onCheckedChange={() => toggleExercise(item.id)}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-3">
                        {/* Exercise Header */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                            <p className={`font-mono font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                              {item.name}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-3 mt-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Target className="w-3 h-3 text-primary" />
                              {deloadInfo.isDeloadWeek && originalSets !== deloadSets ? (
                                <span className="text-amber-400">
                                  <span className="line-through text-muted-foreground">{originalSets}</span> → {deloadSets} × {item.reps}
                                </span>
                              ) : (
                                <span>{originalSets} × {item.reps}</span>
                              )}
                            </div>
                            {item.intensity && (
                              <span className="text-sm text-primary">{item.intensity}</span>
                            )}
                            {item.rest_seconds && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="w-3 h-3" />
                                <span>{item.rest_seconds}s</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Suggested, Streak & Last Execution */}
                        <div className="flex flex-wrap gap-2">
                          {suggested > 0 && (
                            <div className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                              <TrendingUp className="w-3 h-3" />
                              {deloadInfo.isDeloadWeek ? (
                                <span>
                                  <span className="line-through opacity-60">{suggested}</span> → {deloadSuggested} lb
                                </span>
                              ) : (
                                <span>Suggested: {suggested} lb</span>
                              )}
                            </div>
                          )}
                          {lastExec && lastExec.streak_success > 0 && (
                            <div className="flex items-center gap-1 text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded">
                              <Flame className="w-3 h-3" />
                              <span>Streak: {lastExec.streak_success}/2</span>
                            </div>
                          )}
                          {lastExec && lastExec.last_weight && (
                            <button
                              onClick={() => item.name && openHistory(item.name)}
                              className="flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-1 rounded hover:bg-muted/80 transition-colors"
                            >
                              <History className="w-3 h-3" />
                              <span>Last: {lastExec.last_weight} lb × {lastExec.last_reps}</span>
                            </button>
                          )}
                        </div>

                        {/* Input Fields */}
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <Label className="text-xs text-muted-foreground font-mono">WEIGHT (lb)</Label>
                            <Input
                              type="number"
                              placeholder="0"
                              value={inputs.weight}
                              onChange={(e) => updateExerciseInput(item.id, 'weight', e.target.value)}
                              className="bg-background/50 font-mono text-sm h-9"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground font-mono">REPS</Label>
                            <Input
                              type="number"
                              placeholder="0"
                              value={inputs.reps}
                              onChange={(e) => updateExerciseInput(item.id, 'reps', e.target.value)}
                              className="bg-background/50 font-mono text-sm h-9"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground font-mono">RPE</Label>
                            <Input
                              type="number"
                              placeholder="-"
                              min={1}
                              max={10}
                              value={inputs.rpe || ''}
                              onChange={(e) => updateExerciseInput(item.id, 'rpe', e.target.value ? parseInt(e.target.value) : null)}
                              className="bg-background/50 font-mono text-sm h-9"
                            />
                          </div>
                        </div>

                        {item.notes && (
                          <p className="text-xs text-muted-foreground">{item.notes}</p>
                        )}

                        {/* Rest Timer - only for exercises with sets/reps */}
                        {item.name && item.sets && item.sets > 0 && !isCompleted && (
                          <RestTimerControl
                            sessionId={workout.id}
                            exerciseId={item.id}
                            exerciseName={item.name}
                          />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Completion Section */}
            {allCompleted && (
              <Card className="bg-card/50 border-primary/50">
                <CardHeader>
                  <CardTitle className="font-mono text-sm">MISSION COMPLETE</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Session RPE Selection */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-mono">SESSION RPE (Optional)</p>
                    <div className="flex flex-wrap gap-2">
                      {[6, 7, 8, 9, 10].map(value => (
                        <Button
                          key={value}
                          variant={sessionRpe === value ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSessionRpe(sessionRpe === value ? null : value)}
                          className="font-mono"
                        >
                          {value}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-mono">AFTER ACTION NOTES (Optional)</p>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="How did the mission go?"
                      className="bg-background/50"
                    />
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg" 
                    onClick={handleCompleteSession}
                    disabled={isSubmitting}
                  >
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    {isSubmitting ? 'LOGGING...' : 'MISSION COMPLETE'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>

      {/* Exercise History Modal */}
      <ExerciseHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        exerciseName={selectedExercise}
        slotKey={selectedSlotKey}
        fetchHistory={getExerciseHistory}
      />

      {/* Floating Rest Timer */}
      {sessionStarted && <FloatingRestTimer />}

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
