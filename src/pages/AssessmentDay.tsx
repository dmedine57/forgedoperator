import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRunningData } from '@/hooks/useRunningData';
import { useTrainingData } from '@/hooks/useTrainingData';
import { RUN_TEMPLATES } from '@/lib/runTemplates';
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
  MapPin,
  Target
} from 'lucide-react';

/**
 * Parse mm:ss time format to seconds
 */
function parseTimeToSeconds(timeStr: string): number | null {
  const match = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  
  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  
  if (seconds >= 60) return null;
  return minutes * 60 + seconds;
}

/**
 * Format seconds to mm:ss
 */
function formatSecondsToTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function AssessmentDay() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { trainingBlock } = useTrainingData();
  const { 
    logRunSession, 
    getRunLogForToday,
    checkAssessmentWeek,
    planKey,
    runPlanEnabled
  } = useRunningData();

  const template = RUN_TEMPLATES['assessment_3mi'];
  const existingLog = getRunLogForToday('assessment_3mi');
  
  // Calculate current week
  const getCurrentWeekNumber = () => {
    if (!trainingBlock?.start_date) return 1;
    const start = new Date(trainingBlock.start_date);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  };
  
  const currentWeek = getCurrentWeekNumber();
  const isValidAssessmentWeek = checkAssessmentWeek(currentWeek);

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
    
    const seconds = parseTimeToSeconds(value);
    if (seconds === null) {
      setTimeError('Use format mm:ss (e.g., 24:30)');
    } else if (seconds < 300) { // Less than 5 minutes is unrealistic
      setTimeError('Time seems too fast');
    } else if (seconds > 3600) { // More than 60 minutes
      setTimeError('Time seems too slow');
    } else {
      setTimeError('');
    }
  };

  // If not assessment week or run plan disabled, show message
  if (!runPlanEnabled || !isValidAssessmentWeek) {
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
                    : 'The 3-Mile Assessment is only available during Week 4 of the Tactical 3-Mile plan.'}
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
    const seconds = parseTimeToSeconds(timeInput);
    if (!seconds || timeError) {
      toast({
        variant: 'destructive',
        title: 'Invalid Time',
        description: 'Please enter a valid time in mm:ss format.',
      });
      return;
    }

    setIsLogging(true);
    
    // Convert seconds to minutes for duration_min
    const durationMin = Math.round(seconds / 60);
    
    const result = await logRunSession(
      'assessment_3mi',
      durationMin,
      3.0, // Always 3 miles
      undefined, // No RPE for max effort
      notes || undefined,
      seconds // Store exact time in seconds
    );

    setIsLogging(false);

    if (result.success) {
      toast({
        title: 'Assessment Complete!',
        description: `3-Mile time: ${formatSecondsToTime(seconds)} logged.`,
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
              <h1 className="text-lg font-mono font-bold">3-MILE ASSESSMENT</h1>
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
                    3-Mile Assessment logged today
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {existingLog.time_seconds && (
                <div className="flex items-center gap-2 text-lg font-mono font-bold text-green-400">
                  <Clock className="w-5 h-5" />
                  <span>{formatSecondsToTime(existingLog.time_seconds)}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm font-mono">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span>3.0 miles</span>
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">3-MILE ASSESSMENT</h1>
            <p className="text-xs font-mono text-muted-foreground">WEEK {currentWeek} • TACTICAL 3-MILE</p>
          </div>
          <Trophy className="w-6 h-6 text-amber-500" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Mission Briefing */}
        <Card className="bg-amber-950/30 border-amber-600/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-amber-500/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <CardTitle className="font-mono text-amber-400">{template.title.toUpperCase()}</CardTitle>
                <CardDescription className="font-mono text-xs text-amber-300/80">
                  {template.duration} • {template.rpe}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-background/50 rounded p-3">
              <p className="text-sm font-mono text-foreground/90">{template.instruction}</p>
            </div>
            
            <div className="bg-amber-500/10 rounded p-3 border border-amber-500/20">
              <p className="text-xs font-mono text-amber-400 mb-1">MISSION OBJECTIVE</p>
              <p className="text-sm font-mono text-foreground/80">
                Complete 3 miles as fast as possible. Record your exact finish time.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Mission Controls */}
        {!missionStarted ? (
          <Button 
            className="w-full font-mono py-6 text-lg bg-amber-600 hover:bg-amber-700"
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
                Record your 3-mile time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Time Input */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  FINISH TIME (mm:ss) *
                </Label>
                <Input
                  type="text"
                  placeholder="e.g., 24:30"
                  value={timeInput}
                  onChange={(e) => validateTime(e.target.value)}
                  className={`font-mono text-lg ${timeError ? 'border-destructive' : ''}`}
                />
                {timeError && (
                  <p className="text-xs text-destructive font-mono">{timeError}</p>
                )}
              </div>

              {/* Distance (fixed) */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  DISTANCE
                </Label>
                <div className="bg-muted/50 rounded p-3 font-mono text-sm">
                  3.0 miles (fixed)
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
                className="w-full font-mono py-6 bg-amber-600 hover:bg-amber-700"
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
    </div>
  );
}