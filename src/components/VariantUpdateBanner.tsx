import { Sparkles, Zap, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VariantUpdateBannerProps {
  variantCycle: number;
  onDismiss: () => void;
}

export default function VariantUpdateBanner({ variantCycle, onDismiss }: VariantUpdateBannerProps) {
  // Variant C (cycle 2) is advanced
  const isAdvanced = variantCycle === 2;
  
  return (
    <div className={`${isAdvanced ? 'bg-amber-500/10 border-amber-500/30' : 'bg-violet-500/10 border-violet-500/30'} border rounded-lg p-3 flex items-center gap-3`}>
      {isAdvanced ? (
        <Zap className="w-5 h-5 text-amber-400 shrink-0" />
      ) : (
        <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />
      )}
      <div className="flex-1">
        <p className="text-sm font-mono text-foreground font-medium">
          {isAdvanced ? 'Advanced Training Block' : 'Exercise Variants Updated'}
        </p>
        <p className="text-xs font-mono text-muted-foreground">
          {isAdvanced 
            ? 'Higher skill emphasis exercises are now active. Your progress carries over.'
            : 'New exercise variations are now active. Your progress carries over.'}
        </p>
      </div>
      <Button 
        variant="ghost" 
        size="icon" 
        className={`h-6 w-6 ${isAdvanced ? 'text-amber-400 hover:text-amber-300' : 'text-violet-400 hover:text-violet-300'}`}
        onClick={onDismiss}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}
