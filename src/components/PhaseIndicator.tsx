import { Layers, Zap, RefreshCw } from 'lucide-react';
import { TrainingPhase, getTrainingPhase } from '@/lib/supabase';

interface PhaseIndicatorProps {
  blockSequence: number;
  currentWeek: number;
  variantCycle?: number; // Manual variant override (0=A, 1=B, 2=C, 3=D)
}

const PHASE_CONFIG: Record<TrainingPhase, {
  label: string;
  blocks: string;
  color: string;
  bgColor: string;
  icon: 'layers' | 'zap' | 'refresh';
}> = {
  base_a: { 
    label: 'Base A', 
    blocks: '1-2',
    color: 'text-blue-400', 
    bgColor: 'bg-blue-500/20',
    icon: 'layers'
  },
  base_b: { 
    label: 'Base B', 
    blocks: '3-4',
    color: 'text-blue-400', 
    bgColor: 'bg-blue-500/20',
    icon: 'layers'
  },
  base_c: { 
    label: 'Advanced', 
    blocks: '5-6',
    color: 'text-amber-400', 
    bgColor: 'bg-amber-500/20',
    icon: 'layers'
  },
  pre_peak_deload: { 
    label: 'Pre-Peak Deload', 
    blocks: '7',
    color: 'text-green-400', 
    bgColor: 'bg-green-500/20',
    icon: 'refresh'
  },
  peak: { 
    label: 'Peak', 
    blocks: '8-9',
    color: 'text-primary', 
    bgColor: 'bg-primary/20',
    icon: 'zap'
  },
  post_peak_deload: { 
    label: 'Recovery', 
    blocks: '10',
    color: 'text-green-400', 
    bgColor: 'bg-green-500/20',
    icon: 'refresh'
  },
};

export default function PhaseIndicator({ blockSequence, currentWeek, variantCycle }: PhaseIndicatorProps) {
  // If variantCycle is provided, map it directly to a phase for display
  // Otherwise fall back to calculating from block sequence
  const getPhaseFromVariant = (variant: number): TrainingPhase => {
    switch (variant) {
      case 0: return 'base_a';
      case 1: return 'base_b';
      case 2: return 'base_c';
      case 3: return 'peak';
      default: return 'base_a';
    }
  };
  
  const phase = variantCycle !== undefined 
    ? getPhaseFromVariant(variantCycle) 
    : getTrainingPhase(blockSequence, currentWeek);
  const config = PHASE_CONFIG[phase];
  
  // Calculate position in 10-block cycle (1-indexed for display)
  const cyclePosition = (blockSequence % 10) + 1;
  
  const IconComponent = config.icon === 'zap' ? Zap : config.icon === 'refresh' ? RefreshCw : Layers;
  
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bgColor} border border-border/30`}>
      <IconComponent className={`w-3.5 h-3.5 ${config.color}`} />
      <span className={`font-mono text-xs font-medium ${config.color}`}>
        Block {cyclePosition}/10
      </span>
      <span className="text-muted-foreground font-mono text-xs">•</span>
      <span className="font-mono text-xs text-foreground">
        {config.label}
      </span>
    </div>
  );
}
