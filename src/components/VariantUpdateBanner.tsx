import { Sparkles, Zap, Flame, X, RefreshCw, Battery } from 'lucide-react';
import { Button } from '@/components/ui/button';

type BannerVariant = 'info' | 'warning' | 'power' | 'recovery';

interface VariantUpdateBannerProps {
  title: string;
  message: string;
  variant: BannerVariant;
  onDismiss: () => void;
}

export default function VariantUpdateBanner({ title, message, variant, onDismiss }: VariantUpdateBannerProps) {
  const getStyles = () => {
    switch (variant) {
      case 'power':
        return {
          bg: 'bg-orange-500/10 border-orange-500/30',
          iconColor: 'text-orange-400 hover:text-orange-300',
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30',
          iconColor: 'text-amber-400 hover:text-amber-300',
        };
      case 'recovery':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30',
          iconColor: 'text-emerald-400 hover:text-emerald-300',
        };
      case 'info':
      default:
        return {
          bg: 'bg-violet-500/10 border-violet-500/30',
          iconColor: 'text-violet-400 hover:text-violet-300',
        };
    }
  };

  const styles = getStyles();
  
  const getIcon = () => {
    switch (variant) {
      case 'power':
        return <Flame className="w-5 h-5 text-orange-400 shrink-0" />;
      case 'warning':
        return <Zap className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'recovery':
        return <Battery className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'info':
      default:
        return <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />;
    }
  };
  
  return (
    <div className={`${styles.bg} border rounded-lg p-3 flex items-center gap-3`}>
      {getIcon()}
      <div className="flex-1">
        <p className="text-sm font-mono text-foreground font-medium">
          {title}
        </p>
        <p className="text-xs font-mono text-muted-foreground">
          {message}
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
