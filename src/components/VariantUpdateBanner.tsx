import { Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VariantUpdateBannerProps {
  onDismiss: () => void;
}

export default function VariantUpdateBanner({ onDismiss }: VariantUpdateBannerProps) {
  return (
    <div className="bg-violet-500/10 border border-violet-500/30 rounded-lg p-3 flex items-center gap-3">
      <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-mono text-foreground font-medium">
          Exercise Variants Updated
        </p>
        <p className="text-xs font-mono text-muted-foreground">
          New exercise variations are now active. Your progress carries over.
        </p>
      </div>
      <Button 
        variant="ghost" 
        size="icon" 
        className="h-6 w-6 text-violet-400 hover:text-violet-300"
        onClick={onDismiss}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}