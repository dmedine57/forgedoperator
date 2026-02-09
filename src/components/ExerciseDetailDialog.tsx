import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Dumbbell,
  Target,
  AlertCircle,
  RefreshCw,
  Info,
  Flame,
  ImageIcon,
  Loader2,
} from 'lucide-react';
import {
  ExerciseLibraryItem,
  MovementPattern,
  ExerciseModality,
} from '@/lib/exerciseLibraryData';
import { useExerciseImage } from '@/hooks/useExerciseImage';

const MODALITY_COLORS: Record<ExerciseModality, string> = {
  lift: 'bg-blue-500/20 text-blue-400',
  crossfit: 'bg-orange-500/20 text-orange-400',
  hyrox: 'bg-purple-500/20 text-purple-400',
  run: 'bg-green-500/20 text-green-400',
  bike: 'bg-cyan-500/20 text-cyan-400',
  rebuild: 'bg-pink-500/20 text-pink-400',
  swim: 'bg-cyan-500/20 text-cyan-400',
};

const MODALITY_LABELS: Record<ExerciseModality, string> = {
  lift: 'Lift',
  crossfit: 'CrossFit',
  hyrox: 'HYROX',
  run: 'Run',
  bike: 'Bike',
  rebuild: 'Rebuild',
  swim: 'Swim',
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

interface ExerciseDetailDialogProps {
  exercise: ExerciseLibraryItem | null;
  onClose: () => void;
}

export function ExerciseDetailDialog({ exercise, onClose }: ExerciseDetailDialogProps) {
  const { imageUrl, isLoading, error, generateImage } = useExerciseImage(
    exercise?.key ?? null
  );

  if (!exercise) return null;

  return (
    <Dialog open={!!exercise} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge className={MODALITY_COLORS[exercise.modality]}>
              {MODALITY_LABELS[exercise.modality]}
            </Badge>
            <Badge variant="outline">
              {PATTERN_LABELS[exercise.movementPattern]}
            </Badge>
          </div>
          <DialogTitle className="font-mono text-xl">
            {exercise.name}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {exercise.description}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 -mx-6 px-6">
          <div className="space-y-4 pb-4">
            {/* Exercise Illustration */}
            <div>
              <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" />
                ILLUSTRATION
              </h4>
              {imageUrl ? (
                <div className="rounded-lg overflow-hidden border border-border/50">
                  <img
                    src={imageUrl}
                    alt={`${exercise.name} illustration`}
                    className="w-full h-48 object-cover bg-card"
                    loading="lazy"
                  />
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => generateImage(exercise.name)}
                  disabled={isLoading}
                  className="font-mono text-xs w-full h-32 flex flex-col gap-2 bg-card/50 border-dashed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>Generating illustration...</span>
                    </>
                  ) : error ? (
                    <>
                      <AlertCircle className="w-6 h-6 text-destructive/60" />
                      <span className="text-destructive/60">Failed — tap to retry</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      <span>Generate AI illustration</span>
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Muscles */}
            <div>
              <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />
                MUSCLES WORKED
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {exercise.primaryMuscles.map((muscle) => (
                  <Badge key={muscle} variant="default" className="font-mono text-xs">
                    {muscle}
                  </Badge>
                ))}
                {exercise.secondaryMuscles.map((muscle) => (
                  <Badge key={muscle} variant="secondary" className="font-mono text-xs">
                    {muscle}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Equipment */}
            {exercise.equipment.length > 0 && (
              <div>
                <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <Dumbbell className="w-3.5 h-3.5" />
                  EQUIPMENT
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {exercise.equipment.map((item) => (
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
                {exercise.coachingCues.map((cue, i) => (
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
                {exercise.commonMistakes.map((mistake, i) => (
                  <li key={i} className="text-sm flex gap-2 text-destructive/80">
                    <span className="font-mono text-xs mt-0.5">✗</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Scaling Options */}
            {exercise.scalingOptions && exercise.scalingOptions.length > 0 && (
              <div>
                <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  SCALING OPTIONS
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {exercise.scalingOptions.map((option) => (
                    <Badge key={option} variant="outline" className="font-mono text-xs bg-orange-500/10 border-orange-500/30 text-orange-400">
                      {option}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Substitutions */}
            {exercise.substitutions.length > 0 && (
              <div>
                <h4 className="font-mono text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5" />
                  SUBSTITUTIONS
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {exercise.substitutions.map((sub) => (
                    <Badge key={sub} variant="secondary" className="font-mono text-xs">
                      {sub}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
