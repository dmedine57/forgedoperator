import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useRebuildData } from '@/hooks/useRebuildData';
import { useSessionCompletions } from '@/hooks/useSessionCompletions';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { startOfWeek, addDays, format } from 'date-fns';
import { REBUILD_WORKOUTS, REBUILD_PROGRESSION, RebuildExercise } from '@/lib/rebuildTemplates';
import { EXERCISE_LIBRARY } from '@/lib/exerciseLibraryData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  ArrowLeft,
  Heart,
  CheckCircle2,
  Clock,
  Target,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import KilroyFooter from '@/components/KilroyFooter';
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

// Helper to find matching library entry for an exercise
function findLibraryEntry(exerciseName: string) {
  // Try exact match first
  let entry = EXERCISE_LIBRARY.find(
    e => e.name.toLowerCase() === exerciseName.toLowerCase()
  );
  
  if (!entry) {
    // Try partial match - exercise name contains library name or vice versa
    entry = EXERCISE_LIBRARY.find(
      e => exerciseName.toLowerCase().includes(e.name.toLowerCase()) ||
           e.name.toLowerCase().includes(exerciseName.toLowerCase())
    );
  }
  
  return entry;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function RebuildDay() {
  const { dayIndex } = useParams<{ dayIndex: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { getRebuildSessionForDay, currentWeekNumber, rebuildDays } = useRebuildData();
  const { isDateCompleted, refetch: refetchCompletions } = useSessionCompletions();
  
  const isPreview = searchParams.get('preview') === 'true';
  const dayIdx = parseInt(dayIndex || '0', 10);
  const session = getRebuildSessionForDay(dayIdx);
  
  // Calculate session date
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const sessionDate = addDays(weekStart, dayIdx);
  const isCompleted = isDateCompleted(sessionDate, 'rebuild');
  
  // Form state
  const [notes, setNotes] = useState('');
  const [rpe, setRpe] = useState(5);
  const [isLogging, setIsLogging] = useState(false);
  const [showBriefing, setShowBriefing] = useState(true);
  const [showProgression, setShowProgression] = useState(false);
  
  // Get progression guidance based on week
  const getProgressionGuidance = () => {
    if (currentWeekNumber <= 2) return REBUILD_PROGRESSION.weeks1_2;
    if (currentWeekNumber <= 4) return REBUILD_PROGRESSION.weeks3_4;
    return REBUILD_PROGRESSION.weeks5_plus;
  };
  
  const progression = getProgressionGuidance();
  
  if (!session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="font-mono text-muted-foreground">No Rebuild session scheduled for this day.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/week')}>
            Back to Week
          </Button>
        </div>
      </div>
    );
  }
  
  const handleComplete = async () => {
    if (!supabase || !user || isPreview) return;
    
    // Enforce RPE cap
    if (rpe > 6) {
      toast({
        variant: 'destructive',
        title: 'RPE Too High',
        description: 'Rebuild sessions are capped at RPE 6. Lower intensity is the goal.',
      });
      return;
    }
    
    setIsLogging(true);
    
    try {
      // Log to strength_logs with rebuild-specific data
      const { error } = await supabase.from('strength_logs').insert({
        user_id: user.id,
        session_date: format(sessionDate, 'yyyy-MM-dd'),
        program_key: 'rebuild_4',
        day_index: dayIdx,
        rpe,
        notes,
      });
      
      if (error) throw error;
      
      // Also mark in session_completions
      await supabase.from('session_completions').upsert({
        user_id: user.id,
        scheduled_session_id: `rebuild_${format(sessionDate, 'yyyy-MM-dd')}_${dayIdx}`,
        session_date: format(sessionDate, 'yyyy-MM-dd'),
        modality: 'rebuild',
        summary: { rpe, notes, session_title: session.title },
        completed_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,scheduled_session_id',
      });
      
      await refetchCompletions();
      
      toast({
        title: 'Mission Complete',
        description: 'Rebuild session logged. Great work building your foundation!',
      });
      
      navigate('/week');
    } catch (err: any) {
      console.error('Error logging rebuild session:', err);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: err.message || 'Failed to log session',
      });
    } finally {
      setIsLogging(false);
    }
  };
  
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
              <Heart className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-mono font-bold">{session.title.toUpperCase()}</h1>
            </div>
            <p className="text-xs font-mono text-muted-foreground">
              {DAYS[dayIdx]} • Week {currentWeekNumber} • Rebuild Program
            </p>
          </div>
          {isCompleted && (
            <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/50">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              COMPLETE
            </Badge>
          )}
        </div>
      </header>

      {/* Preview Banner */}
      {isPreview && (
        <div className="bg-blue-950/40 border-b border-blue-600/50 px-4 py-2">
          <p className="text-xs font-mono text-blue-300 text-center">
            Preview Mode — Logging disabled
          </p>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 space-y-4">
        {/* RPE Cap Warning */}
        <Card className="bg-amber-950/40 border-amber-600/50">
          <CardHeader className="py-3 px-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <CardTitle className="font-mono text-sm text-amber-500">
                RPE CAPPED AT 5-6
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-amber-400/80 font-mono">
              This is a rebuild session. Focus on control, not intensity. Never push to failure.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Mission Briefing */}
        <Collapsible open={showBriefing} onOpenChange={setShowBriefing}>
          <Card className="bg-card/50 border-border/50">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <CardTitle className="font-mono text-sm">MISSION BRIEFING</CardTitle>
                  </div>
                  {showBriefing ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0 pb-4 px-4">
                <p className="text-sm text-muted-foreground mb-3">{session.focus}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {session.exercises.length} exercises
                  </Badge>
                  <Badge variant="secondary" className="text-[10px]">
                    Tempo focus
                  </Badge>
                  <Badge variant="secondary" className="text-[10px]">
                    Movement confidence
                  </Badge>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Progression Guidance */}
        <Collapsible open={showProgression} onOpenChange={setShowProgression}>
          <Card className="bg-primary/5 border-primary/30">
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" />
                    <CardTitle className="font-mono text-sm text-primary">
                      WEEK {currentWeekNumber} FOCUS: {progression.focus.toUpperCase()}
                    </CardTitle>
                  </div>
                  {showProgression ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="pt-0 pb-4 px-4">
                <p className="text-xs text-muted-foreground">{progression.notes}</p>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>

        {/* Exercises */}
        <div className="space-y-3">
          <h3 className="font-mono text-sm text-muted-foreground">EXERCISES</h3>
          {session.exercises.map((exercise, idx) => (
            <ExerciseCard key={idx} exercise={exercise} index={idx + 1} />
          ))}
        </div>

        {/* Logging Section - only if not preview and not already completed */}
        {!isPreview && !isCompleted && (
          <Card className="bg-card/50 border-border/50 mt-6">
            <CardHeader className="py-3 px-4">
              <CardTitle className="font-mono text-sm">MISSION DEBRIEF</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* RPE Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-mono text-xs">SESSION RPE (max 6)</Label>
                  <span className={`font-mono text-sm ${rpe > 6 ? 'text-destructive' : 'text-primary'}`}>
                    {rpe}
                  </span>
                </div>
                <Slider
                  value={[rpe]}
                  onValueChange={(v) => setRpe(v[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="py-2"
                />
                {rpe > 6 && (
                  <p className="text-xs text-destructive font-mono">
                    ⚠️ RPE should stay at 6 or below for rebuild sessions
                  </p>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">AFTER ACTION NOTES</Label>
                <Textarea
                  placeholder="How did it feel? Any discomfort? Movement wins?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-background/50 font-mono text-sm min-h-[80px]"
                />
              </div>

              {/* Complete Button */}
              <Button
                className="w-full font-mono"
                onClick={handleComplete}
                disabled={isLogging || rpe > 6}
              >
                {isLogging ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    LOGGING...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    MISSION COMPLETE
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Muscle Map */}
        <WorkoutMuscleMap 
          modality="rebuild" 
          exercises={session.exercises.map(e => e.name)} 
        />

        {/* Already Completed Message */}
        {isCompleted && !isPreview && (
          <Card className="bg-green-950/20 border-green-500/50">
            <CardContent className="py-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <p className="font-mono text-sm text-green-400">
                  This session has been completed. Great work!
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <KilroyFooter />
    </div>
  );
}

// Exercise Card Component
function ExerciseCard({ exercise, index }: { exercise: RebuildExercise; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const libraryEntry = findLibraryEntry(exercise.name);
  
  return (
    <Collapsible open={expanded} onOpenChange={setExpanded}>
      <Card className="bg-card/50 border-border/50">
        <CollapsibleTrigger asChild>
          <CardHeader className="py-3 px-4 cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded bg-muted flex items-center justify-center font-mono text-xs">
                  {index}
                </span>
                <div>
                  <CardTitle className="font-mono text-sm">{exercise.name}</CardTitle>
                  <CardDescription className="font-mono text-xs">
                    {exercise.sets} × {exercise.reps}
                    {exercise.tempo && ` • ${exercise.tempo} tempo`}
                    {exercise.rest_seconds > 0 && ` • ${exercise.rest_seconds}s rest`}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px]">
                  {exercise.intensity}
                </Badge>
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 px-4 space-y-3">
            {exercise.notes && (
              <p className="text-xs text-muted-foreground bg-muted/30 rounded p-2">
                💡 {exercise.notes}
              </p>
            )}
            {libraryEntry && (
              <Link 
                to={`/exercise-library?search=${encodeURIComponent(libraryEntry.name)}&modality=rebuild`}
                className="flex items-center gap-2 text-xs text-primary hover:underline font-mono"
                onClick={(e) => e.stopPropagation()}
              >
                <BookOpen className="w-3 h-3" />
                View coaching cues & technique
              </Link>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
