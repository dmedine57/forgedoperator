import { Layers, Zap, RefreshCw } from 'lucide-react';
import { TrainingPhase, getTrainingPhase } from '@/lib/supabase';

interface PhaseIndicatorProps {
  blockSequence: number;
  currentWeek: number;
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

export default function PhaseIndicator({ blockSequence, currentWeek }: PhaseIndicatorProps) {
  const phase = getTrainingPhase(blockSequence, currentWeek);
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
