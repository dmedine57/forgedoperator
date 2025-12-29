import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCyclingData } from '@/hooks/useCyclingData';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { BIKE_TEMPLATES, BikeSessionType } from '@/lib/cyclingTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import FatigueWarningBanner from '@/components/FatigueWarningBanner';
import { 
  ArrowLeft, 
  Play, 
  Check, 
  Clock, 
  Target,
  Bike,
  TrendingUp,
  MapPin
} from 'lucide-react';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function BikeDay() {
  const navigate = useNavigate();
  const { dayIndex } = useParams();
  const { toast } = useToast();
  const { 
    getBikeSessionForDayIndex, 
    getBikeProgress, 
    getBikeLogForToday,
    logBikeSession,
    isBikeDay 
  } = useCyclingData();
  const { getMostSevereWarning } = useFatigueWarnings();

  const dayNum = parseInt(dayIndex || '0');
  const dayName = DAYS[dayNum];
  const fatigueWarning = getMostSevereWarning(dayNum);
  
  // Get bike session for this day
  const sessionType = getBikeSessionForDayIndex(dayNum);
  const template = sessionType ? BIKE_TEMPLATES[sessionType] : null;
  const progress = sessionType ? getBikeProgress(sessionType) : null;
  const existingLog = sessionType ? getBikeLogForToday(sessionType) : null;

  // Form state
  const [missionStarted, setMissionStarted] = useState(false);
  const [durationMin, setDurationMin] = useState<string>(
    progress?.suggested_duration_min?.toString() || ''
  );
  const [distanceMi, setDistanceMi] = useState<string>('');
  const [rpe, setRpe] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isLogging, setIsLogging] = useState(false);

  // If not a bike day, redirect
  if (!isBikeDay(dayNum) || !template || !sessionType) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Bike className="w-8 h-8 text-muted-foreground" />
              <div>
                <CardTitle className="font-mono">NO BIKE MISSION</CardTitle>
                <CardDescription>No bike mission scheduled for {dayName}.</CardDescription>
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
    setIsLogging(true);
    
    const result = await logBikeSession(
      sessionType,
      durationMin ? parseInt(durationMin) : undefined,
      distanceMi ? parseFloat(distanceMi) : undefined,
      rpe ? parseInt(rpe) : undefined,
      notes || undefined
    );

    setIsLogging(false);

    if (result.success) {
      toast({
        title: 'Bike Mission Complete',
        description: `${template.title} logged successfully.`,
      });
      navigate('/week');
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error || 'Failed to log ride.',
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
              <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
              <p className="text-xs font-mono text-muted-foreground">BIKE MISSION</p>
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
              {existingLog.duration_min && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{existingLog.duration_min} min</span>
                </div>
              )}
              {existingLog.distance_mi && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{existingLog.distance_mi} miles</span>
                </div>
              )}
              {existingLog.rpe && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span>RPE {existingLog.rpe}</span>
                </div>
              )}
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
            <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
            <p className="text-xs font-mono text-muted-foreground">BIKE MISSION</p>
          </div>
          <Bike className="w-6 h-6 text-primary" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Fatigue Warning */}
        {fatigueWarning && !missionStarted && (
          <FatigueWarningBanner warning={fatigueWarning} />
        )}

        {/* Mission Briefing */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center">
                <Bike className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="font-mono">{template.title.toUpperCase()}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {template.duration} • {template.rpe}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{template.instruction}</p>
            {template.structure && (
              <div className="bg-muted/30 rounded p-3">
                <p className="text-xs font-mono text-muted-foreground mb-1">STRUCTURE</p>
                <p className="text-sm font-mono">{template.structure}</p>
              </div>
            )}
            
            {/* Suggested Target */}
            {progress && (
              <div className="bg-primary/5 rounded p-3 border border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <p className="text-xs font-mono text-primary">SUGGESTED TARGET</p>
                </div>
                <p className="font-mono text-lg">
                  {sessionType === 'intervals_ride' 
                    ? `${progress.suggested_reps || 6} rounds`
                    : `${progress.suggested_duration_min} min`}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mission Controls */}
        {!missionStarted ? (
          <Button 
            className="w-full font-mono py-6 text-lg"
            onClick={() => setMissionStarted(true)}
          >
            <Play className="w-5 h-5 mr-2" />
            START MISSION
          </Button>
        ) : (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">MISSION DEBRIEF</CardTitle>
              <CardDescription className="font-mono text-xs">
                Record your {template.title.toLowerCase()} details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Duration */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  DURATION (minutes)
                </Label>
                <Input
                  type="number"
                  placeholder={progress?.suggested_duration_min?.toString() || '30'}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="font-mono"
                />
              </div>

              {/* Distance (optional) */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  DISTANCE (miles, optional)
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 12.5"
                  value={distanceMi}
                  onChange={(e) => setDistanceMi(e.target.value)}
                  className="font-mono"
                />
              </div>

              {/* RPE */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  RPE (1–10)
                </Label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Rate of Perceived Exertion"
                  value={rpe}
                  onChange={(e) => setRpe(e.target.value)}
                  className="font-mono"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">AFTER ACTION NOTES</Label>
                <Textarea
                  placeholder="How did it feel? Any observations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
    </div>
  );
}
