import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Search,
  Dumbbell,
  Flame,
  Footprints,
  Bike,
  Heart,
  ChevronRight,
  Target,
  AlertCircle,
  RefreshCw,
  Info,
  Zap,
  Waves,
} from 'lucide-react';
import {
  EXERCISE_LIBRARY,
  ExerciseLibraryItem,
  ExerciseModality,
  MovementPattern,
} from '@/lib/exerciseLibraryData';

type FilterModality = 'all' | ExerciseModality;
type FilterPattern = 'all' | MovementPattern;

const MODALITY_CONFIG: Record<FilterModality, { label: string; icon: React.ElementType; color: string }> = {
  all: { label: 'All', icon: Target, color: 'bg-muted text-muted-foreground' },
  lift: { label: 'Lift', icon: Dumbbell, color: 'bg-blue-500/20 text-blue-400' },
  crossfit: { label: 'CrossFit', icon: Flame, color: 'bg-orange-500/20 text-orange-400' },
  hyrox: { label: 'HYROX', icon: Zap, color: 'bg-purple-500/20 text-purple-400' },
  run: { label: 'Run', icon: Footprints, color: 'bg-green-500/20 text-green-400' },
  bike: { label: 'Bike', icon: Bike, color: 'bg-cyan-500/20 text-cyan-400' },
  rebuild: { label: 'Rebuild', icon: Heart, color: 'bg-pink-500/20 text-pink-400' },
  swim: { label: 'Swim', icon: Waves, color: 'bg-cyan-500/20 text-cyan-400' },
};

const PATTERN_LABELS: Record<MovementPattern, string> = {
  squat: 'Squat',
  hinge: 'Hinge',
  push: 'Push',
  pull: 'Pull',
  carry: 'Carry',
  core: 'Core',
  monostructural: 'Cardio',
  olympic: 'Olympic',
  gymnastics: 'Gymnastics',
  accessory: 'Accessory',
  mobility: 'Mobility',
};

export default function ExerciseLibrary() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModality, setSelectedModality] = useState<FilterModality>('all');
  const [selectedPattern, setSelectedPattern] = useState<FilterPattern>('all');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseLibraryItem | null>(null);

  // Get available patterns based on filtered exercises
  const availablePatterns = useMemo(() => {
    const patterns = new Set<MovementPattern>();
    EXERCISE_LIBRARY.forEach(e => {
      if (selectedModality === 'all' || e.modality === selectedModality) {
        patterns.add(e.movementPattern);
      }
    });
    return Array.from(patterns).sort();
  }, [selectedModality]);

  // Filter exercises
  const filteredExercises = useMemo(() => {
    return EXERCISE_LIBRARY.filter(exercise => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = exercise.name.toLowerCase().includes(query);
        const matchesMuscles = [...exercise.primaryMuscles, ...exercise.secondaryMuscles]
          .some(m => m.toLowerCase().includes(query));
        if (!matchesName && !matchesMuscles) return false;
      }

      // Modality filter
      if (selectedModality !== 'all' && exercise.modality !== selectedModality) {
        return false;
      }

      // Pattern filter
      if (selectedPattern !== 'all' && exercise.movementPattern !== selectedPattern) {
        return false;
      }

      return true;
    });
  }, [searchQuery, selectedModality, selectedPattern]);

  // Reset pattern filter when modality changes and pattern is not available
  const handleModalityChange = (modality: FilterModality) => {
    setSelectedModality(modality);
    if (selectedPattern !== 'all') {
      const willBeAvailable = EXERCISE_LIBRARY.some(
        e => (modality === 'all' || e.modality === modality) && e.movementPattern === selectedPattern
      );
      if (!willBeAvailable) {
        setSelectedPattern('all');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">EXERCISE LIBRARY</h1>
            <p className="text-xs text-muted-foreground font-mono">
              {filteredExercises.length} exercises
            </p>
          </div>
        </div>
      </header>

      {/* Search & Filters */}
      <div className="sticky top-[57px] z-40 bg-background/95 backdrop-blur-sm border-b border-border/30 p-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search exercises or muscles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card/50 font-mono text-sm"
          />
        </div>

        {/* Modality Chips */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-1">
            {(Object.keys(MODALITY_CONFIG) as FilterModality[]).map((modality) => {
              const config = MODALITY_CONFIG[modality];
              const Icon = config.icon;
              const isActive = selectedModality === modality;
              return (
                <Button
                  key={modality}
                  variant={isActive ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleModalityChange(modality)}
                  className={`font-mono text-xs shrink-0 ${isActive ? '' : 'bg-card/50'}`}
                >
                  <Icon className="w-3.5 h-3.5 mr-1" />
                  {config.label}
                </Button>
              );
            })}
          </div>
        </ScrollArea>

        {/* Pattern Chips */}
        {availablePatterns.length > 1 && (
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-1">
              <Button
                variant={selectedPattern === 'all' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setSelectedPattern('all')}
                className="font-mono text-xs shrink-0"
              >
                All Patterns
              </Button>
              {availablePatterns.map((pattern) => (
                <Button
                  key={pattern}
                  variant={selectedPattern === pattern ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedPattern(pattern)}
                  className="font-mono text-xs shrink-0"
                >
                  {PATTERN_LABELS[pattern]}
                </Button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Exercise List */}
      <main className="flex-1 container mx-auto px-4 py-4 pb-24">
        <div className="space-y-2">
          {filteredExercises.map((exercise) => {
            const modalityConfig = MODALITY_CONFIG[exercise.modality];
            const Icon = modalityConfig.icon;
            return (
              <Card
                key={exercise.key}
                className="bg-card/50 border-border/50 cursor-pointer hover:bg-card/80 transition-colors"
                onClick={() => setSelectedExercise(exercise)}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${modalityConfig.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-mono text-sm font-medium truncate">
                      {exercise.name}
                    </h3>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      {exercise.primaryMuscles.join(', ')}
                    </p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                    {PATTERN_LABELS[exercise.movementPattern]}
                  </Badge>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </CardContent>
              </Card>
            );
          })}

          {filteredExercises.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="font-mono text-muted-foreground">No exercises found</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedModality('all');
                  setSelectedPattern('all');
                }}
                className="mt-2 font-mono text-xs"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Exercise Detail Dialog */}
      <Dialog open={!!selectedExercise} onOpenChange={(open) => !open && setSelectedExercise(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
          {selectedExercise && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge className={MODALITY_CONFIG[selectedExercise.modality].color}>
                    {MODALITY_CONFIG[selectedExercise.modality].label}
                  </Badge>
                  <Badge variant="outline">
                    {PATTERN_LABELS[selectedExercise.movementPattern]}
                  </Badge>
                </div>
                <DialogTitle className="font-mono text-xl">
                  {selectedExercise.name}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  {selectedExercise.description}
                </DialogDescription>
              </DialogHeader>

              <ScrollArea className="flex-1 -mx-6 px-6">
                <div className="space-y-4 pb-4">
                  {/* Muscles */}
                  <div>
                    <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" />
                      MUSCLES WORKED
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedExercise.primaryMuscles.map((muscle) => (
                        <Badge key={muscle} variant="default" className="font-mono text-xs">
                          {muscle}
                        </Badge>
                      ))}
                      {selectedExercise.secondaryMuscles.map((muscle) => (
                        <Badge key={muscle} variant="secondary" className="font-mono text-xs">
                          {muscle}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Equipment */}
                  {selectedExercise.equipment.length > 0 && (
                    <div>
                      <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <Dumbbell className="w-3.5 h-3.5" />
                        EQUIPMENT
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedExercise.equipment.map((item) => (
                          <Badge key={item} variant="outline" className="font-mono text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Coaching Cues */}
                  <div>
                    <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Info className="w-3.5 h-3.5" />
                      COACHING CUES
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedExercise.coachingCues.map((cue, i) => (
                        <li key={i} className="text-sm flex gap-2">
                          <span className="text-primary font-mono text-xs mt-0.5">{i + 1}.</span>
                          <span>{cue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Common Mistakes */}
                  <div>
                    <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      COMMON MISTAKES
                    </h4>
                    <ul className="space-y-1.5">
                      {selectedExercise.commonMistakes.map((mistake, i) => (
                        <li key={i} className="text-sm flex gap-2 text-destructive/80">
                          <span className="font-mono text-xs mt-0.5">✗</span>
                          <span>{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Scaling Options (CrossFit) */}
                  {selectedExercise.scalingOptions && selectedExercise.scalingOptions.length > 0 && (
                    <div>
                      <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        SCALING OPTIONS
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedExercise.scalingOptions.map((option) => (
                          <Badge key={option} variant="outline" className="font-mono text-xs bg-orange-500/10 border-orange-500/30 text-orange-400">
                            {option}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Substitutions */}
                  {selectedExercise.substitutions.length > 0 && (
                    <div>
                      <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <RefreshCw className="w-3.5 h-3.5" />
                        SUBSTITUTIONS
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedExercise.substitutions.map((sub) => (
                          <Badge key={sub} variant="secondary" className="font-mono text-xs">
                            {sub}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
