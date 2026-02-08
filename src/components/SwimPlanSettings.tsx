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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Waves, Info, Check, AlertCircle, Loader2 } from 'lucide-react';
import { SwimPlanKey, SWIM_PLANS } from '@/lib/swimTemplates';
import { useToast } from '@/hooks/use-toast';

const PLAN_OPTIONS: { key: SwimPlanKey; label: string }[] = [
  { key: 'swim_1600_2d', label: '1600m Swim — 2 days/week' },
  { key: 'swim_1600_3d', label: '1600m Swim — 3 days/week' },
];

const DAYS = [
  { index: 0, short: 'S', name: 'Sun' },
  { index: 1, short: 'M', name: 'Mon' },
  { index: 2, short: 'T', name: 'Tue' },
  { index: 3, short: 'W', name: 'Wed' },
  { index: 4, short: 'T', name: 'Thu' },
  { index: 5, short: 'F', name: 'Fri' },
  { index: 6, short: 'S', name: 'Sat' },
];

const SESSION_LABELS_2DAY = ['Technique + Intervals', 'Endurance'];
const SESSION_LABELS_3DAY = ['Technique', 'Intervals', 'Endurance'];

interface SwimPlanSettingsProps {
  enabled: boolean;
  planKey: SwimPlanKey;
  swimDays: number[];
  daysPerWeek: number;
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  isLoading?: boolean;
  onEnabledChange: (enabled: boolean) => void | Promise<void>;
  onPlanKeyChange: (planKey: SwimPlanKey) => void | Promise<void>;
  onSwimDaysChange: (days: number[]) => void | Promise<void>;
  onExplanationSeen: () => void;
}

export default function SwimPlanSettings({
  enabled,
  planKey,
  swimDays,
  daysPerWeek,
  hasSeenExplanation,
  currentWeekNumber,
  isLoading = false,
  onEnabledChange,
  onPlanKeyChange,
  onSwimDaysChange,
  onExplanationSeen,
}: SwimPlanSettingsProps) {
  const { toast } = useToast();
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showPlanSwitchModal, setShowPlanSwitchModal] = useState(false);
  const [pendingDays, setPendingDays] = useState<number[]>(swimDays);
  const [pendingPlanKey, setPendingPlanKey] = useState<SwimPlanKey>(planKey);
  const [isSaving, setIsSaving] = useState(false);

  const currentPlan = SWIM_PLANS[planKey];
  const sessionLabels = daysPerWeek === 3 ? SESSION_LABELS_3DAY : SESSION_LABELS_2DAY;

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      if (!hasSeenExplanation || swimDays.length !== daysPerWeek) {
        toast({
          title: 'Swim plan setup',
          description: `Select ${daysPerWeek} swim days to enable your swim missions.`,
        });
        setShowExplanation(true);
        return;
      }
      setIsSaving(true);
      await onEnabledChange(true);
      setIsSaving(false);
      return;
    }
    setIsSaving(true);
    await onEnabledChange(false);
    setIsSaving(false);
  };

  const handlePlanChange = (newPlanKey: SwimPlanKey) => {
    if (newPlanKey !== planKey) {
      setPendingPlanKey(newPlanKey);
      setShowPlanSwitchModal(true);
    }
  };

  const confirmPlanSwitch = async () => {
    setIsSaving(true);
    await onPlanKeyChange(pendingPlanKey);
    setIsSaving(false);
    setShowPlanSwitchModal(false);
    toast({ title: 'Plan Updated', description: `Switched to ${SWIM_PLANS[pendingPlanKey].name}` });

    const newPlan = SWIM_PLANS[pendingPlanKey];
    if (swimDays.length !== newPlan.daysPerWeek) {
      setPendingDays([]);
      setShowDayPicker(true);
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
      if (prev.includes(dayIndex)) return prev.filter(d => d !== dayIndex);
      if (prev.length < daysPerWeek) return [...prev, dayIndex].sort((a, b) => a - b);
      return [...prev.slice(0, daysPerWeek - 1), dayIndex].sort((a, b) => a - b);
    });
  };

  const handleDayPickerSave = async () => {
    if (pendingDays.length === daysPerWeek) {
      setIsSaving(true);
      // setSwimDays already sets enabled: true, no need for a separate onEnabledChange call
      await onSwimDaysChange(pendingDays);
      setIsSaving(false);
      setShowDayPicker(false);
      toast({ title: 'Swim Plan Enabled', description: 'Your swim days have been saved.' });
    }
  };

  return (
    <>
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-mono text-lg">
            <Waves className="w-5 h-5 text-primary" />
            SWIM PLAN
            <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto" onClick={() => setShowExplanation(true)}>
              <Info className="w-4 h-4 text-muted-foreground" />
            </Button>
          </CardTitle>
          <CardDescription className="font-mono text-xs">
            1600m swim program — build distance confidence
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Plan Selector */}
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">SELECT PLAN</Label>
            <Select value={planKey} onValueChange={(v) => handlePlanChange(v as SwimPlanKey)}>
              <SelectTrigger className="font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PLAN_OPTIONS.map(option => (
                  <SelectItem key={option.key} value={option.key} className="font-mono">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground font-mono">{currentPlan.description}</p>
          </div>

          {/* Enable Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="swim-plan-toggle" className="font-mono text-sm">Enable Swim Plan</Label>
            {isSaving || isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : (
              <Switch id="swim-plan-toggle" checked={enabled} onCheckedChange={handleToggle} />
            )}
          </div>

          {/* Week Progress */}
          {enabled && (
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-1">CURRENT WEEK</p>
              <p className="font-mono text-lg">Week {currentWeekNumber} of {currentPlan.weeks}</p>
            </div>
          )}

          {/* Swim Days Display */}
          {enabled && swimDays.length === daysPerWeek && (
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">SWIM DAYS ({daysPerWeek}/week)</p>
              <div className="flex gap-2">
                {DAYS.map(day => (
                  <span
                    key={day.index}
                    className={`w-8 h-8 rounded flex items-center justify-center font-mono text-xs ${
                      swimDays.includes(day.index)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/30 text-muted-foreground'
                    }`}
                  >
                    {day.short}
                  </span>
                ))}
              </div>
              <div className="mt-2 text-xs text-muted-foreground font-mono">
                {swimDays.map((d, i) => (
                  <span key={d}>
                    {DAYS[d].name}: {sessionLabels[i]}
                    {i < swimDays.length - 1 ? ' • ' : ''}
                  </span>
                ))}
              </div>
              <Button
                variant="link"
                size="sm"
                className="font-mono text-xs px-0 mt-2"
                onClick={() => { setPendingDays(swimDays); setShowDayPicker(true); }}
              >
                Change swim days
              </Button>
            </div>
          )}

          {!enabled && swimDays.length !== daysPerWeek && (
            <p className="text-xs text-amber-500 font-mono">Select {daysPerWeek} swim days to enable</p>
          )}
        </CardContent>
      </Card>

      {/* Explanation Modal */}
      <Dialog open={showExplanation} onOpenChange={setShowExplanation}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <Waves className="w-5 h-5 text-primary" />
              SWIM OPERATOR — 1600M
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-sm">8-week progressive build to continuous 1600m swimming.</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Adds Swim Missions to your week</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Focus on technique, breathing, and distance confidence</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>All other plans stay the same</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Turn off anytime — swim history is saved</span>
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground italic">
                  "Distance comes from patience, not ego."
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleExplanationContinue} className="w-full font-mono">CONTINUE</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Plan Switch Modal */}
      <Dialog open={showPlanSwitchModal} onOpenChange={setShowPlanSwitchModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              SWITCH SWIM PLAN
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-sm">Switching to <strong>{SWIM_PLANS[pendingPlanKey].name}</strong></p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Future swim missions will update</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>History preserved</span>
                  </li>
                </ul>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPlanSwitchModal(false)} className="font-mono">CANCEL</Button>
            <Button onClick={confirmPlanSwitch} disabled={isSaving} className="font-mono">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              SWITCH PLAN
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Day Picker Modal */}
      <Dialog open={showDayPicker} onOpenChange={setShowDayPicker}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono">SELECT SWIM DAYS</DialogTitle>
            <DialogDescription>Choose {daysPerWeek} days for swim missions.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-7 gap-2">
              {DAYS.map(day => {
                const isSelected = pendingDays.includes(day.index);
                const order = isSelected ? pendingDays.indexOf(day.index) + 1 : null;
                return (
                  <button
                    key={day.index}
                    onClick={() => handleDayToggle(day.index)}
                    className={`aspect-square rounded-lg flex flex-col items-center justify-center font-mono text-sm transition-all border-2 ${
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted/30 text-muted-foreground border-transparent hover:border-primary/50'
                    }`}
                  >
                    <span className="text-xs">{day.name}</span>
                    {order && <span className="text-[10px] opacity-70">#{order}</span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm font-mono text-muted-foreground">Selected: {pendingDays.length}/{daysPerWeek}</p>
              {pendingDays.length === daysPerWeek && (
                <div className="text-xs text-primary font-mono mt-2 space-y-1">
                  {pendingDays.map((d, i) => (
                    <p key={d}>Day {i + 1} ({DAYS[d].name}): {sessionLabels[i]}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleDayPickerSave}
              disabled={pendingDays.length !== daysPerWeek || isSaving}
              className="w-full font-mono"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              SAVE SWIM DAYS
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
