import { Zap, TrendingUp, Flame, Target, Battery } from 'lucide-react';
import { HyroxPlanKey, HYROX_PLANS, HyroxWeek } from '@/lib/hyroxTemplates';

interface HyroxPhaseIndicatorProps {
  planKey: HyroxPlanKey;
  currentWeek: number;
}

// Phase configuration with colors and icons
const PHASE_CONFIG: Record<HyroxWeek['phase'], {
  label: string;
  color: string;
  bgColor: string;
  icon: 'zap' | 'trendingUp' | 'flame' | 'target' | 'battery';
}> = {
  accumulation: {
    label: 'Accumulation',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    icon: 'zap',
  },
  build: {
    label: 'Build',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/20',
    icon: 'trendingUp',
  },
  intensification: {
    label: 'Intensification',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    icon: 'flame',
  },
  peak: {
    label: 'Peak',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    icon: 'target',
  },
  deload: {
    label: 'Deload',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    icon: 'battery',
  },
};

export default function HyroxPhaseIndicator({ planKey, currentWeek }: HyroxPhaseIndicatorProps) {
  const plan = HYROX_PLANS[planKey];
  if (!plan) return null;

  // Get current phase from plan's weekly structure
  const weekData = plan.weeklyStructure.find(w => w.weekNumber === currentWeek);
  const phase = weekData?.phase || 'accumulation';
  const totalWeeks = plan.weeks;
  
  const config = PHASE_CONFIG[phase];
  
  const IconComponent = config.icon === 'trendingUp' ? TrendingUp
    : config.icon === 'flame' ? Flame
    : config.icon === 'target' ? Target
    : config.icon === 'battery' ? Battery
    : Zap;
  
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bgColor} border border-border/30`}>
      <IconComponent className={`w-3.5 h-3.5 ${config.color}`} />
      <span className={`font-mono text-xs font-medium ${config.color}`}>
        Week {currentWeek}/{totalWeeks}
      </span>
      <span className="text-muted-foreground font-mono text-xs">•</span>
      <span className="font-mono text-xs text-foreground">
        {config.label}
      </span>
    </div>
  );
}
