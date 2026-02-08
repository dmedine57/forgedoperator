import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { startOfWeek, addDays, format } from 'date-fns';
import { useCrossFitData } from '@/hooks/useCrossFitData';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { CrossFitSession, CrossFitExercise, ScaleOption, CROSSFIT_PLANS, getSessionTimerConfig } from '@/lib/crossfitTemplates';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import FatigueWarningBanner from '@/components/FatigueWarningBanner';
import { TimerPanel } from '@/components/TimerPanel';
import { TimerResult } from '@/hooks/useWorkoutTimer';
import { 
  ArrowLeft, 
  Flame, 
  Play, 
  CheckCircle2, 
  Clock, 
  Target,
  Activity,
  AlertTriangle,
  Dumbbell,
  Scale,
  Zap
} from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function CrossFitDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { 
    getCrossFitSessionForDay, 
    getSessionDayNumber, 
    currentWeekNumber,
    planKey,
    logCrossFitSession 
  } = useCrossFitData();
  const { getMostSevereWarning } = useFatigueWarnings();
  const { getCompletionForDate, isLoading: completionsLoading, refetch: refetchCompletions } = useSessionCompletions();
  
  const dayIndexNum = parseInt(dayIndex || '0', 10);
  const fatigueWarning = getMostSevereWarning(dayIndexNum);
  const session = getCrossFitSessionForDay(dayIndexNum);
  const sessionDayNumber = getSessionDayNumber(dayIndexNum);
  const currentPlan = CROSSFIT_PLANS[planKey];
  
  // Calculate the correct date for this day of the week (same logic as Week view)
  const targetDate = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
    return addDays(weekStart, dayIndexNum);
  }, [dayIndexNum]);
  
  const sessionDateStr = format(targetDate, 'yyyy-MM-dd');
  
  // Check if already completed via date-based lookup
  const existingCompletion = getCompletionForDate(targetDate, 'crossfit');
  const isVariantB = planKey === 'crossfit_forge_fire_v1';
  const isVariantC = planKey === 'crossfit_operator_engine_v1';
  const isVariantD = planKey === 'crossfit_peak_test_v1';
  
  // Session state
  const [sessionStarted, setSessionStarted] = useState(false);
  const [scaleOption, setScaleOption] = useState<ScaleOption>('rx');
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());
  
  // Logging inputs
  const [strengthWeight, setStrengthWeight] = useState<string>('');
  const [strengthReps, setStrengthReps] = useState<string>('');
  const [metconScore, setMetconScore] = useState<string>('');
  const [sessionRpe, setSessionRpe] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  
  // Summary state
  const [showSummary, setShowSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timerElapsed, setTimerElapsed] = useState<number>(0);
  
  // Timer config
  const timerConfig = session ? getSessionTimerConfig(session) : null;
  const sessionTimerId = `crossfit_${dayIndexNum}_${currentWeekNumber}`;
  
  // Handle timer completion - autofill time for "for_time" metcons
  const handleTimerComplete = useCallback((result: TimerResult) => {
    if (session?.metcon.scoreType === 'time' && result.elapsed_sec > 0) {
      const mins = Math.floor(result.elapsed_sec / 60);
      const secs = result.elapsed_sec % 60;
      setMetconScore(`${mins}:${secs.toString().padStart(2, '0')}`);
    }
  }, [session]);

  const handleStartSession = () => {
    setSessionStarted(true);
    toast({ title: 'CrossFit Mission Started', description: 'Execute each section with intent.' });
  };

  const toggleSection = (section: string) => {
    setCompletedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const handleCompleteSession = async () => {
    if (!session || !sessionDayNumber) return;
    
    setIsSubmitting(true);
    
    // Use the calculated sessionDateStr to ensure correct date logging
    const { error } = await logCrossFitSession({
      session_date: sessionDateStr,
      plan_key: planKey,
      day_number: sessionDayNumber,
      week_number: currentWeekNumber,
      strength_exercise: session.strength?.[0]?.name,
      strength_weight_lb: strengthWeight ? parseFloat(strengthWeight) : undefined,
      strength_reps: strengthReps ? parseInt(strengthReps) : undefined,
      metcon_name: session.metcon.name,
      metcon_score: metconScore || undefined,
      metcon_score_type: session.metcon.scoreType,
      scale_option: scaleOption,
      rpe: sessionRpe || undefined,
      notes: notes || undefined,
      scheduled_session_id: undefined,
    });
    
    setIsSubmitting(false);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
      return;
    }
    
    // Refetch completions so Week view updates immediately
    await refetchCompletions();
    setShowSummary(true);
  };

  if (!session) {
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
              <p className="font-mono text-muted-foreground">NO CROSSFIT MISSION</p>
              <p className="text-sm text-muted-foreground mt-2">No session scheduled for this day.</p>
              <Button variant="outline" className="mt-6" onClick={() => navigate('/week')}>
                Back to Week
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Show completed state if already done
  if (existingCompletion || showSummary) {
    const summaryData = existingCompletion?.summary || {};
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
                CROSSFIT MISSION COMPLETE
              </CardTitle>
              <CardDescription className="text-center font-mono">
                {session.title.toUpperCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-3">
                <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  EXECUTION SUMMARY
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-mono font-bold text-primary">
                      {summaryData.strength_weight_lb || strengthWeight || '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">TOP SET (lb)</p>
                  </div>
                  <div>
                    <p className="text-lg font-mono font-bold">{summaryData.metcon_score || metconScore || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">METCON</p>
                  </div>
                  <div>
                    <p className="text-lg font-mono font-bold">{summaryData.rpe || sessionRpe || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">RPE</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Badge variant={(summaryData.scale_option || scaleOption) === 'rx' ? 'default' : 'secondary'} className="font-mono">
                  {(summaryData.scale_option || scaleOption || 'rx').toUpperCase()}
                </Badge>
              </div>
              {/* Muscle Map */}
              <WorkoutMuscleMap 
                modality="crossfit" 
                exercises={[...(session.metcon.rxExercises?.map(e => e.name) || []), ...(session.strength?.map(e => e.name) || [])]} 
              />
              {(summaryData.notes || notes) && (
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-1">AFTER ACTION NOTES</p>
                  <p className="text-sm">{summaryData.notes || notes}</p>
                </div>
              )}
              <div className="space-y-2 pt-2">
                <Button className="w-full font-mono" onClick={() => navigate('/week')}>
                  RETURN TO WEEK
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Summary screen - Mission Debrief
  if (showSummary) {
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
                CROSSFIT MISSION COMPLETE
              </CardTitle>
              <CardDescription className="text-center font-mono">
                {session.title.toUpperCase()}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Execution Summary */}
              <div className="bg-muted/30 rounded-lg p-3">
                <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  EXECUTION SUMMARY
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-mono font-bold text-primary">
                      {strengthWeight || '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">TOP SET (lb)</p>
                  </div>
                  <div>
                    <p className="text-lg font-mono font-bold">{metconScore || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">METCON</p>
                  </div>
                  <div>
                    <p className="text-lg font-mono font-bold">{sessionRpe || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">RPE</p>
                  </div>
                </div>
              </div>

              {/* Scale Option */}
              <div className="flex items-center justify-center gap-2">
                <Badge variant={scaleOption === 'rx' ? 'default' : 'secondary'} className="font-mono">
                  {scaleOption.toUpperCase()}
                </Badge>
              </div>

              {/* Notes */}
              {notes && (
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-1">AFTER ACTION NOTES</p>
                  <p className="text-sm">{notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-2 pt-2">
                <Button className="w-full font-mono" onClick={() => navigate('/week')}>
                  RETURN TO WEEK
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const renderExerciseList = (exercises: CrossFitExercise[], isWarmup?: boolean) => (
    <div className="space-y-2">
      {exercises.map((ex, idx) => (
        <div key={idx} className={`flex items-start gap-2 ${isWarmup ? 'text-sm' : ''}`}>
          <span className="font-mono text-muted-foreground">{ex.reps}</span>
          <div className="flex-1">
            <span className="font-mono">{ex.name}</span>
            {ex.notes && <p className="text-xs text-muted-foreground">{ex.notes}</p>}
            {scaleOption === 'scaled' && ex.scaledOption && (
              <p className="text-xs text-amber-400">→ {ex.scaledOption}</p>
            )}
            {scaleOption === 'limited' && ex.limitedOption && (
              <p className="text-xs text-blue-400">→ {ex.limitedOption}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );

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
              <Badge variant="outline" className="text-[10px] font-mono">
                WEEK {currentWeekNumber}
              </Badge>
            </div>
            <h1 className="text-lg font-mono font-bold">CROSSFIT MISSION</h1>
          </div>
          {sessionStarted && (
            <div className="text-xs font-mono text-primary">
              {completedSections.size}/4
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 pb-24">
        {/* Fatigue Warning */}
        {fatigueWarning && !sessionStarted && (
          <div className="mb-4">
            <FatigueWarningBanner warning={fatigueWarning} />
            {(fatigueWarning.severity === 'alert' || fatigueWarning.severity === 'critical') && (
              <div className="mt-2 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <p className="text-xs font-mono text-amber-400">
                    Consider using Scaled or Limited Equipment options today
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {!sessionStarted ? (
          // Pre-session view
          <div className="space-y-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 font-mono text-lg">
                      <Flame className="w-5 h-5 text-primary" />
                      {session.title.toUpperCase()}
                    </CardTitle>
                    <CardDescription className="font-mono">
                      Day {sessionDayNumber} • {session.duration}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="font-mono">
                    <Clock className="w-3 h-3 mr-1" />
                    {session.duration}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{session.focus}</p>
                {isVariantB && (
                  <div className="mt-3 bg-orange-500/10 border border-orange-500/30 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-orange-400" />
                      <p className="text-xs font-mono text-orange-400 font-bold">
                        Short. Sharp. Repeatable.
                      </p>
                    </div>
                  </div>
                )}
                {isVariantC && (
                  <div className="mt-3 bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-400" />
                      <p className="text-xs font-mono text-blue-400 font-bold">
                        Steady. Durable. Relentless.
                      </p>
                    </div>
                  </div>
                )}
                {isVariantD && (
                  <div className="mt-3 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-green-400" />
                      <p className="text-xs font-mono text-green-400 font-bold">
                        Sharp. Confident. Ready.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Scale Option Selection */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono flex items-center gap-2">
                  <Scale className="w-4 h-4 text-primary" />
                  SELECT SCALING
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={scaleOption} onValueChange={(v) => setScaleOption(v as ScaleOption)}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="rx" className="font-mono text-xs">RX</TabsTrigger>
                    <TabsTrigger value="scaled" className="font-mono text-xs">SCALED</TabsTrigger>
                    <TabsTrigger value="limited" className="font-mono text-xs">LIMITED</TabsTrigger>
                  </TabsList>
                  <TabsContent value="rx" className="mt-2">
                    <p className="text-xs text-muted-foreground">As prescribed. Full movement standards.</p>
                  </TabsContent>
                  <TabsContent value="scaled" className="mt-2">
                    <p className="text-xs text-muted-foreground">Modified weights and movements.</p>
                  </TabsContent>
                  <TabsContent value="limited" className="mt-2">
                    <p className="text-xs text-muted-foreground">Minimal equipment options (dumbbells, bodyweight).</p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Session Overview */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">SESSION OVERVIEW</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Warmup */}
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-2">WARM-UP (10 min)</p>
                  {renderExerciseList(session.warmup, true)}
                </div>

                {/* Skill Primer */}
                {session.skillPrimer && (
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-2">SKILL PRIMER (10-15 min)</p>
                    <div className="space-y-2">
                      {session.skillPrimer.map((skill, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-muted-foreground">{skill.sets}×{skill.reps}</span>
                          <div className="flex-1">
                            <span className="font-mono">{skill.name}</span>
                            {skill.notes && <p className="text-xs text-muted-foreground">{skill.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Strength */}
                {session.strength && (
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-2">STRENGTH (10-20 min)</p>
                    <div className="space-y-2">
                      {session.strength.map((str, idx) => (
                        <div key={idx} className="bg-primary/10 border border-primary/30 rounded p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Dumbbell className="w-4 h-4 text-primary" />
                            <span className="font-mono font-bold">{str.name}</span>
                          </div>
                          <p className="text-sm font-mono">{str.sets} × {str.reps} @ {str.intensity}</p>
                          {str.notes && <p className="text-xs text-muted-foreground mt-1">{str.notes}</p>}
                          {scaleOption !== 'rx' && str.scaledOption && (
                            <p className="text-xs text-amber-400 mt-1">→ {str.scaledOption}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Metcon */}
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-2">METCON ({session.metcon.timeFrame})</p>
                  <div className="bg-accent/10 border border-accent/30 rounded p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-accent" />
                        <span className="font-mono font-bold">{session.metcon.name}</span>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs">
                        {session.metcon.type.toUpperCase()}
                      </Badge>
                    </div>
                    {renderExerciseList(session.metcon.rxExercises)}
                    {scaleOption === 'scaled' && (
                      <p className="text-xs text-amber-400 mt-2 border-t border-border/30 pt-2">
                        {session.metcon.scaledNotes}
                      </p>
                    )}
                    {scaleOption === 'limited' && (
                      <p className="text-xs text-blue-400 mt-2 border-t border-border/30 pt-2">
                        {session.metcon.limitedNotes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Cooldown */}
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-2">COOL-DOWN (5-10 min)</p>
                  {renderExerciseList(session.cooldown, true)}
                </div>
              </CardContent>
            </Card>

            {/* Start Button */}
            <Button className="w-full font-mono py-6" onClick={handleStartSession}>
              <Play className="w-5 h-5 mr-2" />
              START MISSION
            </Button>
          </div>
        ) : (
          // Active session view
          <div className="space-y-4">
            {/* Timer Panel */}
            {timerConfig?.timer_type && (
              <TimerPanel
                sessionId={sessionTimerId}
                config={timerConfig}
                onTimerComplete={handleTimerComplete}
                onElapsedTimeChange={setTimerElapsed}
              />
            )}
            
            {/* Warm-up Section */}
            <Card className={`bg-card/50 border-border/50 ${completedSections.has('Warm-up') ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Warm-up')}>
                  <Checkbox checked={completedSections.has('Warm-up')} />
                  <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Warm-up') ? 'text-green-500 line-through' : ''}`}>
                    WARM-UP (10 min)
                  </CardTitle>
                </div>
              </CardHeader>
              {!completedSections.has('Warm-up') && (
                <CardContent className="pt-0">
                  {renderExerciseList(session.warmup, true)}
                </CardContent>
              )}
            </Card>

            {/* Skill/Strength Section */}
            <Card className={`bg-card/50 border-border/50 ${completedSections.has('Skill/Strength') ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Skill/Strength')}>
                  <Checkbox checked={completedSections.has('Skill/Strength')} />
                  <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Skill/Strength') ? 'text-green-500 line-through' : ''}`}>
                    {session.strength ? 'STRENGTH' : 'SKILL PRIMER'} (10-20 min)
                  </CardTitle>
                </div>
              </CardHeader>
              {!completedSections.has('Skill/Strength') && (
                <CardContent className="pt-0 space-y-3">
                  {session.skillPrimer && (
                    <div className="space-y-2">
                      {session.skillPrimer.map((skill, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-muted-foreground">{skill.sets}×{skill.reps}</span>
                          <div className="flex-1">
                            <span className="font-mono">{skill.name}</span>
                            {skill.notes && <p className="text-xs text-muted-foreground">{skill.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {session.strength && (
                    <div className="space-y-2">
                      {session.strength.map((str, idx) => (
                        <div key={idx} className="bg-primary/10 border border-primary/30 rounded p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Dumbbell className="w-4 h-4 text-primary" />
                            <span className="font-mono font-bold">{str.name}</span>
                          </div>
                          <p className="text-sm font-mono">{str.sets} × {str.reps} @ {str.intensity}</p>
                          {str.notes && <p className="text-xs text-muted-foreground mt-1">{str.notes}</p>}
                          {scaleOption !== 'rx' && str.scaledOption && (
                            <p className="text-xs text-amber-400 mt-1">→ {str.scaledOption}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>

            {/* Metcon Section */}
            <Card className={`bg-card/50 border-border/50 ${completedSections.has('Metcon') ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Metcon')}>
                  <Checkbox checked={completedSections.has('Metcon')} />
                  <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Metcon') ? 'text-green-500 line-through' : ''}`}>
                    METCON ({session.metcon.timeFrame})
                  </CardTitle>
                  <Badge variant="outline" className="font-mono text-xs">
                    {session.metcon.type.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              {!completedSections.has('Metcon') && (
                <CardContent className="pt-0">
                  <div className="bg-accent/10 border border-accent/30 rounded p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-accent" />
                      <span className="font-mono font-bold">{session.metcon.name}</span>
                    </div>
                    {renderExerciseList(session.metcon.rxExercises)}
                    {scaleOption === 'scaled' && (
                      <p className="text-xs text-amber-400 mt-2 border-t border-border/30 pt-2">
                        {session.metcon.scaledNotes}
                      </p>
                    )}
                    {scaleOption === 'limited' && (
                      <p className="text-xs text-blue-400 mt-2 border-t border-border/30 pt-2">
                        {session.metcon.limitedNotes}
                      </p>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Cool-down Section */}
            <Card className={`bg-card/50 border-border/50 ${completedSections.has('Cool-down') ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Cool-down')}>
                  <Checkbox checked={completedSections.has('Cool-down')} />
                  <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Cool-down') ? 'text-green-500 line-through' : ''}`}>
                    COOL-DOWN (5-10 min)
                  </CardTitle>
                </div>
              </CardHeader>
              {!completedSections.has('Cool-down') && (
                <CardContent className="pt-0">
                  {renderExerciseList(session.cooldown, true)}
                </CardContent>
              )}
            </Card>

            {/* Logging Inputs */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  LOG RESULTS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Strength Logging */}
                {session.strength && (
                  <div className="space-y-2">
                    <Label className="text-xs font-mono text-muted-foreground">
                      {session.strength[0].name.toUpperCase()} - TOP SET
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        placeholder="Weight (lb)"
                        value={strengthWeight}
                        onChange={(e) => setStrengthWeight(e.target.value)}
                        className="bg-background/50 font-mono"
                      />
                      <Input
                        type="number"
                        placeholder="Reps"
                        value={strengthReps}
                        onChange={(e) => setStrengthReps(e.target.value)}
                        className="bg-background/50 font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* Metcon Score */}
                <div className="space-y-2">
                  <Label className="text-xs font-mono text-muted-foreground">
                    METCON SCORE ({session.metcon.scoreType === 'rounds_reps' ? 'Rounds + Reps' : 
                      session.metcon.scoreType === 'time' ? 'Time' : 'Notes'})
                  </Label>
                  <Input
                    type="text"
                    placeholder={session.metcon.scoreType === 'rounds_reps' ? 'e.g., 4+12' : 
                      session.metcon.scoreType === 'time' ? 'e.g., 15:32' : 'Notes'}
                    value={metconScore}
                    onChange={(e) => setMetconScore(e.target.value)}
                    className="bg-background/50 font-mono"
                  />
                </div>

                {/* RPE */}
                <div className="space-y-2">
                  <Label className="text-xs font-mono text-muted-foreground">SESSION RPE</Label>
                  <div className="flex gap-1 flex-wrap">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rpe) => (
                      <Button
                        key={rpe}
                        variant={sessionRpe === rpe ? 'default' : 'outline'}
                        size="sm"
                        className="w-8 h-8 p-0 font-mono text-xs"
                        onClick={() => setSessionRpe(rpe)}
                      >
                        {rpe}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label className="text-xs font-mono text-muted-foreground">
                    AFTER ACTION NOTES
                  </Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record observations, adjustments, or notes..."
                    className="bg-background/50 font-mono text-sm resize-none"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Complete Button */}
            <Button 
              className="w-full font-mono py-6"
              onClick={handleCompleteSession}
              disabled={isSubmitting || completedSections.size < 4}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {isSubmitting ? 'LOGGING...' : 'MISSION COMPLETE'}
            </Button>

            {completedSections.size < 4 && (
              <p className="text-xs text-center text-muted-foreground font-mono">
                Complete all sections to finish mission
              </p>
            )}
          </div>
        )}
      </main>

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
