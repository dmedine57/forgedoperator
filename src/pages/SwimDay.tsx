import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useSwimmingData } from '@/hooks/useSwimmingData';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { useAuth } from '@/hooks/useAuth';
import { SWIM_TEMPLATES, SwimPlanPrescription } from '@/lib/swimTemplates';
import { EXERCISE_LIBRARY } from '@/lib/exerciseLibraryData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { startOfWeek, addDays, format } from 'date-fns';
import { ArrowLeft, Play, Check, Clock, Target, Waves, Timer, BookOpen, History } from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';
import SwimHistoryDrawer from '@/components/SwimHistoryDrawer';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function SwimDay() {
  const navigate = useNavigate();
  const { dayIndex } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const {
    getSwimSessionForDayIndex,
    getSwimLogForDate,
    logSwimSession,
    isSwimDay,
    swimPlanKey,
    currentWeekNumber,
  } = useSwimmingData();
  const { getCompletionForDate, isLoading: completionsLoading } = useSessionCompletions();

  const dayNum = parseInt(dayIndex || '0');
  const dayName = DAYS[dayNum];
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const targetDate = addDays(weekStart, dayNum);
  const targetDateStr = format(targetDate, 'yyyy-MM-dd');

  const sessionInfo = getSwimSessionForDayIndex(dayNum);
  const sessionType = sessionInfo?.sessionType;
  const prescription = sessionInfo?.prescription;
  const weekNumber = sessionInfo?.weekNumber || 1;
  const template = sessionType ? SWIM_TEMPLATES[sessionType] : null;

  const existingCompletion = getCompletionForDate(targetDate, 'swim');

  const [existingLog, setExistingLog] = useState<any>(null);
  const [logLoading, setLogLoading] = useState(true);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [durationMin, setDurationMin] = useState('');
  const [distanceM, setDistanceM] = useState('');
  const [rpe, setRpe] = useState('');
  const [notes, setNotes] = useState('');
  const [isLogging, setIsLogging] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const isTestSwim = sessionType === 'test_1600m';

  // Find relevant swim exercise library entries for the current prescription
  const swimLibraryEntries = useMemo(() => {
    const swimExercises = EXERCISE_LIBRARY.filter(e => e.modality === 'swim');
    if (!prescription) return swimExercises.filter(e => e.key === 'freestyle_swim');
    
    const prescriptionText = `${prescription.warmup} ${prescription.drillSet || ''} ${prescription.mainSet} ${prescription.cooldown || ''}`.toLowerCase();
    
    const matched: typeof swimExercises = [];
    // Always include freestyle for main swim sessions
    const freestyle = swimExercises.find(e => e.key === 'freestyle_swim');
    if (freestyle) matched.push(freestyle);
    
    // Match drills mentioned in prescription
    if (prescriptionText.includes('catch-up') || prescriptionText.includes('catch up')) {
      const entry = swimExercises.find(e => e.key === 'catch_up_drill');
      if (entry) matched.push(entry);
    }
    if (prescriptionText.includes('fingertip drag') || prescriptionText.includes('fingertip')) {
      const entry = swimExercises.find(e => e.key === 'fingertip_drag');
      if (entry) matched.push(entry);
    }
    if (prescriptionText.includes('drill')) {
      const breathing = swimExercises.find(e => e.key === 'freestyle_breathing');
      if (breathing && !matched.includes(breathing)) matched.push(breathing);
      const sideKick = swimExercises.find(e => e.key === 'side_kick_drill');
      if (sideKick && !matched.includes(sideKick)) matched.push(sideKick);
    }
    if (prescriptionText.includes('pull')) {
      const entry = swimExercises.find(e => e.key === 'pull_buoy_swim');
      if (entry) matched.push(entry);
    }
    
    return matched;
  }, [prescription]);

  useEffect(() => {
    if (sessionType) {
      getSwimLogForDate(targetDateStr, sessionType).then((log) => {
        setExistingLog(log);
        setLogLoading(false);
      });
    } else {
      setLogLoading(false);
    }
  }, [sessionType, targetDateStr, getSwimLogForDate]);

  if (!isSwimDay(dayNum) || !template || !sessionType) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Waves className="w-8 h-8 text-muted-foreground" />
              <div>
                <CardTitle className="font-mono">NO SWIM MISSION</CardTitle>
                <CardDescription>No swim mission scheduled for {dayName}.</CardDescription>
              </div>
            </div>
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

  if (logLoading || completionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono animate-pulse">Loading...</p>
      </div>
    );
  }

  const handleComplete = async () => {
    setIsLogging(true);
    const result = await logSwimSession(
      sessionType,
      durationMin ? parseInt(durationMin) : undefined,
      distanceM ? parseInt(distanceM) : (isTestSwim ? 1600 : undefined),
      rpe ? parseInt(rpe) : undefined,
      notes || undefined,
      undefined, // timeSeconds
      undefined, // scheduledSessionId
      undefined, // programInstanceId
      targetDateStr,
    );
    setIsLogging(false);

    if (result.success) {
      toast({ title: 'Swim Mission Complete', description: `${template.title} logged successfully.` });
      navigate('/week');
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error || 'Failed to log swim.' });
    }
  };

  // Already completed
  if (existingCompletion || existingLog) {
    const displayData = existingCompletion?.summary || existingLog;
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
              <p className="text-xs font-mono text-muted-foreground">SWIM MISSION</p>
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
              {displayData?.duration_min && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData.duration_min} min</span>
                </div>
              )}
              {displayData?.distance_m && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Waves className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData.distance_m}m</span>
                </div>
              )}
              {displayData?.rpe && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span>RPE {displayData.rpe}</span>
                </div>
              )}
            </CardContent>
          </Card>
          {/* Muscle Map */}
          <div className="mt-4">
            <WorkoutMuscleMap modality="swim" />
          </div>
          <Button variant="outline" className="w-full mt-6 font-mono" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            BACK TO WEEK
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
            <p className="text-xs font-mono text-muted-foreground">SWIM MISSION • WEEK {weekNumber}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setShowHistory(true)}>
            <History className="w-5 h-5" />
          </Button>
          <Waves className="w-6 h-6 text-primary" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Mission Briefing */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center">
                <Waves className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="font-mono">{template.title.toUpperCase()}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {prescription ? `${prescription.totalDistance} • ${prescription.rpe}` : `${template.duration} • ${template.rpe}`}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{template.instruction}</p>

            {/* Prescription details */}
            {prescription && (
              <div className="space-y-2">
                <div className="bg-muted/30 rounded p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-1">WARM-UP</p>
                  <p className="text-sm font-mono">{prescription.warmup}</p>
                </div>
                {prescription.drillSet && (
                  <div className="bg-muted/30 rounded p-3">
                    <p className="text-xs font-mono text-muted-foreground mb-1">DRILL SET</p>
                    <p className="text-sm font-mono">{prescription.drillSet}</p>
                  </div>
                )}
                <div className="bg-primary/10 rounded p-3 border border-primary/20">
                  <p className="text-xs font-mono text-primary mb-1">MAIN SET</p>
                  <p className="text-sm font-mono">{prescription.mainSet}</p>
                </div>
                {prescription.cooldown && (
                  <div className="bg-muted/30 rounded p-3">
                    <p className="text-xs font-mono text-muted-foreground mb-1">COOL-DOWN</p>
                    <p className="text-sm font-mono">{prescription.cooldown}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Drill & Technique Reference */}
        {swimLibraryEntries.length > 0 && (
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                TECHNIQUE REFERENCE
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {swimLibraryEntries.map((entry) => (
                <Link
                  key={entry.key}
                  to={`/exercise-library?search=${encodeURIComponent(entry.name)}&modality=swim`}
                  className="flex items-center justify-between p-3 rounded bg-muted/30 hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Waves className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-sm font-mono font-medium group-hover:text-primary transition-colors">{entry.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{entry.coachingCues[0]}</p>
                    </div>
                  </div>
                  <BookOpen className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Start / Log */}
        {!sessionStarted ? (
          <Button className="w-full h-14 font-mono text-lg" onClick={() => setSessionStarted(true)}>
            <Play className="w-5 h-5 mr-2" />
            BEGIN SWIM MISSION
          </Button>
        ) : (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">LOG RESULTS</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-mono text-xs">DURATION (min)</Label>
                  <Input
                    type="number"
                    placeholder="e.g., 35"
                    value={durationMin}
                    onChange={(e) => setDurationMin(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-mono text-xs">DISTANCE (meters)</Label>
                  <Input
                    type="number"
                    placeholder={isTestSwim ? '1600' : 'e.g., 1200'}
                    value={distanceM}
                    onChange={(e) => setDistanceM(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-mono text-xs">RPE (1–10)</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  placeholder="e.g., 6"
                  value={rpe}
                  onChange={(e) => setRpe(e.target.value)}
                  className="font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-mono text-xs">NOTES (optional)</Label>
                <Textarea
                  placeholder="How did it feel? Breathing? Pacing?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="font-mono"
                  rows={3}
                />
              </div>

              <Button
                className="w-full h-12 font-mono"
                onClick={handleComplete}
                disabled={isLogging}
              >
                {isLogging ? 'SAVING...' : 'COMPLETE MISSION'}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
      <KilroyFooter />
      <SwimHistoryDrawer isOpen={showHistory} onClose={() => setShowHistory(false)} />
    </div>
  );
}
