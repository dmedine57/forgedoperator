import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shield, Repeat, Layers, Footprints, Bike, TrendingUp, ArrowRight } from 'lucide-react';

interface AFCompletionDialogProps {
  open: boolean;
  onClose: () => void;
  onRepeat: () => void;
  onNavigateProfile: () => void;
}

export default function AFCompletionDialog({ open, onClose, onRepeat, onNavigateProfile }: AFCompletionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm bg-card border-primary/30">
        <DialogHeader className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="font-mono text-lg">
            Athletic Foundation Complete
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            You've built strength, conditioning, and confidence without burning yourself out.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <p className="text-xs font-mono text-muted-foreground text-center">
            From here, you can:
          </p>

          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start font-mono text-xs gap-3 h-auto py-3"
              onClick={onRepeat}
            >
              <Repeat className="w-4 h-4 text-primary shrink-0" />
              <div className="text-left">
                <p className="font-bold">Repeat Athletic Foundation</p>
                <p className="text-muted-foreground font-normal">Continue building with a fresh 5-week cycle</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start font-mono text-xs gap-3 h-auto py-3"
              onClick={onNavigateProfile}
            >
              <Layers className="w-4 h-4 text-primary shrink-0" />
              <div className="text-left">
                <p className="font-bold">Transition to Hybrid Operator</p>
                <p className="text-muted-foreground font-normal">Coordinate lifting, running, and cycling together</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start font-mono text-xs gap-3 h-auto py-3"
              onClick={onNavigateProfile}
            >
              <div className="flex gap-1 shrink-0">
                <Footprints className="w-4 h-4 text-primary" />
                <Bike className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-bold">Add Run or Cycle Focus</p>
                <p className="text-muted-foreground font-normal">Layer cardio training into your schedule</p>
              </div>
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start font-mono text-xs gap-3 h-auto py-3"
              onClick={onNavigateProfile}
            >
              <TrendingUp className="w-4 h-4 text-primary shrink-0" />
              <div className="text-left">
                <p className="font-bold">Move into Performance Training</p>
                <p className="text-muted-foreground font-normal">Upper/Lower or Muscle Group splits</p>
              </div>
            </Button>
          </div>

          <p className="text-[10px] font-mono text-center text-primary/60 italic pt-1">
            You didn't rush this. You built it the right way.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
