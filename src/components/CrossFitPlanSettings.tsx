import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Flame,
  Info,
  X,
  Calendar
} from 'lucide-react';
import { CrossFitPlanKey, CROSSFIT_PLANS, DEFAULT_CROSSFIT_DAYS } from '@/lib/crossfitTemplates';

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

  const toggleDay = async (dayIndex: number) => {
    const currentDays = [...crossfitDays];
    const idx = currentDays.indexOf(dayIndex);
    
    if (idx >= 0) {
      // Removing a day - must have at least 4 days
      if (currentDays.length <= 4) return;
      currentDays.splice(idx, 1);
    } else {
      // Adding a day - can't have more than 4
      if (currentDays.length >= 4) return;
      currentDays.push(dayIndex);
    }
    
    currentDays.sort((a, b) => a - b);
    await onCrossFitDaysChange(currentDays);
  };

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
            {/* Current Plan Display */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-mono text-muted-foreground">ACTIVE PLAN</p>
                <Badge variant="secondary" className="font-mono text-xs">
                  VARIANT {plan?.variant || 'A'}
                </Badge>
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
                  const isSelected = crossfitDays.includes(index);
                  const canToggle = isSelected ? crossfitDays.length > 4 : crossfitDays.length < 4;
                  
                  return (
                    <button
                      key={day}
                      onClick={() => toggleDay(index)}
                      disabled={!canToggle && !isSelected}
                      className={`
                        py-2 rounded font-mono text-xs transition-colors
                        ${isSelected 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                        }
                        ${!canToggle && !isSelected ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-muted-foreground font-mono">
                Days map to: Day 1 (Olympic), Day 2 (Squat), Day 3 (Gymnastics), Day 4 (Hinge)
              </p>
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
