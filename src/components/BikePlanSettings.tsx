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
import { Bike, Info, Check, AlertCircle, Loader2 } from 'lucide-react';
import { BikePlanKey, BIKE_PLANS } from '@/lib/cyclingTemplates';
import { useToast } from '@/hooks/use-toast';

const PLAN_OPTIONS: { key: BikePlanKey; label: string }[] = [
  { key: 'bike_base_2', label: 'Cycling Base (ongoing)' },
  { key: 'bike_century_12w_v1', label: '12-Week Century Plan' },
  { key: 'bike_40k_tt_v1', label: '40K Time Trial (8 weeks)' },
  { key: 'bike_sportive_50mi_v1', label: '50-Mile Sportive (10 weeks)' },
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

const SESSION_LABELS_2DAY = ['Quality Ride', 'Long Ride'];
const SESSION_LABELS_3DAY = ['Endurance', 'Quality', 'Long'];
const TT_SESSION_LABELS_2DAY = ['Threshold', 'Tempo'];
const TT_SESSION_LABELS_3DAY = ['Endurance', 'Threshold', 'Tempo'];

interface BikePlanSettingsProps {
  enabled: boolean;
  planKey: BikePlanKey;
  bikeDays: number[];
  daysPerWeek: 2 | 3;
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  isLoading?: boolean;
  onEnabledChange: (enabled: boolean) => void | Promise<void>;
  onPlanKeyChange: (planKey: BikePlanKey) => void | Promise<void>;
  onDaysPerWeekChange: (days: 2 | 3) => void | Promise<void>;
  onBikeDaysChange: (days: number[]) => void | Promise<void>;
  onExplanationSeen: () => void;
}

export default function BikePlanSettings({
  enabled,
  planKey,
  bikeDays,
  daysPerWeek,
  hasSeenExplanation,
  currentWeekNumber,
  isLoading = false,
  onEnabledChange,
  onPlanKeyChange,
  onDaysPerWeekChange,
  onBikeDaysChange,
  onExplanationSeen,
}: BikePlanSettingsProps) {
  const { toast } = useToast();
  const [showExplanation, setShowExplanation] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [showPlanSwitchModal, setShowPlanSwitchModal] = useState(false);
  const [pendingDays, setPendingDays] = useState<number[]>(bikeDays);
  const [pendingDaysPerWeek, setPendingDaysPerWeek] = useState<2 | 3>(daysPerWeek);
  const [pendingPlanKey, setPendingPlanKey] = useState<BikePlanKey>(planKey);
  const [isSaving, setIsSaving] = useState(false);

  const currentPlan = BIKE_PLANS[planKey];
  const isTTPlan = planKey === 'bike_40k_tt_v1';
  const sessionLabels = isTTPlan 
    ? (daysPerWeek === 3 ? TT_SESSION_LABELS_3DAY : TT_SESSION_LABELS_2DAY)
    : (daysPerWeek === 3 ? SESSION_LABELS_3DAY : SESSION_LABELS_2DAY);

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      if (!hasSeenExplanation || bikeDays.length !== daysPerWeek) {
        toast({
          title: 'Bike plan setup',
          description: `Select ${daysPerWeek} bike days to enable your bike missions.`,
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

  const handlePlanChange = (newPlanKey: BikePlanKey) => {
    if (newPlanKey !== planKey) {
      setPendingPlanKey(newPlanKey);
      // For event plans, update pending days per week
      const newPlan = BIKE_PLANS[newPlanKey];
      setPendingDaysPerWeek(newPlan.defaultDays as 2 | 3);
      setShowPlanSwitchModal(true);
    }
  };

  const confirmPlanSwitch = async () => {
    setIsSaving(true);
    await onPlanKeyChange(pendingPlanKey);
    setIsSaving(false);
    setShowPlanSwitchModal(false);
    toast({ title: 'Plan Updated', description: `Switched to ${BIKE_PLANS[pendingPlanKey].name}` });
    
    // If new plan requires different day setup, open day picker
    const newPlan = BIKE_PLANS[pendingPlanKey];
    if (bikeDays.length < newPlan.minDays || bikeDays.length > newPlan.maxDays) {
      setPendingDays([]);
      setPendingDaysPerWeek(newPlan.defaultDays as 2 | 3);
      setShowDayPicker(true);
    }
  };

  const handleExplanationContinue = () => {
    onExplanationSeen();
    setShowExplanation(false);
    setPendingDays([]);
    setPendingDaysPerWeek(daysPerWeek);
    setShowDayPicker(true);
  };

  const handleDayToggle = (dayIndex: number) => {
    setPendingDays(prev => {
      if (prev.includes(dayIndex)) {
        return prev.filter(d => d !== dayIndex);
      }
      if (prev.length < pendingDaysPerWeek) {
        return [...prev, dayIndex].sort((a, b) => a - b);
      }
      // Already at max, replace the last one
      const newDays = [...prev.slice(0, pendingDaysPerWeek - 1), dayIndex].sort((a, b) => a - b);
      return newDays;
    });
  };

  const handleDaysPerWeekChange = (value: string) => {
    const newDaysPerWeek = parseInt(value) as 2 | 3;
    setPendingDaysPerWeek(newDaysPerWeek);
    if (pendingDays.length > newDaysPerWeek) {
      setPendingDays(pendingDays.slice(0, newDaysPerWeek));
    }
  };

  const handleDayPickerSave = async () => {
    if (pendingDays.length === pendingDaysPerWeek) {
      setIsSaving(true);
      await onDaysPerWeekChange(pendingDaysPerWeek);
      await onBikeDaysChange(pendingDays);
      await onEnabledChange(true);
      setIsSaving(false);
      setShowDayPicker(false);
      toast({ title: 'Bike Plan Enabled', description: 'Your bike days have been saved.' });
    }
  };

  const openExplanation = () => {
    setShowExplanation(true);
  };

  const pendingIsTTPlan = pendingPlanKey === 'bike_40k_tt_v1';
  const pendingSessionLabels = pendingIsTTPlan
    ? (pendingDaysPerWeek === 3 ? TT_SESSION_LABELS_3DAY : TT_SESSION_LABELS_2DAY)
    : (pendingDaysPerWeek === 3 ? SESSION_LABELS_3DAY : SESSION_LABELS_2DAY);

  return (
    <>
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-mono text-lg">
            <Bike className="w-5 h-5 text-primary" />
            BIKE PLAN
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
            Add bike missions (replaces conditioning)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Plan Selector (always visible) */}
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">SELECT PLAN</Label>
            <Select value={planKey} onValueChange={(v) => handlePlanChange(v as BikePlanKey)}>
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
            <Label htmlFor="bike-plan-toggle" className="font-mono text-sm">
              Enable Bike Plan
            </Label>
            {isSaving || isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : (
              <Switch
                id="bike-plan-toggle"
                checked={enabled}
                onCheckedChange={handleToggle}
              />
            )}
          </div>

          {/* Week Progress (for Century plan) */}
          {enabled && planKey === 'bike_century_12w_v1' && (
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-1">CURRENT WEEK</p>
              <p className="font-mono text-lg">Week {currentWeekNumber} of 12</p>
            </div>
          )}

          {/* Bike Days Display */}
          {enabled && bikeDays.length === daysPerWeek && (
            <div className="bg-primary/5 rounded p-3 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground mb-2">
                BIKE DAYS ({daysPerWeek}/week)
              </p>
              <div className="flex gap-2">
                {DAYS.map(day => (
                  <span
                    key={day.index}
                    className={`w-8 h-8 rounded flex items-center justify-center font-mono text-xs ${
                      bikeDays.includes(day.index)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/30 text-muted-foreground'
                    }`}
                  >
                    {day.short}
                  </span>
                ))}
              </div>
              <div className="mt-2 text-xs text-muted-foreground font-mono">
                {bikeDays.map((d, i) => (
                  <span key={d}>
                    {DAYS[d].name}: {sessionLabels[i]}
                    {i < bikeDays.length - 1 ? ' • ' : ''}
                  </span>
                ))}
              </div>
              <Button
                variant="link"
                size="sm"
                className="font-mono text-xs px-0 mt-2"
                onClick={() => {
                  setPendingDays(bikeDays);
                  setPendingDaysPerWeek(daysPerWeek);
                  setShowDayPicker(true);
                }}
              >
                Change bike days
              </Button>
            </div>
          )}

          {/* Setup needed message */}
          {!enabled && bikeDays.length !== daysPerWeek && (
            <p className="text-xs text-amber-500 font-mono">
              Select {daysPerWeek} bike days to enable
            </p>
          )}
        </CardContent>
      </Card>

      {/* Explanation Modal */}
      <Dialog open={showExplanation} onOpenChange={setShowExplanation}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <Bike className="w-5 h-5 text-primary" />
              BIKE PLAN ACTIVATED
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Adds 2-3 Bike Missions to your week</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Replaces Conditioning Missions on your selected bike days</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Lifting and running programs stay the same</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>You can turn this off anytime — your bike history is saved</span>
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

      {/* Plan Switch Confirmation Modal */}
      <Dialog open={showPlanSwitchModal} onOpenChange={setShowPlanSwitchModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              SWITCH BIKE PLAN
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-2">
                <p className="text-sm">
                  Switching to <strong>{BIKE_PLANS[pendingPlanKey].name}</strong>
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Future Bike Missions will update</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>History and trends remain saved</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Progress data is preserved</span>
                  </li>
                </ul>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowPlanSwitchModal(false)}
              className="font-mono"
            >
              CANCEL
            </Button>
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
            <DialogTitle className="font-mono">SELECT BIKE DAYS</DialogTitle>
            <DialogDescription>
              Choose your bike mission days. These will replace conditioning on those days.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            {/* Days per week selector (only for Century plan) */}
            {planKey === 'bike_century_12w_v1' && (
              <div className="space-y-2">
                <Label className="font-mono text-xs">CYCLING FREQUENCY</Label>
                <Select 
                  value={pendingDaysPerWeek.toString()} 
                  onValueChange={handleDaysPerWeekChange}
                >
                  <SelectTrigger className="font-mono">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2" className="font-mono">
                      2 days/week (Quality + Long)
                    </SelectItem>
                    <SelectItem value="3" className="font-mono">
                      3 days/week (+ Endurance)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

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
                Selected: {pendingDays.length}/{pendingDaysPerWeek}
              </p>
              {pendingDays.length === pendingDaysPerWeek && (
                <div className="text-xs text-primary font-mono mt-2 space-y-1">
                  {pendingDays.map((d, i) => (
                    <p key={d}>Day {i + 1} ({DAYS[d].name}): {pendingSessionLabels[i]}</p>
                  ))}
                </div>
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
              disabled={pendingDays.length !== pendingDaysPerWeek || isSaving}
              className="font-mono"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              SAVE BIKE DAYS
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
