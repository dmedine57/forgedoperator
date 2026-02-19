import { useState, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { startOfWeek, addDays, format } from 'date-fns';
import { useHyroxData } from '@/hooks/useHyroxData';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { HyroxExercise, HyroxStrengthBlock, HyroxConditioning, HYROX_PLANS, getPhaseLabel } from '@/lib/hyroxTemplates';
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
import HyroxPerformanceLogger, { HyroxPerformanceData } from '@/components/HyroxPerformanceLogger';
import { TimerPanel } from '@/components/TimerPanel';
import { TimerConfig, TimerResult } from '@/hooks/useWorkoutTimer';
import { 
  ArrowLeft, 
  Trophy,
  Play, 
  CheckCircle2, 
  Clock, 
  Target,
  Activity,
  AlertTriangle,
  Dumbbell,
  Scale,
  Zap,
  Footprints,
  Timer
} from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type ScaleOption = 'rx' | 'scaled' | 'limited';

// Helper to format seconds to mm:ss
const formatSeconds = (seconds?: number): string => {
  if (!seconds) return '-';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Helper to parse conditioning time frame to seconds for timer
const parseConditioningDuration = (timeFrame: string): number | null => {
  // Match patterns like "15 min", "30-45 min", "15-18 min AMRAP", etc.
  const minMatch = timeFrame.match(/(\d+)(?:\s*[-–]\s*(\d+))?\s*min/i);
  if (minMatch) {
    // Use the higher number if a range, otherwise use the single number
    const duration = minMatch[2] ? parseInt(minMatch[2]) : parseInt(minMatch[1]);
    return duration * 60;
  }
  return null;
};

// Helper to generate timer config from conditioning
const getTimerConfigFromConditioning = (conditioning: HyroxConditioning): TimerConfig | null => {
  const { type, timeFrame } = conditioning;
  
  switch (type) {
    case 'amrap': {
      const durationSec = parseConditioningDuration(timeFrame);
      if (durationSec) {
        return { timer_type: 'amrap', duration_sec: durationSec };
      }
      break;
    }
    case 'for_time': {
      // For time uses count-up with optional cap
      const capSec = parseConditioningDuration(timeFrame);
      return { 
        timer_type: 'for_time', 
        duration_sec: capSec || 30 * 60 // Default 30 min cap
      };
    }
    case 'intervals': {
      // Parse intervals like "5×800m" - use 4 min work, 2:30 rest as typical
      const repMatch = timeFrame.match(/(\d+)[×x]/i);
      const rounds = repMatch ? parseInt(repMatch[1]) : 5;
      return {
        timer_type: 'intervals',
        interval_work_sec: 240, // 4 min typical 800m-1k interval
        interval_rest_sec: 150, // 2:30 rest
        interval_rounds: rounds,
      };
    }
    case 'rounds': {
      // For rounds-based, provide a simple count-up timer
      return { timer_type: 'for_time', duration_sec: 45 * 60 }; // 45 min cap
    }
    case 'steady': {
      // Zone 2 / steady state - simple duration timer
      const durationSec = parseConditioningDuration(timeFrame);
      if (durationSec) {
        return { timer_type: 'amrap', duration_sec: durationSec };
      }
      break;
    }
  }
  return null;
};

// Helper to get the appropriate score label and placeholder
const getConditioningScoreInfo = (type: HyroxConditioning['type']): { label: string; placeholder: string } => {
  switch (type) {
    case 'amrap':
      return { label: 'ROUNDS + REPS', placeholder: 'e.g., 5 rounds + 12 reps' };
    case 'for_time':
      return { label: 'COMPLETION TIME', placeholder: 'e.g., 18:32' };
    case 'rounds':
      return { label: 'ROUNDS COMPLETED', placeholder: 'e.g., 4 rounds' };
    case 'intervals':
      return { label: 'INTERVAL NOTES', placeholder: 'e.g., avg 3:45/800m' };
    case 'steady':
      return { label: 'DURATION / NOTES', placeholder: 'e.g., 45 min, felt good' };
    default:
      return { label: 'SCORE', placeholder: 'Enter result' };
  }
};

export default function HyroxDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { 
    getHyroxSessionForDay, 
    getSessionDayNumber, 
    currentWeekNumber,
    planKey,
    logHyroxSession 
  } = useHyroxData();
  const { getMostSevereWarning } = useFatigueWarnings();
  const { getCompletionForDate, refetch: refetchCompletions } = useSessionCompletions();
  
  const dayIndexNum = parseInt(dayIndex || '0', 10);
  const fatigueWarning = getMostSevereWarning(dayIndexNum);
  const session = getHyroxSessionForDay(dayIndexNum);
  const sessionDayNumber = getSessionDayNumber(dayIndexNum);
  const currentPlan = HYROX_PLANS[planKey];
  
  // Calculate the correct date for this day
  const targetDate = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
    return addDays(weekStart, dayIndexNum);
  }, [dayIndexNum]);
  
  const sessionDateStr = format(targetDate, 'yyyy-MM-dd');
  
  // Check if already completed
  const existingCompletion = getCompletionForDate(targetDate, 'hyrox');
  
  // Session state
  const [sessionStarted, setSessionStarted] = useState(false);
  const [scaleOption, setScaleOption] = useState<ScaleOption>('rx');
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());
  const [timerElapsed, setTimerElapsed] = useState<number>(0);
  
  // Logging inputs
  const [strengthWeight, setStrengthWeight] = useState<string>('');
  const [strengthReps, setStrengthReps] = useState<string>('');
  const [conditioningScore, setConditioningScore] = useState<string>('');
  const [sessionRpe, setSessionRpe] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  
  // Performance tracking data
  const [performanceData, setPerformanceData] = useState<HyroxPerformanceData>({
    stationTimes: {},
    runningSplits: [],
  });
  
  // Summary state
  const [showSummary, setShowSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Timer configuration based on conditioning type
  const timerConfig = useMemo(() => {
    if (!session) return null;
    return getTimerConfigFromConditioning(session.conditioning);
  }, [session]);

  // Session timer ID for persistence
  const sessionTimerId = `hyrox_${planKey}_w${currentWeekNumber}_d${sessionDayNumber}`;

  // Handle timer completion - auto-fill score for For Time workouts
  const handleTimerComplete = useCallback((result: TimerResult) => {
    if (session?.conditioning.type === 'for_time' && result.completed) {
      // Auto-fill the completion time
      const mins = Math.floor(result.elapsed_sec / 60);
      const secs = result.elapsed_sec % 60;
      setConditioningScore(`${mins}:${secs.toString().padStart(2, '0')}`);
      toast({ 
        title: 'Timer Complete!', 
        description: `Time captured: ${mins}:${secs.toString().padStart(2, '0')}`
      });
    } else if (session?.conditioning.type === 'amrap' && result.completed) {
      toast({ 
        title: 'AMRAP Complete!', 
        description: 'Enter your rounds + reps below'
      });
    }
  }, [session, toast]);

  const handleStartSession = () => {
    setSessionStarted(true);
    toast({ title: 'HYROX Mission Started', description: 'Execute each section with intent.' });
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
    
    const { error } = await logHyroxSession({
      session_date: sessionDateStr,
      plan_key: planKey,
      day_number: sessionDayNumber,
      week_number: currentWeekNumber,
      session_type: session.sessionType,
      strength_exercise: session.strength?.[0]?.name,
      strength_weight_lb: strengthWeight ? parseFloat(strengthWeight) : undefined,
      strength_reps: strengthReps ? parseInt(strengthReps) : undefined,
      conditioning_name: session.conditioning.name,
      conditioning_score: conditioningScore || undefined,
      conditioning_type: session.conditioning.type,
      scale_option: scaleOption,
      rpe: sessionRpe || undefined,
      notes: notes || undefined,
      // Performance tracking data
      station_times: Object.keys(performanceData.stationTimes).length > 0 ? performanceData.stationTimes : undefined,
      running_splits: performanceData.runningSplits.length > 0 ? performanceData.runningSplits : undefined,
      total_time_seconds: performanceData.totalTimeSeconds,
      avg_run_pace: performanceData.avgRunPace,
      avg_station_time: performanceData.avgStationTime,
    });
    
    setIsSubmitting(false);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
      return;
    }
    
    await refetchCompletions();
    setShowSummary(true);
  };

  // No session for this day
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
              <p className="font-mono text-muted-foreground">NO HYROX MISSION</p>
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

  // Show completed state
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
                HYROX MISSION COMPLETE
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
                    <p className="text-lg font-mono font-bold">{summaryData.conditioning_score || conditioningScore || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">CONDITIONING</p>
                  </div>
                  <div>
                    <p className="text-lg font-mono font-bold">{summaryData.rpe || sessionRpe || '-'}</p>
                    <p className="text-[10px] text-muted-foreground">RPE</p>
                  </div>
                </div>
              </div>
              
              {/* Performance Metrics Summary */}
              {(summaryData.total_time_seconds || performanceData.totalTimeSeconds) && (
                <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                    <Timer className="w-3 h-3" />
                    PERFORMANCE METRICS
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-lg font-mono font-bold text-primary">
                        {formatSeconds(summaryData.total_time_seconds || performanceData.totalTimeSeconds)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">TOTAL TIME</p>
                    </div>
                    <div>
                      <p className="text-lg font-mono font-bold">
                        {summaryData.avg_run_pace || performanceData.avgRunPace || '-'}
                      </p>
                      <p className="text-[10px] text-muted-foreground">AVG RUN</p>
                    </div>
                    <div>
                      <p className="text-lg font-mono font-bold">
                        {formatSeconds(summaryData.avg_station_time || performanceData.avgStationTime)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">AVG STATION</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-center gap-2">
                <Badge variant={(summaryData.scale_option || scaleOption) === 'rx' ? 'default' : 'secondary'} className="font-mono">
                  {(summaryData.scale_option || scaleOption || 'rx').toUpperCase()}
                </Badge>
              </div>
              {/* Muscle Map */}
              <WorkoutMuscleMap modality="hyrox" />
              {(summaryData.notes || notes) && (
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-1">AFTER ACTION NOTES</p>
                  <p className="text-sm">{summaryData.notes || notes}</p>
                </div>
              )}
              <Button className="w-full font-mono" onClick={() => navigate('/week')}>
                RETURN TO WEEK
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const renderExerciseList = (exercises: HyroxExercise[], isWarmup?: boolean) => (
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
          </div>
        </div>
      ))}
    </div>
  );

  const renderStrengthBlock = (blocks: HyroxStrengthBlock[]) => (
    <div className="space-y-2">
      {blocks.map((str, idx) => (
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
  );

  // Get phase info
  const plan = HYROX_PLANS[planKey];
  const weekIdx = plan ? ((currentWeekNumber - 1) % plan.weeks) % plan.weeklyStructure.length : 0;
  const currentPhase = plan?.weeklyStructure[weekIdx]?.phase || 'accumulation';
  const sectionCount = session.strength ? 4 : 3; // Warmup, Strength (optional), Conditioning, Cooldown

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
              <Badge variant="secondary" className="text-[10px] font-mono">
                {getPhaseLabel(currentPhase).toUpperCase()}
              </Badge>
            </div>
            <h1 className="text-lg font-mono font-bold">HYROX MISSION</h1>
          </div>
          {sessionStarted && (
            <div className="text-xs font-mono text-primary">
              {completedSections.size}/{sectionCount}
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
                    Consider using Scaled options today for recovery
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
                      <Trophy className="w-5 h-5 text-primary" />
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
                {currentPlan?.level === 'advanced' && (
                  <div className="mt-3 bg-orange-500/10 border border-orange-500/30 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-orange-400" />
                      <p className="text-xs font-mono text-orange-400 font-bold">
                        HYROX PRO: Race-Ready Intensity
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
                    <p className="text-xs text-muted-foreground">Modified weights and distances.</p>
                  </TabsContent>
                  <TabsContent value="limited" className="mt-2">
                    <p className="text-xs text-muted-foreground">Equipment substitutions available.</p>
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

                {/* Strength */}
                {session.strength && (
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-2">STRENGTH (15-20 min)</p>
                    {renderStrengthBlock(session.strength)}
                  </div>
                )}

                {/* Conditioning */}
                <div>
                  <p className="text-xs font-mono text-muted-foreground mb-2">
                    CONDITIONING ({session.conditioning.timeFrame})
                  </p>
                  <div className="bg-accent/10 border border-accent/30 rounded p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Footprints className="w-4 h-4 text-accent" />
                        <span className="font-mono font-bold">{session.conditioning.name}</span>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs">
                        {session.conditioning.type.toUpperCase()}
                      </Badge>
                    </div>
                    {renderExerciseList(session.conditioning.exercises)}
                    {session.conditioning.notes && (
                      <p className="text-xs text-muted-foreground mt-2 border-t border-border/30 pt-2">
                        {session.conditioning.notes}
                      </p>
                    )}
                    {scaleOption === 'scaled' && session.conditioning.scaledNotes && (
                      <p className="text-xs text-amber-400 mt-2 border-t border-border/30 pt-2">
                        {session.conditioning.scaledNotes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Accessory */}
                {session.accessory && session.accessory.length > 0 && (
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-2">ACCESSORY (optional)</p>
                    {renderExerciseList(session.accessory, true)}
                  </div>
                )}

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

            {/* Strength Section */}
            {session.strength && (
              <Card className={`bg-card/50 border-border/50 ${completedSections.has('Strength') ? 'opacity-60' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Strength')}>
                    <Checkbox checked={completedSections.has('Strength')} />
                    <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Strength') ? 'text-green-500 line-through' : ''}`}>
                      STRENGTH (15-20 min)
                    </CardTitle>
                  </div>
                </CardHeader>
                {!completedSections.has('Strength') && (
                  <CardContent className="pt-0">
                    {renderStrengthBlock(session.strength)}
                  </CardContent>
                )}
              </Card>
            )}

            {/* Conditioning Section with Timer */}
            <Card className={`bg-card/50 border-border/50 ${completedSections.has('Conditioning') ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Conditioning')}>
                  <Checkbox checked={completedSections.has('Conditioning')} />
                  <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Conditioning') ? 'text-green-500 line-through' : ''}`}>
                    CONDITIONING ({session.conditioning.timeFrame})
                  </CardTitle>
                  <Badge variant="outline" className="font-mono text-xs">
                    {session.conditioning.type.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              {!completedSections.has('Conditioning') && (
                <CardContent className="pt-0 space-y-3">
                  {/* Timer Panel - renders for AMRAP, For Time, Intervals */}
                  {timerConfig && (
                    <TimerPanel
                      sessionId={sessionTimerId}
                      config={timerConfig}
                      onTimerComplete={handleTimerComplete}
                      onElapsedTimeChange={setTimerElapsed}
                    />
                  )}
                  
                  <div className="bg-accent/10 border border-accent/30 rounded p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Footprints className="w-4 h-4 text-accent" />
                      <span className="font-mono font-bold">{session.conditioning.name}</span>
                    </div>
                    {renderExerciseList(session.conditioning.exercises)}
                    {scaleOption === 'scaled' && session.conditioning.scaledNotes && (
                      <p className="text-xs text-amber-400 mt-2 border-t border-border/30 pt-2">
                        {session.conditioning.scaledNotes}
                      </p>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Accessory Section */}
            {session.accessory && session.accessory.length > 0 && (
              <Card className={`bg-card/50 border-border/50 ${completedSections.has('Accessory') ? 'opacity-60' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleSection('Accessory')}>
                    <Checkbox checked={completedSections.has('Accessory')} />
                    <CardTitle className={`font-mono text-sm flex-1 ${completedSections.has('Accessory') ? 'text-green-500 line-through' : ''}`}>
                      ACCESSORY (optional)
                    </CardTitle>
                  </div>
                </CardHeader>
                {!completedSections.has('Accessory') && (
                  <CardContent className="pt-0">
                    {renderExerciseList(session.accessory, true)}
                  </CardContent>
                )}
              </Card>
            )}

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

                {/* Conditioning Score - context-aware labels */}
                <div className="space-y-2">
                  <Label className="text-xs font-mono text-muted-foreground">
                    {getConditioningScoreInfo(session.conditioning.type).label}
                  </Label>
                  <Input
                    type="text"
                    placeholder={getConditioningScoreInfo(session.conditioning.type).placeholder}
                    value={conditioningScore}
                    onChange={(e) => setConditioningScore(e.target.value)}
                    className="bg-background/50 font-mono"
                  />
                  {timerElapsed > 0 && session.conditioning.type === 'for_time' && !conditioningScore && (
                    <p className="text-xs text-muted-foreground">
                      <Clock className="w-3 h-3 inline mr-1" />
                      Timer elapsed: {formatSeconds(timerElapsed)} - complete timer for auto-fill
                    </p>
                  )}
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

            {/* Detailed Performance Tracking */}
            <HyroxPerformanceLogger
              session={session}
              onDataChange={setPerformanceData}
              initialData={performanceData}
            />
            <Button 
              className="w-full font-mono py-6"
              onClick={handleCompleteSession}
              disabled={isSubmitting || completedSections.size < sectionCount}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {isSubmitting ? 'LOGGING...' : 'MISSION COMPLETE'}
            </Button>

            {completedSections.size < sectionCount && (
              <p className="text-xs text-center text-muted-foreground font-mono">
                Complete all sections to finish mission
              </p>
            )}
          </div>
        )}
      </main>

      <KilroyFooter />
    </div>
  );
}
