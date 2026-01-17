import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy,
  Info,
  X,
  Calendar,
  ChevronDown
} from 'lucide-react';
import { 
  HyroxPlanKey, 
  HYROX_PLANS, 
  DEFAULT_HYROX_DAYS,
  getPhaseLabel 
} from '@/lib/hyroxTemplates';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface HyroxPlanSettingsProps {
  enabled: boolean;
  planKey: HyroxPlanKey;
  hyroxDays: number[];
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  onEnabledChange: (enabled: boolean) => Promise<void>;
  onPlanKeyChange: (key: HyroxPlanKey) => Promise<void>;
  onHyroxDaysChange: (days: number[]) => Promise<void>;
  onExplanationSeen: () => Promise<void>;
}

export default function HyroxPlanSettings({
  enabled,
  planKey,
  hyroxDays,
  hasSeenExplanation,
  currentWeekNumber,
  onEnabledChange,
  onPlanKeyChange,
  onHyroxDaysChange,
  onExplanationSeen,
}: HyroxPlanSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(!hasSeenExplanation && enabled);
  const plan = HYROX_PLANS[planKey];
  const requiredDays = plan?.frequency || 5;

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

  const [pendingDays, setPendingDays] = useState<number[]>(hyroxDays);
  
  // Sync pending with actual when props change
  useEffect(() => {
    setPendingDays(hyroxDays);
  }, [hyroxDays]);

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
    if (pendingDays.length === requiredDays) {
      await onHyroxDaysChange(pendingDays);
    }
  };

  const handlePlanChange = async (newPlanKey: HyroxPlanKey) => {
    await onPlanKeyChange(newPlanKey);
    // Reset days to default for the new plan
    const defaultDays = DEFAULT_HYROX_DAYS[newPlanKey];
    setPendingDays(defaultDays);
    await onHyroxDaysChange(defaultDays);
  };

  const canSave = pendingDays.length === requiredDays && 
    JSON.stringify(pendingDays) !== JSON.stringify(hyroxDays);

  // Get current phase based on week number
  const getCurrentPhase = () => {
    if (!plan) return 'accumulation';
    const weekIdx = ((currentWeekNumber - 1) % plan.weeks) % plan.weeklyStructure.length;
    return plan.weeklyStructure[weekIdx]?.phase || 'accumulation';
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <Trophy className="w-5 h-5 text-primary" />
          HYROX PROGRAM
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          HYROX-style race preparation with running + functional stations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="hyrox-toggle" className="font-mono text-sm">
            Enable HYROX Training
          </Label>
          <Switch
            id="hyrox-toggle"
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
                  <p className="text-sm font-mono text-foreground mb-1">HYROX Training</p>
                  <p className="text-xs text-muted-foreground">
                    HYROX is a <strong>hybrid racing</strong> format combining sustained running with functional fitness stations. 
                    Choose <strong>Lite</strong> for gradual base building, or <strong>Pro</strong> for competitive race preparation.
                    Both programs follow an 8-week periodized structure.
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
            {/* Plan Selection */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-mono text-muted-foreground">ACTIVE PLAN</p>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="sm" className="font-mono text-xs h-6 gap-1">
                      {plan?.level === 'advanced' ? 'PRO' : 'LITE'}
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {Object.values(HYROX_PLANS).map((p) => (
                      <DropdownMenuItem
                        key={p.key}
                        onClick={() => handlePlanChange(p.key)}
                        className={`font-mono text-xs ${p.key === planKey ? 'bg-accent' : ''}`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold">
                            {p.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {p.level === 'advanced' ? 'Advanced/Competitive' : 'Beginner/Intermediate'}
                          </span>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="font-mono font-bold">{plan?.name || 'HYROX Operator Lite'}</p>
              <p className="text-xs text-muted-foreground mt-1">{plan?.description?.substring(0, 100)}...</p>
              <div className="flex items-center gap-4 mt-2 text-xs font-mono text-muted-foreground">
                <span>{plan?.frequency || 5} days/week</span>
                <span>•</span>
                <span>{plan?.sessionDuration || '60-75 min'}</span>
                <span>•</span>
                <span>Week {currentWeekNumber} • {getPhaseLabel(getCurrentPhase())}</span>
              </div>
            </div>

            {/* Day Selection */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <Label className="text-xs font-mono text-muted-foreground">
                  HYROX DAYS (select exactly {requiredDays})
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
                  {pendingDays.length}/{requiredDays} days selected • Maps to Day 1-{requiredDays} sessions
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
            Enable to add HYROX missions to your schedule.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
