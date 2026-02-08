import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { startOfWeek, addDays, format } from 'date-fns';
import { useRunningData } from '@/hooks/useRunningData';
import { useTrainingData } from '@/hooks/useTrainingData';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { useWorkoutDraft, generateDraftKey, CardioDraftState } from '@/hooks/useWorkoutDraft';
import { useAuth } from '@/hooks/useAuth';
import { RUN_TEMPLATES, RunSessionType, RUN_PLANS, RunLog } from '@/lib/runTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import FatigueWarningBanner from '@/components/FatigueWarningBanner';
import DraftResumeBanner from '@/components/DraftResumeBanner';
import { 
  ArrowLeft, 
  Play, 
  Check, 
  Clock, 
  Target,
  Footprints,
  TrendingUp,
  MapPin
} from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Calculate current week number based on a start date
 */
function getCurrentWeekNumber(startDate?: string): number {
  if (!startDate) return 1;
  const start = new Date(startDate);
  const today = new Date();
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7) + 1;
}

export default function RunDay() {
  const navigate = useNavigate();
  const { dayIndex } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const { trainingBlock } = useTrainingData();
  const { 
    getRunSessionForDayIndex, 
    getRunProgress, 
    getRunLogForToday,
    logRunSession,
    isRunDay,
    planKey,
    getPrescriptionForSession,
    getCurrentPlan 
  } = useRunningData();
  const { getMostSevereWarning } = useFatigueWarnings();
  const { getCompletionForDate, isLoading: completionsLoading } = useSessionCompletions();

  const dayNum = parseInt(dayIndex || '0');
  const dayName = DAYS[dayNum];
  const fatigueWarning = getMostSevereWarning(dayNum);
  
  // Calculate the target date for this day
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const targetDate = addDays(weekStart, dayNum);
  const targetDateStr = format(targetDate, 'yyyy-MM-dd');
  
  // Get run session for this day
  const sessionType = getRunSessionForDayIndex(dayNum);
  const template = sessionType ? RUN_TEMPLATES[sessionType] : null;
  const progress = sessionType ? getRunProgress(sessionType) : null;
  
  // Check if already completed via date-based lookup for this specific day
  const existingCompletion = getCompletionForDate(targetDate, 'run');
  
  // Fetch existing log asynchronously (backup check)
  const [existingLog, setExistingLog] = useState<RunLog | null>(null);
  const [logLoading, setLogLoading] = useState(true);
  
  useEffect(() => {
    if (sessionType) {
      getRunLogForToday(sessionType).then(log => {
        setExistingLog(log);
        setLogLoading(false);
      });
    } else {
      setLogLoading(false);
    }
  }, [sessionType, getRunLogForToday]);
  
  // Get plan-specific prescription
  const currentWeek = getCurrentWeekNumber(trainingBlock?.start_date);
  const prescription = sessionType ? getPrescriptionForSession(sessionType, currentWeek) : null;
  const currentPlan = getCurrentPlan();

  // Draft key for persistence
  const draftKey = useMemo(() => 
    generateDraftKey(user?.id, targetDateStr, 'run', dayNum),
    [user?.id, targetDateStr, dayNum]
  );

  // Initial draft state
  const initialDraftState: CardioDraftState = useMemo(() => ({
    workoutType: 'run',
    sessionType: sessionType || '',
    dayIndex: dayNum,
    sessionStarted: false,
    durationMin: progress?.suggested_duration_min?.toString() || '',
    distanceMi: '',
    timeInput: '',
    rpe: '',
    notes: '',
    lastUpdated: Date.now()
  }), [sessionType, dayNum, progress?.suggested_duration_min]);

  // Use draft hook
  const {
    draftState,
    setDraftState,
    showResumeBanner,
    resumeDraft,
    discardDraft,
    clearDraft,
    saveDraft
  } = useWorkoutDraft<CardioDraftState>({
    draftKey,
    initialState: initialDraftState,
    debounceMs: 300
  });

  const [isLogging, setIsLogging] = useState(false);

  // If not a run day, redirect
  if (!isRunDay(dayNum) || !template || !sessionType) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="font-mono">NO RUN MISSION</CardTitle>
            <CardDescription>
              This day is not scheduled for a run mission.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/week')} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Week
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (logLoading || completionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono animate-pulse">Loading...</p>
      </div>
    );
  }

  // No scheduled session ID needed - we track by date now

  const handleComplete = async () => {
    setIsLogging(true);
    
    const result = await logRunSession(
      sessionType,
      draftState.durationMin ? parseInt(draftState.durationMin) : undefined,
      draftState.distanceMi ? parseFloat(draftState.distanceMi) : undefined,
      draftState.rpe ? parseInt(draftState.rpe) : undefined,
      draftState.notes || undefined,
      undefined, // timeSeconds
      undefined, // scheduledSessionId - not needed, we track by date
      undefined, // programInstanceId
      targetDateStr // session date for this specific day
    );

    setIsLogging(false);

    if (result.success) {
      clearDraft(); // Clear draft on success
      toast({
        title: 'Run Mission Complete',
        description: `${template.title} logged successfully.`,
      });
      navigate('/week');
    } else {
      saveDraft(); // Save draft on failure
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Your progress is safe. ' + (result.error || 'Failed to log run.'),
      });
    }
  };

  // Already completed (check completion first, then log as fallback)
  const completionData = existingCompletion?.summary;
  if (existingCompletion || existingLog) {
    const displayData = completionData || existingLog;
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
              <p className="text-xs font-mono text-muted-foreground">RUN MISSION</p>
            </div>
          </div>
        </header>

        <main className="flex-1 container mx-auto px-4 py-6">
          <Card className="bg-green-950/40 border-green-600/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-600/20 flex items-center justify-center">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="font-mono text-green-500">MISSION COMPLETE</CardTitle>
                  <CardDescription className="font-mono text-green-400/80">
                    {template.title} logged today
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {(displayData?.duration_min || displayData?.duration_min === 0) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData.duration_min} min</span>
                </div>
              )}
              {(displayData?.distance_mi || displayData?.distance_mi === 0) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData.distance_mi} mi</span>
                </div>
              )}
              {displayData?.rpe && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span>RPE {displayData.rpe}</span>
                </div>
              )}
              {displayData?.notes && (
                <p className="text-sm text-muted-foreground italic">{displayData.notes}</p>
              )}
            </CardContent>
          </Card>

          {/* Muscle Map */}
          <div className="mt-4">
            <WorkoutMuscleMap modality="run" />
          </div>

          <Button 
            variant="outline" 
            className="w-full mt-6 font-mono"
            onClick={() => navigate('/week')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            BACK TO WEEK
          </Button>
        </main>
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
            <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
            <p className="text-xs font-mono text-muted-foreground">RUN MISSION</p>
          </div>
          <Footprints className="w-6 h-6 text-primary" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Resume Banner */}
        {showResumeBanner && (
          <DraftResumeBanner
            onResume={resumeDraft}
            onDiscard={discardDraft}
            workoutType="run session"
          />
        )}

        {/* Fatigue Warning */}
        {fatigueWarning && !draftState.sessionStarted && (
          <FatigueWarningBanner warning={fatigueWarning} />
        )}

        {/* Mission Briefing */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center">
                <Footprints className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="font-mono">{template.title.toUpperCase()}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {currentPlan.name} • Week {currentWeek}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Plan-specific prescription or default */}
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">TODAY'S PRESCRIPTION</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="font-mono text-sm">
                    {prescription?.duration || template.duration}
                  </span>
                </div>
                {(prescription?.structure || template.structure) && (
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-primary mt-0.5" />
                    <span className="font-mono text-sm">
                      {prescription?.structure || template.structure}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="font-mono text-sm">
                    {prescription?.rpe || template.rpe}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-background/50 rounded p-3">
              <p className="text-sm font-mono text-foreground/90">{template.instruction}</p>
            </div>

          </CardContent>
        </Card>

        {/* Mission Controls */}
        {!draftState.sessionStarted ? (
          <Button 
            className="w-full font-mono py-6 text-lg"
            onClick={() => setDraftState(prev => ({ ...prev, sessionStarted: true }))}
          >
            <Play className="w-5 h-5 mr-2" />
            START RUN MISSION
          </Button>
        ) : (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">MISSION LOG</CardTitle>
              <CardDescription className="font-mono text-xs">
                Record your run details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Duration */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  DURATION (min)
                </Label>
                <Input
                  type="number"
                  placeholder={progress?.suggested_duration_min?.toString() || '20'}
                  value={draftState.durationMin}
                  onChange={(e) => setDraftState(prev => ({ ...prev, durationMin: e.target.value }))}
                  className="font-mono"
                />
              </div>

              {/* Distance (optional) */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  DISTANCE (mi) - Optional
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 3.5"
                  value={draftState.distanceMi}
                  onChange={(e) => setDraftState(prev => ({ ...prev, distanceMi: e.target.value }))}
                  className="font-mono"
                />
              </div>

              {/* RPE */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  RPE (1-10) - Optional
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  placeholder="e.g., 6"
                  value={draftState.rpe}
                  onChange={(e) => setDraftState(prev => ({ ...prev, rpe: e.target.value }))}
                  className="font-mono"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">AFTER ACTION NOTES</Label>
                <Textarea
                  placeholder="How did it feel? Any observations..."
                  value={draftState.notes}
                  onChange={(e) => setDraftState(prev => ({ ...prev, notes: e.target.value }))}
                  className="font-mono min-h-[80px]"
                />
              </div>

              <Button 
                className="w-full font-mono py-6"
                onClick={handleComplete}
                disabled={isLogging}
              >
                <Check className="w-5 h-5 mr-2" />
                {isLogging ? 'LOGGING...' : 'MISSION COMPLETE'}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
