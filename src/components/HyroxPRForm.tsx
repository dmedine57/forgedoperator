import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Timer, Zap, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';

interface HyroxPRFormProps {
  onSubmit: (data: {
    type: 'race_simulation' | 'benchmark' | 'strength';
    name?: string;
    totalTimeSeconds?: number;
    avgRunPace?: string;
    conditioningScore?: string;
    conditioningType?: string;
    scaleOption?: string;
    rpe?: number;
    strengthExercise?: string;
    strengthWeight?: number;
    strengthReps?: number;
  }) => Promise<boolean>;
  onSuccess: () => void;
}

// Common HYROX benchmark workouts
const BENCHMARK_WORKOUTS = [
  'HYROX Simulation',
  '1K Row Test',
  '1K Ski Erg Test',
  '50 Wall Ball Challenge',
  '100m Farmers Carry',
  '50m Sled Push',
  '50m Sled Pull',
  'Burpee Broad Jump Test',
  'Sandbag Lunge Test',
  'Custom Workout'
];

// Common HYROX strength exercises
const HYROX_STRENGTH_EXERCISES = [
  'Deadlift',
  'Trap Bar Deadlift',
  'Romanian Deadlift',
  'Back Squat',
  'Front Squat',
  'Goblet Squat',
  'Lunges',
  'Hip Thrust',
  'Farmers Carry Hold',
  'Sled Push (Weighted)',
  'Sled Pull (Weighted)',
  'Wall Ball (Heavy)',
  'Rowing (Max Watts)',
  'Ski Erg (Max Watts)',
  'Custom Exercise'
];

export function HyroxPRForm({ onSubmit, onSuccess }: HyroxPRFormProps) {
  const [formType, setFormType] = useState<'race' | 'benchmark' | 'strength'>('race');
  const [submitting, setSubmitting] = useState(false);
  
  // Race simulation fields
  const [raceMinutes, setRaceMinutes] = useState('');
  const [raceSeconds, setRaceSeconds] = useState('');
  const [avgPaceMin, setAvgPaceMin] = useState('');
  const [avgPaceSec, setAvgPaceSec] = useState('');
  const [raceRpe, setRaceRpe] = useState('');
  
  // Benchmark fields
  const [benchmarkName, setBenchmarkName] = useState('');
  const [customName, setCustomName] = useState('');
  const [scoreType, setScoreType] = useState<'time' | 'rounds_reps'>('time');
  const [scoreMinutes, setScoreMinutes] = useState('');
  const [scoreSeconds, setScoreSeconds] = useState('');
  const [scoreRounds, setScoreRounds] = useState('');
  const [scoreReps, setScoreReps] = useState('');
  const [scaleOption, setScaleOption] = useState('rx');
  const [benchmarkRpe, setBenchmarkRpe] = useState('');
  
  // Strength fields
  const [strengthExercise, setStrengthExercise] = useState('');
  const [customExercise, setCustomExercise] = useState('');
  const [strengthWeight, setStrengthWeight] = useState('');
  const [strengthReps, setStrengthReps] = useState('');
  const [strengthRpe, setStrengthRpe] = useState('');

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      if (formType === 'race') {
        const totalSeconds = (parseInt(raceMinutes) || 0) * 60 + (parseInt(raceSeconds) || 0);
        if (totalSeconds <= 0) {
          toast.error('Please enter a valid race time');
          setSubmitting(false);
          return;
        }
        
        const avgPace = avgPaceMin && avgPaceSec 
          ? `${avgPaceMin}:${avgPaceSec.padStart(2, '0')}/mi`
          : undefined;
        
        const success = await onSubmit({
          type: 'race_simulation',
          totalTimeSeconds: totalSeconds,
          avgRunPace: avgPace,
          rpe: raceRpe ? parseInt(raceRpe) : undefined
        });
        
        if (success) {
          toast.success('Race time added!');
          onSuccess();
        }
      } else if (formType === 'benchmark') {
        const workoutName = benchmarkName === 'Custom Workout' ? customName : benchmarkName;
        if (!workoutName) {
          toast.error('Please select or enter a workout name');
          setSubmitting(false);
          return;
        }
        
        let score: string;
        if (scoreType === 'time') {
          const mins = parseInt(scoreMinutes) || 0;
          const secs = parseInt(scoreSeconds) || 0;
          if (mins <= 0 && secs <= 0) {
            toast.error('Please enter a valid time');
            setSubmitting(false);
            return;
          }
          score = `${mins}:${secs.toString().padStart(2, '0')}`;
        } else {
          const rounds = parseInt(scoreRounds) || 0;
          const reps = parseInt(scoreReps) || 0;
          if (rounds <= 0 && reps <= 0) {
            toast.error('Please enter a valid score');
            setSubmitting(false);
            return;
          }
          score = reps > 0 ? `${rounds}+${reps}` : `${rounds}`;
        }
        
        const success = await onSubmit({
          type: 'benchmark',
          name: workoutName,
          conditioningScore: score,
          conditioningType: scoreType,
          scaleOption,
          rpe: benchmarkRpe ? parseInt(benchmarkRpe) : undefined
        });
        
        if (success) {
          toast.success('Benchmark workout added!');
          onSuccess();
        }
      } else if (formType === 'strength') {
        const exerciseName = strengthExercise === 'Custom Exercise' ? customExercise : strengthExercise;
        if (!exerciseName) {
          toast.error('Please select or enter an exercise name');
          setSubmitting(false);
          return;
        }
        
        const weight = parseFloat(strengthWeight);
        const reps = parseInt(strengthReps);
        
        if (!weight || weight <= 0) {
          toast.error('Please enter a valid weight');
          setSubmitting(false);
          return;
        }
        
        if (!reps || reps <= 0) {
          toast.error('Please enter valid reps');
          setSubmitting(false);
          return;
        }
        
        const success = await onSubmit({
          type: 'strength',
          strengthExercise: exerciseName,
          strengthWeight: weight,
          strengthReps: reps,
          rpe: strengthRpe ? parseInt(strengthRpe) : undefined
        });
        
        if (success) {
          toast.success('Strength PR added!');
          onSuccess();
        }
      }
    } catch (err) {
      toast.error('Failed to add PR');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs value={formType} onValueChange={(v) => setFormType(v as 'race' | 'benchmark' | 'strength')}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="race" className="font-mono text-xs">
            <Timer className="w-3 h-3 mr-1" />
            Race
          </TabsTrigger>
          <TabsTrigger value="benchmark" className="font-mono text-xs">
            <Zap className="w-3 h-3 mr-1" />
            Benchmark
          </TabsTrigger>
          <TabsTrigger value="strength" className="font-mono text-xs">
            <Dumbbell className="w-3 h-3 mr-1" />
            Strength
          </TabsTrigger>
        </TabsList>

        <TabsContent value="race" className="space-y-4 pt-4">
          {/* Total Time */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Total Race Time</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <Input
                  type="number"
                  value={raceMinutes}
                  onChange={(e) => setRaceMinutes(e.target.value)}
                  placeholder="60"
                  className="font-mono pr-10"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">min</span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  value={raceSeconds}
                  onChange={(e) => setRaceSeconds(e.target.value)}
                  placeholder="00"
                  className="font-mono pr-10"
                  max={59}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">sec</span>
              </div>
            </div>
          </div>

          {/* Avg Run Pace */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Avg Run Pace (optional)</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <Input
                  type="number"
                  value={avgPaceMin}
                  onChange={(e) => setAvgPaceMin(e.target.value)}
                  placeholder="8"
                  className="font-mono pr-10"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">min</span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  value={avgPaceSec}
                  onChange={(e) => setAvgPaceSec(e.target.value)}
                  placeholder="30"
                  className="font-mono pr-14"
                  max={59}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">/mi</span>
              </div>
            </div>
          </div>

          {/* RPE */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">RPE (optional)</Label>
            <Select value={raceRpe} onValueChange={setRaceRpe}>
              <SelectTrigger className="font-mono">
                <SelectValue placeholder="Select RPE" />
              </SelectTrigger>
              <SelectContent>
                {[6, 7, 8, 9, 10].map(n => (
                  <SelectItem key={n} value={n.toString()} className="font-mono">{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </TabsContent>

        <TabsContent value="benchmark" className="space-y-4 pt-4">
          {/* Workout Name */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Workout</Label>
            <Select value={benchmarkName} onValueChange={setBenchmarkName}>
              <SelectTrigger className="font-mono">
                <SelectValue placeholder="Select workout" />
              </SelectTrigger>
              <SelectContent>
                {BENCHMARK_WORKOUTS.map(name => (
                  <SelectItem key={name} value={name} className="font-mono">{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {benchmarkName === 'Custom Workout' && (
              <Input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Enter workout name"
                className="font-mono mt-2"
              />
            )}
          </div>

          {/* Score Type */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Score Type</Label>
            <Select value={scoreType} onValueChange={(v) => setScoreType(v as 'time' | 'rounds_reps')}>
              <SelectTrigger className="font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="time" className="font-mono">Time (For Time)</SelectItem>
                <SelectItem value="rounds_reps" className="font-mono">Rounds + Reps (AMRAP)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Score Input */}
          {scoreType === 'time' ? (
            <div className="space-y-2">
              <Label className="font-mono text-xs">Time</Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Input
                    type="number"
                    value={scoreMinutes}
                    onChange={(e) => setScoreMinutes(e.target.value)}
                    placeholder="10"
                    className="font-mono pr-10"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">min</span>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    value={scoreSeconds}
                    onChange={(e) => setScoreSeconds(e.target.value)}
                    placeholder="30"
                    className="font-mono pr-10"
                    max={59}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">sec</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label className="font-mono text-xs">Rounds + Reps</Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Input
                    type="number"
                    value={scoreRounds}
                    onChange={(e) => setScoreRounds(e.target.value)}
                    placeholder="5"
                    className="font-mono pr-14"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">rds</span>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    value={scoreReps}
                    onChange={(e) => setScoreReps(e.target.value)}
                    placeholder="10"
                    className="font-mono pr-14"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">reps</span>
                </div>
              </div>
            </div>
          )}

          {/* Scale Option */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Scale</Label>
            <Select value={scaleOption} onValueChange={setScaleOption}>
              <SelectTrigger className="font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rx" className="font-mono">Rx (As Prescribed)</SelectItem>
                <SelectItem value="pro" className="font-mono">Pro</SelectItem>
                <SelectItem value="open" className="font-mono">Open</SelectItem>
                <SelectItem value="scaled" className="font-mono">Scaled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* RPE */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">RPE (optional)</Label>
            <Select value={benchmarkRpe} onValueChange={setBenchmarkRpe}>
              <SelectTrigger className="font-mono">
                <SelectValue placeholder="Select RPE" />
              </SelectTrigger>
              <SelectContent>
                {[6, 7, 8, 9, 10].map(n => (
                  <SelectItem key={n} value={n.toString()} className="font-mono">{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </TabsContent>

        <TabsContent value="strength" className="space-y-4 pt-4">
          {/* Exercise Name */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Exercise</Label>
            <Select value={strengthExercise} onValueChange={setStrengthExercise}>
              <SelectTrigger className="font-mono">
                <SelectValue placeholder="Select exercise" />
              </SelectTrigger>
              <SelectContent>
                {HYROX_STRENGTH_EXERCISES.map(name => (
                  <SelectItem key={name} value={name} className="font-mono">{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {strengthExercise === 'Custom Exercise' && (
              <Input
                type="text"
                value={customExercise}
                onChange={(e) => setCustomExercise(e.target.value)}
                placeholder="Enter exercise name"
                className="font-mono mt-2"
              />
            )}
          </div>

          {/* Weight */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Weight</Label>
            <div className="relative">
              <Input
                type="number"
                value={strengthWeight}
                onChange={(e) => setStrengthWeight(e.target.value)}
                placeholder="225"
                className="font-mono pr-10"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">lb</span>
            </div>
          </div>

          {/* Reps */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">Reps</Label>
            <Input
              type="number"
              value={strengthReps}
              onChange={(e) => setStrengthReps(e.target.value)}
              placeholder="5"
              className="font-mono"
            />
          </div>

          {/* RPE */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">RPE (optional)</Label>
            <Select value={strengthRpe} onValueChange={setStrengthRpe}>
              <SelectTrigger className="font-mono">
                <SelectValue placeholder="Select RPE" />
              </SelectTrigger>
              <SelectContent>
                {[6, 7, 8, 9, 10].map(n => (
                  <SelectItem key={n} value={n.toString()} className="font-mono">{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </TabsContent>
      </Tabs>

      <Button 
        onClick={handleSubmit} 
        disabled={submitting}
        className="w-full font-mono"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        {submitting ? 'Adding...' : 'Add HYROX PR'}
      </Button>
    </div>
  );
}
