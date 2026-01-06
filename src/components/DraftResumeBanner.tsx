import { Button } from '@/components/ui/button';
import { Play, X } from 'lucide-react';

interface DraftResumeBannerProps {
  onResume: () => void;
  onDiscard: () => void;
  workoutType?: string;
}

export default function DraftResumeBanner({ 
  onResume, 
  onDiscard, 
  workoutType = 'workout' 
}: DraftResumeBannerProps) {
  return (
    <div className="bg-amber-950/50 border border-amber-600/50 rounded-lg p-3 mb-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm font-mono text-amber-400">
            Resume in-progress {workoutType}?
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Your previous session data was saved
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={onDiscard}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            onClick={onResume}
            className="font-mono text-xs bg-amber-600 hover:bg-amber-500"
          >
            <Play className="w-3 h-3 mr-1" />
            RESUME
          </Button>
        </div>
      </div>
    </div>
  );
}
