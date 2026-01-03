import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Dumbbell,
  Info,
  X,
  ChevronDown
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Variant definitions for the 10-block cycle
const STRENGTH_VARIANTS = [
  {
    key: 0,
    label: 'A',
    name: 'Strength Base',
    description: 'Foundation building with compound lifts and moderate intensity.'
  },
  {
    key: 1,
    label: 'B',
    name: 'Volume Focus',
    description: 'Increased volume and accessory work for muscle development.'
  },
  {
    key: 2,
    label: 'C',
    name: 'Tempo & Control',
    description: 'Emphasis on tempo, paused reps, and movement quality.'
  },
  {
    key: 3,
    label: 'D',
    name: 'Peak Power',
    description: 'Explosive movements and speed work for performance.'
  },
] as const;

interface StrengthPlanSettingsProps {
  enabled: boolean;
  currentVariant: number;
  currentWeekNumber: number;
  blockSequence: number;
  templateKey: string;
  templateTitle: string;
  onEnabledChange: (enabled: boolean) => void;
  onVariantChange: (variant: number) => Promise<void>;
}

export default function StrengthPlanSettings({
  enabled,
  currentVariant,
  currentWeekNumber,
  blockSequence,
  templateKey,
  templateTitle,
  onEnabledChange,
  onVariantChange,
}: StrengthPlanSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  
  const variant = STRENGTH_VARIANTS.find(v => v.key === currentVariant) || STRENGTH_VARIANTS[0];

  const handleDismissExplanation = () => {
    setShowExplanation(false);
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <Dumbbell className="w-5 h-5 text-primary" />
          STRENGTH PLAN
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Show lifting missions on your schedule
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="lift-plan-toggle" className="font-mono text-sm">
            Enable Lifting
          </Label>
          <Switch
            id="lift-plan-toggle"
            checked={enabled}
            onCheckedChange={onEnabledChange}
          />
        </div>

        {!enabled && (
          <p className="text-xs text-muted-foreground font-mono">
            Your lifting history and progress are preserved.
          </p>
        )}

        {enabled && (
          <>
            {/* Explanation Banner */}
            {showExplanation && (
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-2">
                    <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-mono text-foreground mb-1">Training Block Variants</p>
                      <p className="text-xs text-muted-foreground">
                        Variants rotate automatically through a 10-block cycle: A→B→C→Deload→D→Recovery→A. 
                        Each variant introduces exercise variations while preserving your progression data.
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={handleDismissExplanation}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Current Plan Display with Variant Selector */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-mono text-muted-foreground">ACTIVE PLAN</p>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="sm" className="font-mono text-xs h-6 gap-1">
                      VARIANT {variant.label}
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {STRENGTH_VARIANTS.map((v) => (
                      <DropdownMenuItem
                        key={v.key}
                        onClick={() => onVariantChange(v.key)}
                        className={`font-mono text-xs ${v.key === currentVariant ? 'bg-accent' : ''}`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold">
                            {v.label}: {v.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {v.description}
                          </span>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="font-mono font-bold">{variant.name}</p>
              <p className="text-xs text-muted-foreground mt-1">{variant.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground">
                <span>{templateTitle}</span>
                <span>•</span>
                <span>Block {blockSequence}</span>
                <span>•</span>
                <span>Week {currentWeekNumber}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
