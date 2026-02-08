import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MuscleMapDiagram } from './MuscleMapDiagram';
import { getMusclesForWorkout } from '@/lib/muscleGroupData';
import { Activity } from 'lucide-react';

interface WorkoutMuscleMapProps {
  modality: string;
  exercises?: string[];
}

export function WorkoutMuscleMap({ modality, exercises }: WorkoutMuscleMapProps) {
  const { primary, secondary } = getMusclesForWorkout(modality, exercises);

  if (primary.length === 0 && secondary.length === 0) return null;

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          MUSCLES TARGETED
        </CardTitle>
      </CardHeader>
      <CardContent>
        <MuscleMapDiagram primaryMuscles={primary} secondaryMuscles={secondary} />
      </CardContent>
    </Card>
  );
}
