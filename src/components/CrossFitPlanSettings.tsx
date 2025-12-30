import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Flame,
  Info,
  X,
  Calendar,
  ChevronDown
} from 'lucide-react';
import { 
  CrossFitPlanKey, 
  CROSSFIT_PLANS, 
  DEFAULT_CROSSFIT_DAYS,
  CROSSFIT_VARIANT_ORDER 
} from '@/lib/crossfitTemplates';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CrossFitPlanSettingsProps {
  enabled: boolean;
  planKey: CrossFitPlanKey;
  crossfitDays: number[];
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  onEnabledChange: (enabled: boolean) => Promise<void>;
  onPlanKeyChange: (key: CrossFitPlanKey) => Promise<void>;
  onCrossFitDaysChange: (days: number[]) => Promise<void>;
  onExplanationSeen: () => Promise<void>;
}

export default function CrossFitPlanSettings({
  enabled,
  planKey,
  crossfitDays,
  hasSeenExplanation,
  currentWeekNumber,
  onEnabledChange,
  onPlanKeyChange,
  onCrossFitDaysChange,
  onExplanationSeen,
}: CrossFitPlanSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(!hasSeenExplanation && enabled);
  const plan = CROSSFIT_PLANS[planKey];

  const handleEnabledChange = async (value: boolean) => {
    await onEnabledChange(value);
    if (value && !hasSeenExplanation) {
      setShowExplanation(true);
    }
  };

  const handleDismissExplanation = async () => {
    setShowExplanation(false);
    await onExplanationSeen();
  };

  const [pendingDays, setPendingDays] = useState<number[]>(crossfitDays);
  
  // Sync pending with actual when props change
  useEffect(() => {
    setPendingDays(crossfitDays);
  }, [crossfitDays]);

  const toggleDay = (dayIndex: number) => {
    const currentDays = [...pendingDays];
    const idx = currentDays.indexOf(dayIndex);
    
    if (idx >= 0) {
      currentDays.splice(idx, 1);
    } else {
      currentDays.push(dayIndex);
    }
    
    currentDays.sort((a, b) => a - b);
    setPendingDays(currentDays);
  };

  const handleSaveDays = async () => {
    if (pendingDays.length === 4) {
      await onCrossFitDaysChange(pendingDays);
    }
  };

  const canSave = pendingDays.length === 4 && 
    JSON.stringify(pendingDays) !== JSON.stringify(crossfitDays);

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <Flame className="w-5 h-5 text-primary" />
          CROSSFIT PROGRAM
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Standalone CrossFit training (separate from lifting)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="crossfit-toggle" className="font-mono text-sm">
            Enable CrossFit
          </Label>
          <Switch
            id="crossfit-toggle"
            checked={enabled}
            onCheckedChange={handleEnabledChange}
          />
        </div>

        {/* Explanation Banner */}
        {showExplanation && (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex gap-2">
                <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-mono text-foreground mb-1">CrossFit Program</p>
                  <p className="text-xs text-muted-foreground">
                    CrossFit runs as a <strong>standalone program</strong> separate from traditional lifting. 
                    It has its own 4-day structure with Olympic lifts, strength work, gymnastics, and metcons. 
                    Progress is tracked separately and does not share data with other programs.
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={handleDismissExplanation}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {enabled && (
          <>
            {/* Current Plan Display with Variant Selector */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-mono text-muted-foreground">ACTIVE PLAN</p>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="sm" className="font-mono text-xs h-6 gap-1">
                      VARIANT {plan?.variant || 'A'}
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {CROSSFIT_VARIANT_ORDER.map((variantKey) => {
                      const variantPlan = CROSSFIT_PLANS[variantKey];
                      return (
                        <DropdownMenuItem
                          key={variantKey}
                          onClick={() => onPlanKeyChange(variantKey)}
                          className={`font-mono text-xs ${variantKey === planKey ? 'bg-accent' : ''}`}
                        >
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold">
                              {variantPlan.variant}: {variantPlan.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {variantPlan.description.substring(0, 50)}...
                            </span>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="font-mono font-bold">{plan?.name || 'CrossFit Base Camp'}</p>
              <p className="text-xs text-muted-foreground mt-1">{plan?.description}</p>
              <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground">
                <span>{plan?.frequency || 4} days/week</span>
                <span>•</span>
                <span>{plan?.sessionDuration || '60-75 min'}</span>
                <span>•</span>
                <span>Week {currentWeekNumber}</span>
              </div>
            </div>

            {/* Day Selection */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <Label className="text-xs font-mono text-muted-foreground">
                  CROSSFIT DAYS (select exactly 4)
                </Label>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {DAYS.map((day, index) => {
                  const isSelected = pendingDays.includes(index);
                  
                  return (
                    <button
                      key={day}
                      onClick={() => toggleDay(index)}
                      className={`
                        py-2 rounded font-mono text-xs transition-colors cursor-pointer
                        ${isSelected 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                        }
                      `}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-muted-foreground font-mono">
                  {pendingDays.length}/4 days selected • Maps to Day 1-4 sessions
                </p>
                <Button
                  size="sm"
                  onClick={handleSaveDays}
                  disabled={!canSave}
                  className="font-mono text-xs"
                >
                  Save Days
                </Button>
              </div>
            </div>

            {/* Goals Preview */}
            <div className="space-y-1">
              <p className="text-xs font-mono text-muted-foreground">TRAINING GOALS</p>
              <div className="flex flex-wrap gap-1">
                {plan?.goals.slice(0, 3).map((goal, idx) => (
                  <Badge key={idx} variant="outline" className="text-[10px] font-mono">
                    {goal.length > 40 ? goal.substring(0, 40) + '...' : goal}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}

        {!enabled && (
          <p className="text-xs text-muted-foreground font-mono">
            Enable to add CrossFit missions to your schedule.
          </p>
        )}
      </CardContent>
    </Card>
  );
}