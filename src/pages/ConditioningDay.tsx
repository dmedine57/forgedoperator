import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTrainingData } from '@/hooks/useTrainingData';
import { useConditioningData } from '@/hooks/useConditioningData';
import { useScheduledSessions } from '@/hooks/useScheduledSessions';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { useToast } from '@/hooks/use-toast';
import { 
  ConditioningType, 
  CONDITIONING_TEMPLATES, 
  CONDITIONING_ROTATION 
} from '@/lib/conditioningTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Zap, 
  Clock, 
  CheckCircle2, 
  X, 
  RefreshCw,
  Activity,
  Wind,
  Flame,
  Dumbbell
} from 'lucide-react';
import KilroyFooter from '@/components/KilroyFooter';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TYPE_ICONS: Record<ConditioningType, React.ReactNode> = {
  aerobic_base: <Wind className="w-5 h-5" />,
  intervals: <Flame className="w-5 h-5" />,
  chassis: <Dumbbell className="w-5 h-5" />,
};

export default function ConditioningDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { trainingBlock, loading } = useTrainingData();
  const trainingDays = trainingBlock?.training_days || [];
  
  const { 
    getConditioningForDay, 
    swapConditioningType, 
    logConditioningMission,
    isConditioningDay 
  } = useConditioningData(trainingDays);
  const { getSessionForDate } = useScheduledSessions();
  const { getCompletionForSession } = useSessionCompletions();
  const dayIndexNum = parseInt(dayIndex || '0', 10);
  
  // Get scheduled session and check completion
  const today = new Date();
  const scheduledSession = getSessionForDate(today, 'conditioning');
  const existingCompletion = scheduledSession ? getCompletionForSession(scheduledSession.id) : undefined;
  const [conditioningType, setConditioningType] = useState<ConditioningType | null>(null);
  const [swapDialogOpen, setSwapDialogOpen] = useState(false);
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [showDebrief, setShowDebrief] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedModality, setSelectedModality] = useState<string>('');

  useEffect(() => {
    if (!loading && trainingDays.length > 0) {
      const type = getConditioningForDay(dayIndexNum);
      setConditioningType(type);
    }
  }, [loading, trainingDays, dayIndexNum, getConditioningForDay]);

  const handleSwap = (newType: ConditioningType) => {
    swapConditioningType(dayIndexNum, newType);
    setConditioningType(newType);
    setSwapDialogOpen(false);
    toast({ title: 'Mission Swapped', description: `Switched to ${CONDITIONING_TEMPLATES[newType].title}` });
  };

  const handleComplete = async () => {
    if (!conditioningType) return;
    setIsSubmitting(true);
    
    // Get the scheduled session for today to get the scheduled_session_id
    const today = new Date();
    const scheduledSession = getSessionForDate(today, 'conditioning');
    
    const result = await logConditioningMission(
      dayIndexNum,
      conditioningType,
      'completed',
      {
        durationMinutes: duration ? parseInt(duration) : undefined,
        modality: selectedModality || undefined,
        notes: notes || undefined,
        scheduledSessionId: scheduledSession?.id,
      }
    );

    if (result.success) {
      setShowDebrief(true);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsSubmitting(false);
  };

  const handleSkip = async () => {
    if (!conditioningType) return;
    setIsSubmitting(true);
    
    // Get the scheduled session for today
    const today = new Date();
    const scheduledSession = getSessionForDate(today, 'conditioning');
    
    const result = await logConditioningMission(
      dayIndexNum,
      conditioningType,
      'skipped',
      {
        notes: notes || undefined,
        scheduledSessionId: scheduledSession?.id,
      }
    );

    if (result.success) {
      toast({ title: 'Mission Skipped', description: 'Logged as skipped.' });
      navigate('/week');
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
    setIsSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">LOADING MISSION...</div>
      </div>
    );
  }

  // Redirect if this is actually a lifting day
  if (!isConditioningDay(dayIndexNum)) {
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
              <p className="font-mono text-muted-foreground">This is a lifting day.</p>
              <Button variant="outline" className="mt-6" onClick={() => navigate(`/workout/${dayIndexNum}`)}>
                Go to Workout
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!conditioningType) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground font-mono">No conditioning assigned</div>
      </div>
    );
  }

  const template = CONDITIONING_TEMPLATES[conditioningType];

  // Debrief screen (show if completed or has existing completion)
  if (showDebrief || existingCompletion) {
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
                MISSION COMPLETE
              </CardTitle>
              <CardDescription className="text-center font-mono">
                {template.title}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-3">
                <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  EXECUTION SUMMARY
                </p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xl font-mono font-bold text-primary">
                      {summaryData.duration_min || duration || '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">DURATION (min)</p>
                  </div>
                  <div>
                    <p className="text-xl font-mono font-bold">
                      {summaryData.modality || selectedModality || (template.exercises ? 'Circuit' : '-')}
                    </p>
                    <p className="text-[10px] text-muted-foreground">MODALITY</p>
                  </div>
                </div>
              </div>

              {(summaryData.notes || notes) && (
                <div className="bg-muted/20 rounded-lg p-3">
                  <p className="text-xs font-mono text-muted-foreground mb-1">AFTER ACTION NOTES</p>
                  <p className="text-sm font-mono">{summaryData.notes || notes}</p>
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <p className="text-xs text-muted-foreground font-mono">{DAY_NAMES[dayIndexNum]}</p>
            <h1 className="text-lg font-mono font-bold">CONDITIONING MISSION</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="space-y-4 max-w-md mx-auto">
          {/* Mission Card */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-primary/20 flex items-center justify-center text-primary">
                    {TYPE_ICONS[conditioningType]}
                  </div>
                  <div>
                    <CardTitle className="font-mono text-lg">{template.title}</CardTitle>
                    <CardDescription className="font-mono text-xs">{template.subtitle}</CardDescription>
                  </div>
                </div>
                <Dialog open={swapDialogOpen} onOpenChange={setSwapDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="font-mono text-xs">
                      <RefreshCw className="w-3 h-3 mr-1" />
                      SWAP
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="font-mono">SWAP MISSION</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                      {CONDITIONING_ROTATION.map((type) => (
                        <Button
                          key={type}
                          variant={type === conditioningType ? 'default' : 'outline'}
                          className="w-full justify-start font-mono"
                          onClick={() => handleSwap(type)}
                        >
                          <span className="mr-2">{TYPE_ICONS[type]}</span>
                          {CONDITIONING_TEMPLATES[type].title}
                        </Button>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Duration & Structure */}
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono text-muted-foreground">{template.duration}</span>
                {template.structure && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="font-mono text-muted-foreground">{template.structure}</span>
                  </>
                )}
              </div>

              {/* Instruction */}
              <div className="bg-muted/30 rounded-lg p-3">
                <p className="text-xs font-mono text-muted-foreground mb-1">MISSION DIRECTIVE</p>
                <p className="text-sm font-mono">{template.instruction}</p>
              </div>

              {/* Exercises (for Chassis) */}
              {template.exercises && template.exercises.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-mono text-muted-foreground">CIRCUIT</p>
                  {template.exercises.map((ex, idx) => (
                    <div key={idx} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                      <span className="w-6 h-6 rounded bg-muted flex items-center justify-center text-xs font-mono">
                        {idx + 1}
                      </span>
                      <span className="font-mono text-sm flex-1">{ex.name}</span>
                      <span className="text-xs text-primary font-mono">{ex.reps}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Modalities (for Aerobic/Intervals) */}
              {template.modalities.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-mono text-muted-foreground">SELECT MODALITY</p>
                  <div className="flex flex-wrap gap-2">
                    {template.modalities.map((mod) => (
                      <Button
                        key={mod.id}
                        variant={selectedModality === mod.id ? 'default' : 'outline'}
                        size="sm"
                        className="font-mono text-xs"
                        onClick={() => setSelectedModality(mod.id)}
                      >
                        {mod.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Logging Section */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm">LOG MISSION</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono text-muted-foreground">DURATION (minutes)</Label>
                <Input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g., 25"
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono text-muted-foreground">AFTER ACTION NOTES</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record observations, adjustments..."
                  className="font-mono text-sm resize-none"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 font-mono"
              onClick={handleSkip}
              disabled={isSubmitting}
            >
              <X className="w-4 h-4 mr-2" />
              SKIP MISSION
            </Button>
            <Button
              className="flex-1 font-mono"
              onClick={handleComplete}
              disabled={isSubmitting}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              MISSION COMPLETE
            </Button>
          </div>
        </div>
      </main>

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
