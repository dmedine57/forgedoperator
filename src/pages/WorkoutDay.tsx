import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { format, startOfWeek, addDays } from 'date-fns';
import { useTrainingData, WorkoutWithItems, getDeloadSets, getDeloadWeight } from '@/hooks/useTrainingData';
import { useProgression, ExercisePerformance } from '@/hooks/useProgression';
import { useMissionDebriefs, DebriefMetrics } from '@/hooks/useMissionDebriefs';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { useStrengthLogs, ExerciseLogData, SetLogData } from '@/hooks/useStrengthLogs';
import { useWorkoutDraft, generateDraftKey, StrengthDraftState, SetData, ExerciseDraft } from '@/hooks/useWorkoutDraft';
import { useAuth } from '@/hooks/useAuth';
import { MissionDebrief } from '@/lib/supabase';
import { getVariantLabel } from '@/lib/programTemplates';
import { findLibraryItemByName } from '@/lib/exerciseLibraryData';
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
import DraftResumeBanner from '@/components/DraftResumeBanner';
import { TabataTimer } from '@/components/TabataTimer';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';
import { ExercisePicker } from '@/components/ExercisePicker';
import MissionBriefingPlayer from '@/components/MissionBriefingPlayer';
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
  Shuffle,
  Plus,
  Trash2,
  Copy,
  BookOpen,
  ArrowLeftRight
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { getSubstitutionOptions } from '@/lib/exerciseSubstitutions';


const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function WorkoutDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const [searchParams] = useSearchParams();
  const isPreviewMode = searchParams.get('preview') === 'true';
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { workouts, loading, trainingBlock, logWorkoutCompletion, getDeloadInfo, getVariantCycle } = useTrainingData();
  const { getSuggestedWeight, getLastExecution, getExerciseHistory, getStreakCount, processProgression, loading: progressLoading } = useProgression();
  const { calculateMetrics, createDebrief, updateDebriefNotes } = useMissionDebriefs();
  const { getMostSevereWarning } = useFatigueWarnings();
  const { createStrengthLog, getPreviousExerciseLog } = useStrengthLogs();
  
  const deloadInfo = getDeloadInfo();
  const dayIndexNum = parseInt(dayIndex || '0', 10);
  const fatigueWarning = getMostSevereWarning(dayIndexNum);
  
  // Calculate target date for this day
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const targetDate = addDays(weekStart, dayIndexNum);
  const targetDateStr = format(targetDate, 'yyyy-MM-dd');
  
  const [workout, setWorkout] = useState<WorkoutWithItems | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progressionResults, setProgressionResults] = useState<Array<{exerciseName: string; outcome: string}>>([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | undefined>(undefined);
  const [missionHistoryOpen, setMissionHistoryOpen] = useState(false);
  const [currentDebrief, setCurrentDebrief] = useState<MissionDebrief | null>(null);
  const [debriefMetrics, setDebriefMetrics] = useState<DebriefMetrics | null>(null);
  const [debriefNotes, setDebriefNotes] = useState('');
  const [swapTargetId, setSwapTargetId] = useState<string | null>(null);
  const variantCycle = getVariantCycle();
  
  // Check if Variant D should be downgraded due to fatigue
  const { effectiveCycle, wasDowngraded } = getEffectiveVariantCycle(
    variantCycle, 
    fatigueWarning?.severity || null
  );

  // Generate draft key
  const draftKey = useMemo(() => 
    generateDraftKey(user?.id, targetDateStr, 'strength', dayIndexNum),
    [user?.id, targetDateStr, dayIndexNum]
  );

  // Initial draft state
  const initialDraftState: StrengthDraftState = useMemo(() => ({
    workoutType: 'strength',
    workoutId: workout?.id || '',
    dayIndex: dayIndexNum,
    sessionStarted: false,
    completedExercises: [],
    exercises: [],
    sessionRpe: null,
    notes: '',
    lastUpdated: Date.now()
  }), [workout?.id, dayIndexNum]);

  // Use draft hook
  const {
    draftState,
    setDraftState,
    showResumeBanner,
    resumeDraft,
    discardDraft,
    clearDraft,
    saveDraft
  } = useWorkoutDraft<StrengthDraftState>({
    draftKey,
    initialState: initialDraftState,
    debounceMs: 300
  });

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

  // Initialize exercise drafts when workout loads
  useEffect(() => {
    if (workout && !progressLoading && draftState.exercises.length === 0 && !showResumeBanner) {
      const exercises: ExerciseDraft[] = workout.items.map(item => {
        const suggested = item.name ? getSuggestedWeight(item.name, item.slot_key || undefined) : 0;
        const numSets = deloadInfo.isDeloadWeek ? getDeloadSets(item.sets || 3, deloadInfo.isTransitionDeload) : (item.sets || 3);
        const deloadSuggested = deloadInfo.isDeloadWeek ? getDeloadWeight(suggested, deloadInfo.isTransitionDeload) : suggested;
        
        const sets: SetData[] = Array.from({ length: numSets }, (_, i) => ({
          setIndex: i,
          weight: deloadSuggested > 0 ? deloadSuggested.toString() : '',
          reps: '',
          rpe: null,
          isComplete: false
        }));

        return {
          exerciseId: item.id,
          exerciseName: item.name || '',
          slotKey: item.slot_key || undefined,
          sets
        };
      });

      setDraftState(prev => ({
        ...prev,
        workoutId: workout.id,
        exercises
      }));
    }
  }, [workout, progressLoading, draftState.exercises.length, showResumeBanner, getSuggestedWeight, deloadInfo, setDraftState]);

  // Update a set's data
  const updateSet = useCallback((exerciseId: string, setIndex: number, field: keyof SetData, value: string | number | boolean | null) => {
    setDraftState(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => 
        ex.exerciseId === exerciseId 
          ? {
              ...ex,
              sets: ex.sets.map(s => 
                s.setIndex === setIndex ? { ...s, [field]: value } : s
              )
            }
          : ex
      )
    }));
  }, [setDraftState]);

  // Add a new set to an exercise
  const addSet = useCallback((exerciseId: string) => {
    setDraftState(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.exerciseId === exerciseId) {
          const newSetIndex = ex.sets.length;
          const lastSet = ex.sets[ex.sets.length - 1];
          return {
            ...ex,
            sets: [...ex.sets, {
              setIndex: newSetIndex,
              weight: lastSet?.weight || '',
              reps: '',
              rpe: null,
              isComplete: false
            }]
          };
        }
        return ex;
      })
    }));
  }, [setDraftState]);

  // Remove a set from an exercise
  const removeSet = useCallback((exerciseId: string, setIndex: number) => {
    setDraftState(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.exerciseId === exerciseId && ex.sets.length > 1) {
          return {
            ...ex,
            sets: ex.sets
              .filter(s => s.setIndex !== setIndex)
              .map((s, i) => ({ ...s, setIndex: i }))
          };
        }
        return ex;
      })
    }));
  }, [setDraftState]);

  // Copy sets from previous workout
  const copyFromPrevious = useCallback(async (exerciseId: string, exerciseName: string, slotKey?: string) => {
    const previous = await getPreviousExerciseLog(exerciseName, slotKey);
    if (previous && previous.sets && previous.sets.length > 0) {
      setDraftState(prev => ({
        ...prev,
        exercises: prev.exercises.map(ex => {
          if (ex.exerciseId === exerciseId) {
            return {
              ...ex,
              sets: previous.sets!.map((s, i) => ({
                setIndex: i,
                weight: s.weight?.toString() || '',
                reps: s.reps?.toString() || '',
                rpe: s.rpe,
                isComplete: false
              }))
            };
          }
          return ex;
        })
      }));
      toast({ title: 'Sets Copied', description: 'Previous workout sets loaded' });
    } else {
      toast({ variant: 'destructive', title: 'No History', description: 'No previous data found for this exercise' });
    }
  }, [getPreviousExerciseLog, setDraftState, toast]);

  // Toggle exercise completion
  const toggleExercise = useCallback((exerciseId: string) => {
    setDraftState(prev => {
      const isCompleted = prev.completedExercises.includes(exerciseId);
      return {
        ...prev,
        completedExercises: isCompleted
          ? prev.completedExercises.filter(id => id !== exerciseId)
          : [...prev.completedExercises, exerciseId]
      };
    });
  }, [setDraftState]);

  const handleStartSession = useCallback(() => {
    setDraftState(prev => ({ ...prev, sessionStarted: true }));
    toast({ title: 'Mission Started', description: 'Complete each task as you go.' });
  }, [setDraftState, toast]);

  const allCompleted = draftState.exercises.length > 0 && draftState.exercises.length === draftState.completedExercises.length;

  // Add an ad-hoc exercise picked from the library mid-session
  const addCustomExercise = useCallback((exerciseName: string) => {
    if (!exerciseName) return;
    const newId = `adhoc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const suggested = getSuggestedWeight(exerciseName);
    const newExercise: ExerciseDraft = {
      exerciseId: newId,
      exerciseName,
      sets: Array.from({ length: 3 }, (_, i) => ({
        setIndex: i,
        weight: suggested > 0 ? suggested.toString() : '',
        reps: '',
        rpe: null,
        isComplete: false,
      })),
    };
    setDraftState(prev => ({ ...prev, exercises: [...prev.exercises, newExercise] }));
    toast({ title: 'Exercise Added', description: `${exerciseName} added to mission.` });
  }, [getSuggestedWeight, setDraftState, toast]);


  const swapExercise = useCallback((exerciseId: string, newName: string) => {
    if (!newName) return;
    const suggested = getSuggestedWeight(newName);
    setDraftState(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.exerciseId !== exerciseId) return ex;
        const originalName = ex.originalName || ex.exerciseName;
        return {
          ...ex,
          exerciseName: newName,
          // Progression follows the new exercise by name, not the programmed slot
          slotKey: newName === originalName ? ex.slotKey : undefined,
          originalName: newName === originalName ? undefined : originalName,
          sets: ex.sets.map(s => ({ ...s, weight: suggested > 0 ? suggested.toString() : '', reps: '', rpe: null, isComplete: false })),
        };
      }),
    }));
    setSwapTargetId(null);
    toast({ title: 'Exercise Swapped', description: `Now performing ${newName}.` });
  }, [getSuggestedWeight, setDraftState, toast]);

  const swapTarget = draftState.exercises.find(ex => ex.exerciseId === swapTargetId) || null;

  const handleCompleteSession = async () => {
    if (!workout) return;

    setIsSubmitting(true);

    try {
      // 1. Create the legacy workout log for compatibility
      const { data: logData, error } = await logWorkoutCompletion(workout.id, draftState.sessionRpe || undefined, draftState.notes || undefined);
      
      if (error || !logData) {
        throw new Error(error?.message || 'Failed to log workout');
      }

      // 2. Create the new strength log with set-by-set data
      const exerciseLogData: ExerciseLogData[] = draftState.exercises
        .filter(ex => ex.sets.some(s => s.weight || s.reps))
        .map((ex, orderIndex) => ({
          exerciseName: ex.exerciseName,
          slotKey: ex.slotKey,
          orderIndex,
          sets: ex.sets
            .filter(s => s.weight || s.reps)
            .map(s => ({
              setIndex: s.setIndex,
              weight: s.weight ? parseFloat(s.weight) : null,
              reps: s.reps ? parseInt(s.reps) : null,
              rpe: s.rpe,
              isComplete: s.isComplete || (!!s.weight && !!s.reps)
            }))
        }));

      const strengthLogResult = await createStrengthLog({
        sessionDate: targetDateStr,
        programKey: trainingBlock?.template_key || undefined,
        workoutId: workout.id,
        dayIndex: dayIndexNum,
        notes: draftState.notes,
        rpe: draftState.sessionRpe || undefined,
        exercises: exerciseLogData
      });

      if (!strengthLogResult.success) {
        console.error('Failed to create strength log:', strengthLogResult.error);
        // Don't fail the whole operation, legacy log is already created
      }

      // 3. Process progression (use first set data for each exercise)
      const performances: ExercisePerformance[] = draftState.exercises
        .filter(ex => ex.sets.some(s => s.weight || s.reps))
        .map(ex => {
          // Find the best/representative set (completed set with data)
          const completedSets = ex.sets.filter(s => (s.weight || s.reps) && s.isComplete);
          const bestSet = completedSets.length > 0 
            ? completedSets.reduce((best, s) => 
                (parseFloat(s.weight || '0') > parseFloat(best.weight || '0')) ? s : best
              )
            : ex.sets.find(s => s.weight || s.reps) || ex.sets[0];
          
          const workoutItem = workout.items.find(i => i.id === ex.exerciseId);
          
          return {
            exerciseName: ex.exerciseName,
            slotKey: ex.slotKey,
            weight: bestSet.weight ? parseFloat(bestSet.weight) : null,
            reps: bestSet.reps ? parseInt(bestSet.reps) : null,
            rpe: bestSet.rpe,
            targetReps: workoutItem?.reps || ''
          };
        });

      const results = await processProgression(logData.id, performances);
      setProgressionResults(results.map(r => ({ exerciseName: r.exerciseName, outcome: r.outcome })));

      // 4. Calculate and save mission debrief metrics
      const perfData = performances.map(p => ({ weight: p.weight, reps: p.reps, rpe: p.rpe }));
      const metrics = calculateMetrics(perfData);
      setDebriefMetrics(metrics);

      const { data: debrief } = await createDebrief(
        logData.id,
        workout.title || 'Workout',
        metrics
      );
      setCurrentDebrief(debrief);

      // 5. Clear the draft on success
      clearDraft();
      
      setIsSubmitting(false);
      setShowSummary(true);
    } catch (err: any) {
      toast({ 
        variant: 'destructive', 
        title: 'Save Failed', 
        description: 'Your progress is safe and will be retried. ' + err.message 
      });
      saveDraft(); // Ensure draft is saved
      setIsSubmitting(false);
    }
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

              {/* Athletic Foundation Coach Message */}
              {trainingBlock?.template_key === 'af_4' && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                  <p className="text-xs font-mono text-primary/80 italic">
                    This program rewards consistency, not intensity. If you can recover and come back tomorrow, you're doing it right.
                  </p>
                </div>
              )}

              {/* Muscle Map */}
              <WorkoutMuscleMap 
                modality="strength" 
                exercises={draftState.exercises.map(ex => ex.exerciseName)} 
              />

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
          <Button variant="ghost" size="icon" onClick={() => navigate(isPreviewMode ? '/week?offset=1' : '/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground font-mono">{DAY_NAMES[dayIndexNum]}</p>
              {isPreviewMode && (
                <span className="text-[10px] font-mono bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                  NEXT WEEK
                </span>
              )}
              {deloadInfo.isDeloadWeek && !isPreviewMode && (
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  DELOAD WEEK
                </span>
              )}
            </div>
            <h1 className="text-lg font-mono font-bold">
              {isPreviewMode ? 'PREVIEW: ' : "TODAY'S MISSION: "}{workout.title?.toUpperCase()}
            </h1>
          </div>
          {draftState.sessionStarted && (
            <div className="text-xs font-mono text-primary">
              {draftState.completedExercises.length}/{draftState.exercises.length}

            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Preview Mode Banner */}
        {isPreviewMode && (
          <Card className="bg-blue-950/40 border-blue-600/50 mb-4">
            <CardHeader className="py-2 px-4">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-400" />
                <CardDescription className="text-xs text-blue-300/80 font-mono">
                  Next week preview — view only, logging disabled
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Resume Banner */}
        {showResumeBanner && !isPreviewMode && (
          <DraftResumeBanner
            onResume={resumeDraft}
            onDiscard={discardDraft}
            workoutType="strength workout"
          />
        )}

        {/* Fatigue Warning */}
        {fatigueWarning && !draftState.sessionStarted && !isPreviewMode && (
          <div className="mb-4">
            <FatigueWarningBanner warning={fatigueWarning} />
          </div>
        )}

        {/* Variant D Downgrade Notice */}
        {wasDowngraded && !draftState.sessionStarted && (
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

        {!draftState.sessionStarted ? (
          // Pre-session view
          <div className="space-y-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 font-mono text-lg">
                      <Dumbbell className="w-5 h-5 text-primary" />
                      MISSION BRIEFING
                    </CardTitle>
                    <CardDescription>
                      {workout.items.length} tasks
                    </CardDescription>
                  </div>
                  <MissionBriefingPlayer
                    title={workout.title || 'Training'}
                    items={workout.items.map((i) => ({
                      name: i.name,
                      sets: i.sets,
                      reps: i.reps,
                      intensity: i.intensity,
                    }))}
                    isDeloadWeek={deloadInfo.isDeloadWeek}
                  />
                </div>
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

            {/* Start Mission Button - Hidden in preview mode */}
            {!isPreviewMode && (
              <Button className="w-full" size="lg" onClick={handleStartSession}>
                <Play className="w-5 h-5 mr-2" />
                START MISSION
              </Button>
            )}
            
            {/* Preview mode: Back button */}
            {isPreviewMode && (
              <Button variant="outline" className="w-full font-mono" onClick={() => navigate('/week?offset=1')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                BACK TO WEEK PREVIEW
              </Button>
            )}
          </div>
        ) : (
          // Active session view with set-by-set logging
          <div className="space-y-4">
            {draftState.exercises.map((exercise, exIndex) => {
              const workoutItem = workout.items.find(i => i.id === exercise.exerciseId);
              const isCompleted = draftState.completedExercises.includes(exercise.exerciseId);
              
              // Detect warmup/cooldown items by item_type OR by name pattern (for backwards compatibility with existing blocks)
              const warmupCooldownNames = ['General Warm-up', 'Dynamic Stretching', 'Activation', 'Cool-down Walk', 'Static Stretching'];
              const isWarmupOrCooldown = workoutItem?.item_type === 'warmup' || 
                workoutItem?.item_type === 'cooldown' ||
                warmupCooldownNames.some(name => workoutItem?.name?.includes(name));
              
              const suggested = exercise.exerciseName ? getSuggestedWeight(exercise.exerciseName) : 0;
              const lastExec = exercise.exerciseName ? getLastExecution(exercise.exerciseName) : null;
              
              return (
                <Card 
                  key={exercise.exerciseId} 
                  className={`bg-card/50 border-border/50 transition-all ${
                    isCompleted ? 'opacity-60 border-green-600/30' : ''
                  } ${isWarmupOrCooldown ? 'border-muted/30' : ''}`}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={isCompleted}
                        onCheckedChange={() => toggleExercise(exercise.exerciseId)}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-3">
                        {/* Exercise Header */}
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs text-muted-foreground font-mono">#{exIndex + 1}</span>
                              <p className={`font-mono font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''} ${isWarmupOrCooldown ? 'text-muted-foreground' : ''}`}>
                                {exercise.exerciseName}
                              </p>
                              {isWarmupOrCooldown && (
                                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">
                                  {workoutItem?.item_type}
                                </span>
                              )}
                              {(() => {
                                const libItem = findLibraryItemByName(exercise.exerciseName);
                                const params = new URLSearchParams();
                                if (libItem) params.set('focus', libItem.key);
                                params.set('name', exercise.exerciseName);
                                params.set('returnTo', location.pathname + location.search);
                                return (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => navigate(`/exercise-library?${params.toString()}`)}
                                    className="h-6 px-2 text-[10px] font-mono text-primary hover:text-primary"
                                    title="How to perform this exercise"
                                  >
                                    <BookOpen className="w-3 h-3 mr-1" />
                                    How To
                                  </Button>
                                );
                              })()}
                              {!isWarmupOrCooldown && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSwapTargetId(exercise.exerciseId)}
                                  className="h-6 px-2 text-[10px] font-mono text-primary hover:text-primary"
                                  title="Substitute this exercise"
                                >
                                  <ArrowLeftRight className="w-3 h-3 mr-1" />
                                  Sub
                                </Button>
                              )}
                            </div>
                            {exercise.originalName && (
                              <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                                Subbed for {exercise.originalName}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-3 mt-1">
                              <div className="flex items-center gap-1 text-sm">
                                <Target className="w-3 h-3 text-primary" />
                                <span>{workoutItem?.sets || 1} × {workoutItem?.reps}</span>
                              </div>
                              {workoutItem?.intensity && (
                                <span className="text-sm text-primary/70">{workoutItem.intensity}</span>
                              )}
                            </div>
                          </div>
                          {/* Copy from previous - only for main exercises */}
                          {!isWarmupOrCooldown && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyFromPrevious(exercise.exerciseId, exercise.exerciseName, exercise.slotKey)}
                              className="text-xs text-muted-foreground"
                            >
                              <Copy className="w-3 h-3 mr-1" />
                              Copy Last
                            </Button>
                          )}
                        </div>

                        {/* Warmup/Cooldown - Simple notes display */}
                        {isWarmupOrCooldown ? (
                          <>
                            {workoutItem?.notes && (
                              <p className="text-sm text-muted-foreground">{workoutItem.notes}</p>
                            )}
                          </>
                        ) : (
                          <>
                            {/* Suggested & Streak - only for main exercises */}
                            <div className="flex flex-wrap gap-2">
                              {suggested > 0 && (
                                <div className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                  <TrendingUp className="w-3 h-3" />
                                  <span>Suggested: {suggested} lb</span>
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
                                  onClick={() => openHistory(exercise.exerciseName)}
                                  className="flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2 py-1 rounded hover:bg-muted/80 transition-colors"
                                >
                                  <History className="w-3 h-3" />
                                  <span>Last: {lastExec.last_weight} lb × {lastExec.last_reps}</span>
                                </button>
                              )}
                            </div>

                            {/* Core Tabata Timer - Special rendering */}
                            {exercise.exerciseName === 'Core Tabata' ? (
                              <div className="space-y-3">
                                <TabataTimer
                                  sessionId={`${workout.id}-${exercise.exerciseId}`}
                                  onComplete={(completed) => {
                                    if (completed && !isCompleted) {
                                      toggleExercise(exercise.exerciseId);
                                    }
                                  }}
                                />
                              </div>
                            ) : (
                              <>
                                {/* Set-by-Set Inputs */}
                                <div className="space-y-2">
                                  {exercise.sets.map((set, setIdx) => (
                                    <div key={set.setIndex} className="flex items-center gap-2 bg-muted/20 rounded p-2">
                                      <Checkbox
                                        checked={set.isComplete}
                                        onCheckedChange={(checked) => updateSet(exercise.exerciseId, set.setIndex, 'isComplete', !!checked)}
                                        className="shrink-0"
                                      />
                                      <span className="text-xs font-mono text-muted-foreground w-8">S{set.setIndex + 1}</span>
                                      <div className="flex-1 grid grid-cols-3 gap-2">
                                        <div>
                                          <Input
                                            type="number"
                                            placeholder="lb"
                                            value={set.weight}
                                            onChange={(e) => updateSet(exercise.exerciseId, set.setIndex, 'weight', e.target.value)}
                                            className="bg-background/50 font-mono text-sm h-8"
                                          />
                                        </div>
                                        <div>
                                          <Input
                                            type="number"
                                            placeholder="reps"
                                            value={set.reps}
                                            onChange={(e) => updateSet(exercise.exerciseId, set.setIndex, 'reps', e.target.value)}
                                            className="bg-background/50 font-mono text-sm h-8"
                                          />
                                        </div>
                                        <div>
                                          <Input
                                            type="number"
                                            placeholder="RPE"
                                            min={1}
                                            max={10}
                                            value={set.rpe || ''}
                                            onChange={(e) => updateSet(exercise.exerciseId, set.setIndex, 'rpe', e.target.value ? parseInt(e.target.value) : null)}
                                            className="bg-background/50 font-mono text-sm h-8"
                                          />
                                        </div>
                                      </div>
                                      {exercise.sets.length > 1 && (
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                                          onClick={() => removeSet(exercise.exerciseId, set.setIndex)}
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </Button>
                                      )}
                                    </div>
                                  ))}
                                  
                                  {/* Add Set Button */}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="w-full text-xs text-muted-foreground"
                                    onClick={() => addSet(exercise.exerciseId)}
                                  >
                                    <Plus className="w-3 h-3 mr-1" />
                                    Add Set
                                  </Button>
                                </div>

                                {workoutItem?.notes && (
                                  <p className="text-xs text-muted-foreground">{workoutItem.notes}</p>
                                )}

                                {/* Rest Timer */}
                                {workoutItem?.name && workoutItem?.sets && workoutItem.sets > 0 && !isCompleted && (
                                  <RestTimerControl
                                    sessionId={workout.id}
                                    exerciseId={exercise.exerciseId}
                                    exerciseName={workoutItem.name}
                                  />
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Add Exercise from Library */}
            <Card className="bg-card/30 border-dashed border-border/60">
              <CardContent className="py-4 space-y-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  <p className="text-sm font-mono">ADD EXERCISE FROM LIBRARY</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Feeling good? Append an extra task to today's mission.
                </p>
                <ExercisePicker
                  value=""
                  onChange={(name) => addCustomExercise(name)}
                  placeholder="Search exercise library..."
                  modalityFilter="strength"
                />
              </CardContent>
            </Card>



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
                          variant={draftState.sessionRpe === value ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setDraftState(prev => ({ 
                            ...prev, 
                            sessionRpe: prev.sessionRpe === value ? null : value 
                          }))}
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
                      value={draftState.notes}
                      onChange={(e) => setDraftState(prev => ({ ...prev, notes: e.target.value }))}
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

      {/* Substitute Exercise Dialog */}
      <Dialog open={!!swapTarget} onOpenChange={(o) => !o && setSwapTargetId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono">SUBSTITUTE TASK</DialogTitle>
            <DialogDescription>
              Replace {swapTarget?.exerciseName} for today's mission.
            </DialogDescription>
          </DialogHeader>
          {swapTarget && (
            <div className="space-y-4">
              {swapTarget.originalName && (
                <Button variant="outline" className="w-full font-mono" onClick={() => swapExercise(swapTarget.exerciseId, swapTarget.originalName!)}>
                  Restore {swapTarget.originalName}
                </Button>
              )}
              {(() => {
                const options = getSubstitutionOptions(swapTarget.originalName || swapTarget.exerciseName)
                  .filter(n => n !== swapTarget.exerciseName);
                return options.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-mono text-muted-foreground">SUGGESTED SUBS</p>
                    <div className="grid gap-2">
                      {options.map(name => (
                        <Button key={name} variant="secondary" className="justify-start font-mono text-sm h-auto py-2 whitespace-normal text-left" onClick={() => swapExercise(swapTarget.exerciseId, name)}>
                          {name}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}
              <div className="space-y-2">
                <p className="text-xs font-mono text-muted-foreground">OR SEARCH THE LIBRARY</p>
                <ExercisePicker
                  value=""
                  onChange={(name) => swapExercise(swapTarget.exerciseId, name)}
                  placeholder="Search exercise library..."
                  modalityFilter="strength"
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Exercise History Modal */}
      <ExerciseHistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        exerciseName={selectedExercise}
        slotKey={selectedSlotKey}
        fetchHistory={getExerciseHistory}
      />

      {/* Floating Rest Timer */}
      {draftState.sessionStarted && <FloatingRestTimer />}

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
