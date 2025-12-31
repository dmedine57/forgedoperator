import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRunningData } from '@/hooks/useRunningData';
import { useTrainingData } from '@/hooks/useTrainingData';
import { RUN_TEMPLATES, RunSessionType, RunLog } from '@/lib/runTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Play, 
  Check, 
  Clock, 
  Trophy,
  MapPin
} from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';

// Assessment type configs
const ASSESSMENT_CONFIGS: Record<string, { 
  sessionType: RunSessionType; 
  distance: number; 
  minTime: number; 
  maxTime: number;
  allowsPausing?: boolean;
  timeFormat: 'mm:ss' | 'hh:mm:ss';
}> = {
  assessment_3mi: { sessionType: 'assessment_3mi', distance: 3.0, minTime: 300, maxTime: 3600, timeFormat: 'mm:ss' },
  assessment_1mi: { sessionType: 'assessment_1mi', distance: 1.0, minTime: 180, maxTime: 900, timeFormat: 'mm:ss' },
  tt_5k: { sessionType: 'tt_5k', distance: 3.1, minTime: 600, maxTime: 3600, timeFormat: 'mm:ss' },
  assessment_2mi: { sessionType: 'assessment_2mi', distance: 2.0, minTime: 240, maxTime: 1800, timeFormat: 'mm:ss' },
  tt_10k: { sessionType: 'tt_10k', distance: 6.2, minTime: 1200, maxTime: 5400, timeFormat: 'mm:ss' },
  tt_half: { sessionType: 'tt_half', distance: 13.1, minTime: 3600, maxTime: 18000, timeFormat: 'hh:mm:ss', allowsPausing: true },
};

/**
 * Parse time format to seconds (supports mm:ss and hh:mm:ss)
 */
function parseTimeToSeconds(timeStr: string, format: 'mm:ss' | 'hh:mm:ss'): number | null {
  if (format === 'hh:mm:ss') {
    // Support both h:mm:ss and hh:mm:ss
    const match = timeStr.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
    if (!match) return null;
    
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const seconds = parseInt(match[3], 10);
    
    if (minutes >= 60 || seconds >= 60) return null;
    return hours * 3600 + minutes * 60 + seconds;
  } else {
    const match = timeStr.match(/^(\d{1,3}):(\d{2})$/);
    if (!match) return null;
    
    const minutes = parseInt(match[1], 10);
    const seconds = parseInt(match[2], 10);
    
    if (seconds >= 60) return null;
    return minutes * 60 + seconds;
  }
}

/**
 * Format seconds to time string
 */
function formatSecondsToTime(totalSeconds: number, includeHours: boolean = false): string {
  if (includeHours || totalSeconds >= 3600) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function AssessmentDay() {
  const navigate = useNavigate();
  const { assessmentType } = useParams<{ assessmentType: string }>();
  const { toast } = useToast();
  const { trainingBlock } = useTrainingData();
  const { 
    logRunSession, 
    getRunLogForToday,
    getAssessmentInfoForWeek,
    runPlanEnabled
  } = useRunningData();

  // Get config for this assessment type
  const config = assessmentType ? ASSESSMENT_CONFIGS[assessmentType] : null;
  const template = config ? RUN_TEMPLATES[config.sessionType] : null;
  
  // Fetch existing log asynchronously
  const [existingLog, setExistingLog] = useState<RunLog | null>(null);
  const [logLoading, setLogLoading] = useState(true);
  
  useEffect(() => {
    if (config) {
      getRunLogForToday(config.sessionType).then(log => {
        setExistingLog(log);
        setLogLoading(false);
      });
    } else {
      setLogLoading(false);
    }
  }, [config, getRunLogForToday]);
  
  // Calculate current week
  const getCurrentWeekNumber = () => {
    if (!trainingBlock?.start_date) return 1;
    const start = new Date(trainingBlock.start_date);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  };
  
  const currentWeek = getCurrentWeekNumber();
  const assessmentInfo = getAssessmentInfoForWeek(currentWeek);
  const isValidAssessment = assessmentInfo.hasAssessment && 
    assessmentInfo.assessmentType === assessmentType;

  // Form state
  const [missionStarted, setMissionStarted] = useState(false);
  const [timeInput, setTimeInput] = useState<string>('');
  const [timeError, setTimeError] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isLogging, setIsLogging] = useState(false);

  // Validate time input
  const validateTime = (value: string) => {
    setTimeInput(value);
    if (!value) {
      setTimeError('Time is required');
      return;
    }
    
    const timeFormat = config?.timeFormat || 'mm:ss';
    const seconds = parseTimeToSeconds(value, timeFormat);
    if (seconds === null) {
      setTimeError(timeFormat === 'hh:mm:ss' ? 'Use format h:mm:ss (e.g., 1:45:30)' : 'Use format mm:ss (e.g., 24:30)');
    } else if (config && seconds < config.minTime) {
      setTimeError('Time seems too fast');
    } else if (config && seconds > config.maxTime) {
      setTimeError('Time seems too slow');
    } else {
      setTimeError('');
    }
  };

  // If not valid assessment or run plan disabled, show message
  if (!runPlanEnabled || !isValidAssessment || !config || !template) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-muted-foreground" />
              <div>
                <CardTitle className="font-mono">ASSESSMENT NOT AVAILABLE</CardTitle>
                <CardDescription>
                  {!runPlanEnabled 
                    ? 'Enable Run Plan in your profile to access assessments.'
                    : 'This assessment is not available for the current week or plan.'}
                </CardDescription>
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

  const handleComplete = async () => {
    const timeFormat = config?.timeFormat || 'mm:ss';
    const seconds = parseTimeToSeconds(timeInput, timeFormat);
    if (!seconds || timeError) {
      toast({
        variant: 'destructive',
        title: 'Invalid Time',
        description: `Please enter a valid time in ${timeFormat} format.`,
      });
      return;
    }

    setIsLogging(true);
    
    // Convert seconds to minutes for duration_min
    const durationMin = Math.round(seconds / 60);
    
    const result = await logRunSession(
      config.sessionType,
      durationMin,
      config.distance,
      undefined, // No RPE for max effort
      notes || undefined,
      seconds // Store exact time in seconds
    );

    setIsLogging(false);

    if (result.success) {
      toast({
        title: 'Assessment Complete!',
        description: `${template.title} time: ${formatSecondsToTime(seconds)} logged.`,
      });
      navigate('/week');
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to log assessment.',
      });
    }
  };

  // Loading state
  if (logLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono animate-pulse">Loading...</p>
      </div>
    );
  }

  // Already completed today
  if (existingLog) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-mono font-bold">{template.title.toUpperCase()}</h1>
              <p className="text-xs font-mono text-muted-foreground">WEEK {currentWeek}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 container mx-auto px-4 py-6">
          <Card className="bg-green-950/40 border-green-600/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-600/20 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="font-mono text-green-500">ASSESSMENT COMPLETE</CardTitle>
                  <CardDescription className="font-mono text-green-400/80">
                    {template.title} logged today
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {existingLog.time_seconds && (
                <div className="flex items-center gap-2 text-lg font-mono font-bold text-green-400">
                  <Clock className="w-5 h-5" />
                  <span>{formatSecondsToTime(existingLog.time_seconds, config.timeFormat === 'hh:mm:ss')}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm font-mono">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>{config.distance} miles</span>
              </div>
              {existingLog.notes && (
                <p className="text-sm text-muted-foreground italic">{existingLog.notes}</p>
              )}
            </CardContent>
          </Card>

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

  // Color scheme for assessment styling
  const colorScheme = assessmentInfo.isRequired
    ? { bg: 'bg-amber-950/40', border: 'border-amber-600/50', text: 'text-amber-500', subtext: 'text-amber-400/80', iconBg: 'bg-amber-500/10', btn: 'bg-amber-600 hover:bg-amber-700' }
    : { bg: 'bg-blue-950/40', border: 'border-blue-600/50', text: 'text-blue-400', subtext: 'text-blue-300/80', iconBg: 'bg-blue-500/10', btn: 'bg-blue-600 hover:bg-blue-700' };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">{template.title.toUpperCase()}</h1>
            <p className="text-xs font-mono text-muted-foreground">
              WEEK {currentWeek} • {assessmentInfo.isRequired ? 'REQUIRED' : 'OPTIONAL'}
            </p>
          </div>
          <Trophy className={`w-6 h-6 ${colorScheme.text}`} />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Mission Briefing */}
        <Card className={`${colorScheme.bg} ${colorScheme.border}`}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded ${colorScheme.iconBg} flex items-center justify-center`}>
                <Trophy className={`w-6 h-6 ${colorScheme.text}`} />
              </div>
              <div>
                <CardTitle className={`font-mono ${colorScheme.text}`}>{template.title.toUpperCase()}</CardTitle>
                <CardDescription className={`font-mono text-xs ${colorScheme.subtext}`}>
                  {template.duration} • {template.rpe}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-background/50 rounded p-3">
              <p className="text-sm font-mono text-foreground/90">{template.instruction}</p>
            </div>
            
            <div className={`${colorScheme.iconBg} rounded p-3 border ${colorScheme.border}`}>
              <p className={`text-xs font-mono ${colorScheme.text} mb-1`}>MISSION OBJECTIVE</p>
              <p className="text-sm font-mono text-foreground/80">
                Complete {config.distance} {config.distance === 1 ? 'mile' : 'miles'} and record your total elapsed time.
              </p>
              {config.allowsPausing && (
                <p className="text-xs font-mono text-muted-foreground mt-2 italic">
                  Pausing is allowed. Enter your total elapsed time including any breaks.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Mission Controls */}
        {!missionStarted ? (
          <Button 
            className={`w-full font-mono py-6 text-lg ${colorScheme.btn}`}
            onClick={() => setMissionStarted(true)}
          >
            <Play className="w-5 h-5 mr-2" />
            START ASSESSMENT
          </Button>
        ) : (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">MISSION DEBRIEF</CardTitle>
              <CardDescription className="font-mono text-xs">
                Record your {template.title.toLowerCase()} time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Time Input */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  TOTAL ELAPSED TIME ({config.timeFormat === 'hh:mm:ss' ? 'h:mm:ss' : 'mm:ss'}) *
                </Label>
                <Input
                  type="text"
                  placeholder={config.timeFormat === 'hh:mm:ss' ? 'e.g., 1:45:30' : 'e.g., 24:30'}
                  value={timeInput}
                  onChange={(e) => validateTime(e.target.value)}
                  className={`font-mono text-lg ${timeError ? 'border-destructive' : ''}`}
                />
                {timeError && (
                  <p className="text-xs text-destructive font-mono">{timeError}</p>
                )}
                {config.allowsPausing && (
                  <p className="text-xs text-muted-foreground font-mono">
                    Include any pause time in your total.
                  </p>
                )}
              </div>

              {/* Distance (fixed) */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  DISTANCE
                </Label>
                <div className="bg-muted/50 rounded p-3 font-mono text-sm">
                  {config.distance} {config.distance === 1 ? 'mile' : 'miles'} (fixed)
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">AFTER ACTION NOTES</Label>
                <Textarea
                  placeholder="Conditions, how you felt, splits..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="font-mono min-h-[80px]"
                />
              </div>

              <Button 
                className={`w-full font-mono py-6 ${colorScheme.btn}`}
                onClick={handleComplete}
                disabled={isLogging || !!timeError || !timeInput}
              >
                <Check className="w-5 h-5 mr-2" />
                {isLogging ? 'LOGGING...' : 'LOG ASSESSMENT'}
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