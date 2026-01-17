import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Heart,
  Info,
  X,
  Calendar,
} from 'lucide-react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface RebuildPlanSettingsProps {
  enabled: boolean;
  rebuildDays: number[];
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  onEnabledChange: (enabled: boolean) => Promise<void>;
  onRebuildDaysChange: (days: number[]) => Promise<void>;
  onExplanationSeen: () => Promise<void>;
}

export default function RebuildPlanSettings({
  enabled,
  rebuildDays,
  hasSeenExplanation,
  currentWeekNumber,
  onEnabledChange,
  onRebuildDaysChange,
  onExplanationSeen,
}: RebuildPlanSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(!hasSeenExplanation && enabled);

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

  const [pendingDays, setPendingDays] = useState<number[]>(rebuildDays);
  
  // Sync pending with actual when props change
  useEffect(() => {
    setPendingDays(rebuildDays);
  }, [rebuildDays]);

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
      await onRebuildDaysChange(pendingDays);
    }
  };

  const canSave = pendingDays.length === 4 && 
    JSON.stringify(pendingDays) !== JSON.stringify(rebuildDays);

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <Heart className="w-5 h-5 text-primary" />
          FOUNDATIONAL REBUILD
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Restore mobility, movement confidence, and low-load strength
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="rebuild-toggle" className="font-mono text-sm">
            Enable Rebuild Program
          </Label>
          <Switch
            id="rebuild-toggle"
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
                  <p className="text-sm font-mono text-foreground mb-1">Foundational Rebuild</p>
                  <p className="text-xs text-muted-foreground">
                    This program is designed for <strong>post-surgery recovery, chronic pain, or long layoffs</strong>. 
                    It prioritizes movement confidence, mobility, and controlled low-load strength over intensity. 
                    RPE is capped at 5-6 with conservative progression.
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
              <p className="text-xs font-mono text-muted-foreground mb-2">ACTIVE PLAN</p>
              <p className="font-mono font-bold">4-Day Rebuild</p>
              <p className="text-xs text-muted-foreground mt-1">
                Controlled progression: tempo → volume → range → load
              </p>
              <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground">
                <span>4 days/week</span>
                <span>•</span>
                <span>RPE 5-6 cap</span>
                <span>•</span>
                <span>Week {currentWeekNumber}</span>
              </div>
            </div>

            {/* Day Selection */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <Label className="text-xs font-mono text-muted-foreground">
                  REBUILD DAYS (select exactly 4)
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
                  {pendingDays.length}/4 days selected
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

            {/* Program Focus */}
            <div className="space-y-1">
              <p className="text-xs font-mono text-muted-foreground">PROGRAM FOCUS</p>
              <div className="flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[10px] font-mono">
                  Movement Confidence
                </Badge>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Mobility
                </Badge>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Low-Load Strength
                </Badge>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Conservative Progression
                </Badge>
              </div>
            </div>

            {/* Safety Note */}
            <p className="text-[10px] text-muted-foreground font-mono italic">
              This program supports general fitness reconditioning and is not medical rehabilitation. 
              Always follow guidance from your healthcare provider.
            </p>
          </>
        )}

        {!enabled && (
          <p className="text-xs text-muted-foreground font-mono">
            Enable to add Rebuild missions focused on movement confidence and recovery.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
