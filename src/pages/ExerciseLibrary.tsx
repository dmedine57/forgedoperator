import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertCircle } from 'lucide-react';

import { ExerciseDetailDialog } from '@/components/ExerciseDetailDialog';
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
  const [searchParams] = useSearchParams();
  const focusKey = searchParams.get('focus');
  const focusName = searchParams.get('name');
  const returnTo = searchParams.get('returnTo');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModality, setSelectedModality] = useState<FilterModality>('all');
  const [selectedPattern, setSelectedPattern] = useState<FilterPattern>('all');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseLibraryItem | null>(null);
  const [notFoundOpen, setNotFoundOpen] = useState(false);

  // Auto-open dialog when navigated with ?focus=<key>, or show fallback if not found
  useEffect(() => {
    if (!focusKey && !focusName) return;
    const match = focusKey ? EXERCISE_LIBRARY.find(e => e.key === focusKey) : undefined;
    if (match) {
      setSelectedExercise(match);
    } else {
      setNotFoundOpen(true);
      if (focusName) setSearchQuery(focusName);
    }
  }, [focusKey, focusName]);


  const handleBack = () => {
    if (returnTo) navigate(returnTo);
    else navigate(-1);
  };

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
          <Button variant="ghost" size="icon" onClick={handleBack} aria-label={returnTo ? 'Back to workout' : 'Back'}>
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

      <ExerciseDetailDialog
        exercise={selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />

      <Dialog open={notFoundOpen} onOpenChange={setNotFoundOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-2">
              <AlertCircle className="w-6 h-6" />
            </div>
            <DialogTitle className="font-mono text-center">How To Not Found</DialogTitle>
            <DialogDescription className="text-center font-mono text-xs">
              {focusName ? (
                <>We don't have a walkthrough for <span className="text-foreground">"{focusName}"</span> yet. Try searching the library below or head back to your mission.</>
              ) : (
                <>We couldn't find a walkthrough for this exercise. Try searching the library or head back to your mission.</>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button onClick={() => setNotFoundOpen(false)} className="w-full font-mono">
              Search Library
            </Button>
            {returnTo && (
              <Button
                variant="outline"
                onClick={() => { setNotFoundOpen(false); navigate(returnTo); }}
                className="w-full font-mono"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Workout
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    </div>
  );
}
