import { Flame, Zap, Target, Trophy } from 'lucide-react';
import { CrossFitPlanKey, CROSSFIT_PLANS } from '@/lib/crossfitTemplates';

interface CrossFitPhaseIndicatorProps {
  planKey: CrossFitPlanKey;
  currentWeek: number;
}

// CrossFit has 4 variants (A-D), each 4 weeks
const VARIANT_CONFIG: Record<string, {
  label: string;
  variantLetter: string;
  color: string;
  bgColor: string;
  icon: 'flame' | 'zap' | 'target' | 'trophy';
}> = {
  crossfit_base_camp_v1: {
    label: 'Base Camp',
    variantLetter: 'A',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    icon: 'flame',
  },
  crossfit_forge_fire_v1: {
    label: 'Forge & Fire',
    variantLetter: 'B',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    icon: 'zap',
  },
  crossfit_operator_engine_v1: {
    label: 'Operator Engine',
    variantLetter: 'C',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    icon: 'target',
  },
  crossfit_peak_test_v1: {
    label: 'Peak & Test',
    variantLetter: 'D',
    color: 'text-primary',
    bgColor: 'bg-primary/20',
    icon: 'trophy',
  },
};

export default function CrossFitPhaseIndicator({ planKey, currentWeek }: CrossFitPhaseIndicatorProps) {
  const config = VARIANT_CONFIG[planKey] || VARIANT_CONFIG.crossfit_base_camp_v1;
  
  // Each variant is 4 weeks, cap week display at 4
  const weekInBlock = Math.min(currentWeek, 4);
  
  const IconComponent = config.icon === 'zap' ? Zap 
    : config.icon === 'target' ? Target 
    : config.icon === 'trophy' ? Trophy 
    : Flame;
  
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bgColor} border border-border/30`}>
      <IconComponent className={`w-3.5 h-3.5 ${config.color}`} />
      <span className={`font-mono text-xs font-medium ${config.color}`}>
        Week {weekInBlock}/4
      </span>
      <span className="text-muted-foreground font-mono text-xs">•</span>
      <span className="font-mono text-xs text-foreground">
        Variant {config.variantLetter}
      </span>
    </div>
  );
}
