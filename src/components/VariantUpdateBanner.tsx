import { Sparkles, Zap, Flame, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VariantUpdateBannerProps {
  variantCycle: number;
  onDismiss: () => void;
}

export default function VariantUpdateBanner({ variantCycle, onDismiss }: VariantUpdateBannerProps) {
  // Variant C (cycle 2) is advanced, Variant D (cycle 3) is peak/power
  const isPeak = variantCycle === 3;
  const isAdvanced = variantCycle === 2;
  
  const getStyles = () => {
    if (isPeak) {
      return {
        bg: 'bg-orange-500/10 border-orange-500/30',
        iconColor: 'text-orange-400 hover:text-orange-300',
      };
    }
    if (isAdvanced) {
      return {
        bg: 'bg-amber-500/10 border-amber-500/30',
        iconColor: 'text-amber-400 hover:text-amber-300',
      };
    }
    return {
      bg: 'bg-violet-500/10 border-violet-500/30',
      iconColor: 'text-violet-400 hover:text-violet-300',
    };
  };

  const styles = getStyles();
  
  const getIcon = () => {
    if (isPeak) return <Flame className="w-5 h-5 text-orange-400 shrink-0" />;
    if (isAdvanced) return <Zap className="w-5 h-5 text-amber-400 shrink-0" />;
    return <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />;
  };

  const getTitle = () => {
    if (isPeak) return 'Peak Phase Active';
    if (isAdvanced) return 'Advanced Training Block';
    return 'Exercise Variants Updated';
  };

  const getMessage = () => {
    if (isPeak) return 'Train fast. Leave reps in reserve. Your progress carries over.';
    if (isAdvanced) return 'Higher skill emphasis exercises are now active. Your progress carries over.';
    return 'New exercise variations are now active. Your progress carries over.';
  };
  
  return (
    <div className={`${styles.bg} border rounded-lg p-3 flex items-center gap-3`}>
      {getIcon()}
      <div className="flex-1">
        <p className="text-sm font-mono text-foreground font-medium">
          {getTitle()}
        </p>
        <p className="text-xs font-mono text-muted-foreground">
          {getMessage()}
        </p>
      </div>
      <Button 
        variant="ghost" 
        size="icon" 
        className={`h-6 w-6 ${styles.iconColor}`}
        onClick={onDismiss}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}
