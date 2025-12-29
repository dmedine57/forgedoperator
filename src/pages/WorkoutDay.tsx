import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTrainingData, WorkoutWithItems } from '@/hooks/useTrainingData';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { 
  ArrowLeft, 
  Dumbbell, 
  Play, 
  CheckCircle2, 
  Clock, 
  Target,
  ChevronDown,
  ChevronUp 
} from 'lucide-react';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function WorkoutDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { workouts, loading, logWorkoutCompletion } = useTrainingData();
  
  const [workout, setWorkout] = useState<WorkoutWithItems | null>(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  const [rpe, setRpe] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dayIndexNum = parseInt(dayIndex || '0', 10);

  useEffect(() => {
    if (!loading && workouts.length > 0) {
      const found = workouts.find(w => w.day_index === dayIndexNum);
      setWorkout(found || null);
    }
  }, [workouts, loading, dayIndexNum]);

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

  const allCompleted = workout?.items.length === completedExercises.size && completedExercises.size > 0;

  const handleCompleteSession = async () => {
    if (!workout) return;

    setIsSubmitting(true);
    const { error } = await logWorkoutCompletion(workout.id, rpe || undefined, notes || undefined);
    setIsSubmitting(false);

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      setShowSummary(true);
    }
  };

  if (loading) {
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

  // Summary screen
  if (showSummary) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <h1 className="text-lg font-mono font-bold">MISSION DEBRIEF</h1>
          </div>
        </header>
        <main className="flex-1 container mx-auto px-4 py-8">
          <Card className="bg-card/50 border-border/50 max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="font-mono text-center text-green-500">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
                MISSION COMPLETE
              </CardTitle>
              <CardDescription className="text-center">
                {workout.title} completed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-muted/50 rounded p-3">
                  <p className="text-2xl font-mono font-bold text-primary">{workout.items.length}</p>
                  <p className="text-xs text-muted-foreground">TASKS</p>
                </div>
                {rpe && (
                  <div className="bg-muted/50 rounded p-3">
                    <p className="text-2xl font-mono font-bold text-primary">{rpe}</p>
                    <p className="text-xs text-muted-foreground">RPE</p>
                  </div>
                )}
              </div>
              {notes && (
                <div className="bg-muted/50 rounded p-3">
                  <p className="text-xs text-muted-foreground mb-1">AFTER ACTION NOTES</p>
                  <p className="text-sm">{notes}</p>
                </div>
              )}
              <Button className="w-full" onClick={() => navigate('/week')}>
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
                {workout.items.map((item, index) => (
                  <div key={item.id} className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0">
                    <span className="w-6 h-6 rounded bg-muted flex items-center justify-center text-xs font-mono">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-mono text-sm">{item.name}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{item.sets} sets × {item.reps}</span>
                        {item.intensity && (
                          <span className="text-xs text-primary">{item.intensity}</span>
                        )}
                        {item.rest_seconds && (
                          <span className="text-xs text-muted-foreground">{item.rest_seconds}s rest</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                          <p className={`font-mono font-medium ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                            {item.name}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-2">
                          <div className="flex items-center gap-1 text-sm">
                            <Target className="w-3 h-3 text-primary" />
                            <span>{item.sets} × {item.reps}</span>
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
                        {item.notes && (
                          <p className="text-xs text-muted-foreground mt-2">{item.notes}</p>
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
                  {/* RPE Selection */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-mono">RPE (Optional)</p>
                    <div className="flex flex-wrap gap-2">
                      {[6, 7, 8, 9, 10].map(value => (
                        <Button
                          key={value}
                          variant={rpe === value ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setRpe(rpe === value ? null : value)}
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
    </div>
  );
}
