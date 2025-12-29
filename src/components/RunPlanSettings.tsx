import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Footprints, Info, Check } from 'lucide-react';

const DAYS = [
  { index: 0, short: 'S', name: 'Sun' },
  { index: 1, short: 'M', name: 'Mon' },
  { index: 2, short: 'T', name: 'Tue' },
  { index: 3, short: 'W', name: 'Wed' },
  { index: 4, short: 'T', name: 'Thu' },
  { index: 5, short: 'F', name: 'Fri' },
  { index: 6, short: 'S', name: 'Sat' },
];

interface RunPlanSettingsProps {
  enabled: boolean;
  runDays: number[];
  hasSeenExplanation: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onRunDaysChange: (days: number[]) => void;
  onExplanationSeen: () => void;
}

export default function RunPlanSettings({
  enabled,
  runDays,
  hasSeenExplanation,
  onEnabledChange,
  onRunDaysChange,
  onExplanationSeen,
}: RunPlanSettingsProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [pendingDays, setPendingDays] = useState<number[]>(runDays);

  const handleToggle = (checked: boolean) => {
    if (checked) {
      // Turning ON
      if (!hasSeenExplanation || runDays.length !== 3) {
        // Show explanation modal
        setShowExplanation(true);
      } else {
        onEnabledChange(true);
      }
    } else {
      // Turning OFF
      onEnabledChange(false);
    }
  };

  const handleExplanationContinue = () => {
    onExplanationSeen();
    setShowExplanation(false);
    setPendingDays([]);
    setShowDayPicker(true);
  };

  const handleDayToggle = (dayIndex: number) => {
    setPendingDays(prev => {
      if (prev.includes(dayIndex)) {
        return prev.filter(d => d !== dayIndex);
      }
      if (prev.length < 3) {
        return [...prev, dayIndex].sort((a, b) => a - b);
      }
      // Already 3 selected, replace the last one
      const newDays = [...prev.slice(0, 2), dayIndex].sort((a, b) => a - b);
      return newDays;
    });
  };

  const handleDayPickerSave = () => {
    if (pendingDays.length === 3) {
      onRunDaysChange(pendingDays);
      onEnabledChange(true);
      setShowDayPicker(false);
    }
  };

  const openExplanation = () => {
    setShowExplanation(true);
  };

  return (
    <>
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-mono text-lg">
            <Footprints className="w-5 h-5 text-primary" />
            RUN PLAN
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 ml-auto"
              onClick={openExplanation}
            >
              <Info className="w-4 h-4 text-muted-foreground" />
            </Button>
          </CardTitle>
          <CardDescription className="font-mono text-xs">
            Add 3 run missions per week
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="run-plan-toggle" className="font-mono text-sm">
              Enable Running Base
            </Label>
            <Switch
              id="run-plan-toggle"
              checked={enabled}
              onCheckedChange={handleToggle}
            />
          </div>

          {enabled && runDays.length === 3 && (
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">RUN DAYS</p>
              <div className="flex gap-2">
                {DAYS.map(day => (
                  <span
                    key={day.index}
                    className={`w-8 h-8 rounded flex items-center justify-center font-mono text-xs ${
                      runDays.includes(day.index)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/30 text-muted-foreground'
                    }`}
                  >
                    {day.short}
                  </span>
                ))}
              </div>
              <Button
                variant="link"
                size="sm"
                className="font-mono text-xs px-0 mt-2"
                onClick={() => {
                  setPendingDays(runDays);
                  setShowDayPicker(true);
                }}
              >
                Change run days
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Explanation Modal */}
      <Dialog open={showExplanation} onOpenChange={setShowExplanation}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <Footprints className="w-5 h-5 text-primary" />
              RUN PLAN ACTIVATED
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Adds 3 Run Missions to your week</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Replaces Conditioning Missions on your selected run days</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Your lifting program stays the same</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>You can turn this off anytime — your run history is saved</span>
                  </li>
                </ul>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleExplanationContinue} className="w-full font-mono">
              CONTINUE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Day Picker Modal */}
      <Dialog open={showDayPicker} onOpenChange={setShowDayPicker}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono">SELECT 3 RUN DAYS</DialogTitle>
            <DialogDescription>
              Choose exactly 3 days for your run missions. These will replace conditioning on those days.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="grid grid-cols-7 gap-2">
              {DAYS.map(day => {
                const isSelected = pendingDays.includes(day.index);
                const order = isSelected ? pendingDays.indexOf(day.index) + 1 : null;
                
                return (
                  <button
                    key={day.index}
                    onClick={() => handleDayToggle(day.index)}
                    className={`
                      aspect-square rounded-lg flex flex-col items-center justify-center font-mono text-sm
                      transition-all border-2
                      ${isSelected 
                        ? 'bg-primary text-primary-foreground border-primary' 
                        : 'bg-muted/30 text-muted-foreground border-transparent hover:border-primary/50'}
                    `}
                  >
                    <span className="text-xs">{day.name}</span>
                    {order && (
                      <span className="text-[10px] opacity-70">#{order}</span>
                    )}
                  </button>
                );
              })}
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-sm font-mono text-muted-foreground">
                Selected: {pendingDays.length}/3
              </p>
              {pendingDays.length === 3 && (
                <p className="text-xs text-primary font-mono mt-1">
                  Day 1: Easy Run • Day 2: Intervals • Day 3: Long Run
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDayPicker(false)}
              className="font-mono"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleDayPickerSave}
              disabled={pendingDays.length !== 3}
              className="font-mono"
            >
              SAVE RUN DAYS
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
