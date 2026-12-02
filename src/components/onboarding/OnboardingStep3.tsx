import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Clock, Dumbbell, AlertTriangle, Ruler, Footprints, Bike, Zap, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

const WEEKDAYS = [
  { index: 0, short: 'SUN', full: 'Sunday' },
  { index: 1, short: 'MON', full: 'Monday' },
  { index: 2, short: 'TUE', full: 'Tuesday' },
  { index: 3, short: 'WED', full: 'Wednesday' },
  { index: 4, short: 'THU', full: 'Thursday' },
  { index: 5, short: 'FRI', full: 'Friday' },
  { index: 6, short: 'SAT', full: 'Saturday' },
];

const SESSION_LENGTHS = [
  { id: '30_45', label: '30–45 minutes' },
  { id: '45_60', label: '45–60 minutes' },
  { id: '60_75', label: '60–75 minutes' },
];

const EQUIPMENT_OPTIONS = [
  { id: 'full_gym', label: 'Full gym (barbell, rack, plates)' },
  { id: 'dumbbells', label: 'Dumbbells only' },
  { id: 'bands', label: 'Bands only' },
  { id: 'minimal', label: 'Minimal / bodyweight' },
];

const LIMITATION_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'back', label: 'Back' },
  { id: 'knee', label: 'Knee' },
  { id: 'hip', label: 'Hip' },
  { id: 'surgery', label: 'Post-surgery recovery' },
  { id: 'chronic_pain', label: 'Chronic pain / old injury' },
  { id: 'other', label: 'Other' },
];

interface OnboardingStep3Props {
  trainingDays: number[];
  sessionLength: string;
  equipment: string[];
  limitations: string[];
  limitationsOther: string;
  heightIn: string;
  weightLb: string;
  currentActivities: string[];
  liftingTemplatePref: string;
  runDays: number[];
  bikeDays: number[];
  crossfitDays: number[];
  onTrainingDaysChange: (days: number[]) => void;
  onSessionLengthChange: (length: string) => void;
  onEquipmentChange: (equipment: string[]) => void;
  onLimitationsChange: (limitations: string[]) => void;
  onLimitationsOtherChange: (text: string) => void;
  onHeightChange: (height: string) => void;
  onWeightChange: (weight: string) => void;
  onRunDaysChange: (days: number[]) => void;
  onBikeDaysChange: (days: number[]) => void;
  onCrossfitDaysChange: (days: number[]) => void;
}

export default function OnboardingStep3({
  trainingDays,
  sessionLength,
  equipment,
  limitations,
  limitationsOther,
  heightIn,
  weightLb,
  currentActivities,
  liftingTemplatePref,
  runDays,
  bikeDays,
  crossfitDays,
  onTrainingDaysChange,
  onSessionLengthChange,
  onEquipmentChange,
  onLimitationsChange,
  onLimitationsOtherChange,
  onHeightChange,
  onWeightChange,
  onRunDaysChange,
  onBikeDaysChange,
  onCrossfitDaysChange,
}: OnboardingStep3Props) {
  const hasLifting = currentActivities.includes('lifting');
  const hasCrossfit = currentActivities.includes('crossfit');
  const hasRunning = currentActivities.includes('running');
  const hasCycling = currentActivities.includes('cycling');

  // Determine required lifting days based on template
  const liftingDaysRequired = useMemo(() => {
    if (!hasLifting) return 0;
    switch (liftingTemplatePref) {
      case 'fb_3': return 3;
      case 'ul_4': return 4;
      case 'mg_5': return 5;
      case 'af_4': return 5;
      case 'f5_5': return 5;
      case 'recommend':
      default:
        return 4; // Default to 4-day if recommend
    }
  }, [hasLifting, liftingTemplatePref]);

  const getLiftingTemplateName = () => {
    switch (liftingTemplatePref) {
      case 'fb_3': return '3-Day Full Body';
      case 'ul_4': return '4-Day Upper/Lower Split';
      case 'mg_5': return '5-Day Muscle Group Split';
      case 'af_4': return '5-Day Beachin';
      case 'f5_5': return '5-Day Forged 5';
      case 'recommend':
      default:
        return '4-Day Upper/Lower Split';
    }
  };

  // Primary activity days are either lifting or crossfit days
  const primaryDays = hasLifting ? trainingDays : hasCrossfit ? crossfitDays : [];
  
  // Calculate conditioning days (days not used by primary activity)
  const conditioningDays = useMemo(() => {
    if (!hasLifting && !hasCrossfit) return [];
    const allDays = [0, 1, 2, 3, 4, 5, 6];
    return allDays.filter(d => !primaryDays.includes(d));
  }, [primaryDays, hasLifting, hasCrossfit]);

  const toggleTrainingDay = (index: number) => {
    if (trainingDays.includes(index)) {
      if (trainingDays.length > 1) {
        onTrainingDaysChange(trainingDays.filter((d) => d !== index).sort((a, b) => a - b));
      }
    } else if (trainingDays.length < liftingDaysRequired) {
      onTrainingDaysChange([...trainingDays, index].sort((a, b) => a - b));
    }
  };

  const toggleCrossfitDay = (index: number) => {
    if (crossfitDays.includes(index)) {
      if (crossfitDays.length > 1) {
        onCrossfitDaysChange(crossfitDays.filter((d) => d !== index).sort((a, b) => a - b));
      }
    } else if (crossfitDays.length < 4) {
      onCrossfitDaysChange([...crossfitDays, index].sort((a, b) => a - b));
    }
  };

  const toggleRunDay = (index: number) => {
    if (runDays.includes(index)) {
      if (runDays.length > 1) {
        onRunDaysChange(runDays.filter((d) => d !== index).sort((a, b) => a - b));
      }
    } else if (runDays.length < 3) {
      onRunDaysChange([...runDays, index].sort((a, b) => a - b));
    }
  };

  const toggleBikeDay = (index: number) => {
    if (bikeDays.includes(index)) {
      if (bikeDays.length > 1) {
        onBikeDaysChange(bikeDays.filter((d) => d !== index).sort((a, b) => a - b));
      }
    } else if (bikeDays.length < 3) {
      onBikeDaysChange([...bikeDays, index].sort((a, b) => a - b));
    }
  };

  const toggleEquipment = (id: string) => {
    if (equipment.includes(id)) {
      onEquipmentChange(equipment.filter((e) => e !== id));
    } else {
      onEquipmentChange([...equipment, id]);
    }
  };

  const toggleLimitation = (id: string) => {
    if (id === 'none') {
      onLimitationsChange(['none']);
      return;
    }
    
    const newLimitations = limitations.filter((l) => l !== 'none');
    if (newLimitations.includes(id)) {
      onLimitationsChange(newLimitations.filter((l) => l !== id));
    } else {
      onLimitationsChange([...newLimitations, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Lifting Day Picker */}
      {hasLifting && (
        <Card className="bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-primary" />
              <CardTitle className="font-mono text-sm">SELECT YOUR LIFTING DAYS</CardTitle>
            </div>
            <CardDescription className="font-mono text-xs">
              {getLiftingTemplateName()} — select exactly {liftingDaysRequired} days. ({trainingDays.length}/{liftingDaysRequired} selected)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => {
                const isSelected = trainingDays.includes(day.index);
                const isDisabled = !isSelected && trainingDays.length >= liftingDaysRequired;
                const orderIndex = trainingDays.indexOf(day.index) + 1;

                return (
                  <button
                    key={day.index}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleTrainingDay(day.index)}
                    className={cn(
                      'relative flex flex-col items-center justify-center p-2 rounded border transition-all',
                      isSelected
                        ? 'bg-primary/20 border-primary text-primary'
                        : isDisabled
                        ? 'opacity-40 cursor-not-allowed border-border/30'
                        : 'border-border/50 hover:border-primary/30 hover:bg-card cursor-pointer'
                    )}
                  >
                    <span className="font-mono text-xs">{day.short}</span>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-mono rounded-full flex items-center justify-center">
                        {orderIndex}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* CrossFit Day Picker */}
      {hasCrossfit && (
        <Card className="bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <CardTitle className="font-mono text-sm">SELECT YOUR CROSSFIT DAYS</CardTitle>
            </div>
            <CardDescription className="font-mono text-xs">
              CrossFit is a 4-day program — select exactly 4 days. ({crossfitDays.length}/4 selected)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => {
                const isSelected = crossfitDays.includes(day.index);
                const isDisabled = !isSelected && crossfitDays.length >= 4;
                const orderIndex = crossfitDays.indexOf(day.index) + 1;

                return (
                  <button
                    key={day.index}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleCrossfitDay(day.index)}
                    className={cn(
                      'relative flex flex-col items-center justify-center p-2 rounded border transition-all',
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : isDisabled
                        ? 'opacity-40 cursor-not-allowed border-border/30'
                        : 'border-border/50 hover:border-amber-500/30 hover:bg-card cursor-pointer'
                    )}
                  >
                    <span className="font-mono text-xs">{day.short}</span>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-[10px] font-mono rounded-full flex items-center justify-center">
                        {orderIndex}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conditioning Days Info */}
      {(hasLifting || hasCrossfit) && !hasRunning && !hasCycling && conditioningDays.length > 0 && (
        <Alert className="border-muted-foreground/30 bg-muted/30">
          <Info className="h-4 w-4" />
          <AlertDescription className="font-mono text-xs">
            Your other days ({conditioningDays.map(d => WEEKDAYS[d].short).join(', ')}) will have optional conditioning missions (Aerobic Base, Intervals, or Chassis).
          </AlertDescription>
        </Alert>
      )}

      {/* Run Days - shown if running is selected */}
      {hasRunning && (
        <Card className="bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Footprints className="w-4 h-4 text-blue-500" />
              <CardTitle className="font-mono text-sm">SELECT YOUR RUN DAYS</CardTitle>
            </div>
            <CardDescription className="font-mono text-xs">
              Select 1–3 days for running. ({runDays.length}/3 selected)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => {
                const isSelected = runDays.includes(day.index);
                const isDisabled = !isSelected && runDays.length >= 3;
                const orderIndex = runDays.indexOf(day.index) + 1;
                const isOverlap = primaryDays.includes(day.index);

                return (
                  <button
                    key={day.index}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleRunDay(day.index)}
                    className={cn(
                      'relative flex flex-col items-center justify-center p-2 rounded border transition-all',
                      isSelected
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                        : isDisabled
                        ? 'opacity-40 cursor-not-allowed border-border/30'
                        : 'border-border/50 hover:border-blue-500/30 hover:bg-card cursor-pointer'
                    )}
                  >
                    <span className="font-mono text-xs">{day.short}</span>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 text-white text-[10px] font-mono rounded-full flex items-center justify-center">
                        {orderIndex}
                      </span>
                    )}
                    {isOverlap && isSelected && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-mono text-muted-foreground pt-3">
              Run days can overlap with lifting/CrossFit — missions will stack.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Bike Days - shown if cycling is selected */}
      {hasCycling && (
        <Card className="bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Bike className="w-4 h-4 text-orange-500" />
              <CardTitle className="font-mono text-sm">SELECT YOUR BIKE DAYS</CardTitle>
            </div>
            <CardDescription className="font-mono text-xs">
              Select 1–3 days for cycling. ({bikeDays.length}/3 selected)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => {
                const isSelected = bikeDays.includes(day.index);
                const isDisabled = !isSelected && bikeDays.length >= 3;
                const orderIndex = bikeDays.indexOf(day.index) + 1;
                const isOverlap = primaryDays.includes(day.index);

                return (
                  <button
                    key={day.index}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleBikeDay(day.index)}
                    className={cn(
                      'relative flex flex-col items-center justify-center p-2 rounded border transition-all',
                      isSelected
                        ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                        : isDisabled
                        ? 'opacity-40 cursor-not-allowed border-border/30'
                        : 'border-border/50 hover:border-orange-500/30 hover:bg-card cursor-pointer'
                    )}
                  >
                    <span className="font-mono text-xs">{day.short}</span>
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[10px] font-mono rounded-full flex items-center justify-center">
                        {orderIndex}
                      </span>
                    )}
                    {isOverlap && isSelected && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-mono text-muted-foreground pt-3">
              Bike days can overlap with lifting/CrossFit — missions will stack.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Session Length */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">PREFERRED SESSION LENGTH</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <RadioGroup value={sessionLength} onValueChange={onSessionLengthChange} className="space-y-3">
            {SESSION_LENGTHS.map((option) => (
              <div
                key={option.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  sessionLength === option.id
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={() => onSessionLengthChange(option.id)}
              >
                <RadioGroupItem value={option.id} id={`session-${option.id}`} />
                <Label htmlFor={`session-${option.id}`} className="font-mono text-sm cursor-pointer">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Equipment */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">AVAILABLE EQUIPMENT</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select all that apply.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {EQUIPMENT_OPTIONS.map((option) => {
            const isSelected = equipment.includes(option.id);
            return (
              <div
                key={option.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={(event) => { if (!(event.target as Element).closest('label, button')) toggleEquipment(option.id); }}
              >
                <Checkbox
                  onClick={(event) => event.stopPropagation()}
                  id={`equipment-${option.id}`}
                  checked={isSelected}
                  onCheckedChange={() => toggleEquipment(option.id)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor={`equipment-${option.id}`} className="font-mono text-sm cursor-pointer">
                  {option.label}
                </Label>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Limitations */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">LIMITATIONS OR INJURIES</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select all that apply.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {LIMITATION_OPTIONS.map((option) => {
            const isSelected = limitations.includes(option.id);
            return (
              <div
                key={option.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={(event) => { if (!(event.target as Element).closest('label, button')) toggleLimitation(option.id); }}
              >
                <Checkbox
                  onClick={(event) => event.stopPropagation()}
                  id={`limitation-${option.id}`}
                  checked={isSelected}
                  onCheckedChange={() => toggleLimitation(option.id)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor={`limitation-${option.id}`} className="font-mono text-sm cursor-pointer">
                  {option.label}
                </Label>
              </div>
            );
          })}
          {limitations.includes('other') && (
            <Textarea
              placeholder="Please describe your limitation..."
              value={limitationsOther}
              onChange={(e) => onLimitationsOtherChange(e.target.value)}
              className="font-mono text-sm mt-2"
              rows={2}
            />
          )}
          <p className="text-xs font-mono text-muted-foreground pt-2">
            Used to modify exercise selection and loading.
          </p>
        </CardContent>
      </Card>

      {/* Body Metrics */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">OPTIONAL BODY METRICS</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Used for bodyweight exercises and future performance modeling
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="font-mono text-xs text-muted-foreground">Height (inches)</Label>
              <Input
                type="number"
                placeholder="e.g., 70"
                value={heightIn}
                onChange={(e) => onHeightChange(e.target.value)}
                className="font-mono text-sm mt-1"
              />
            </div>
            <div>
              <Label className="font-mono text-xs text-muted-foreground">Weight (lb)</Label>
              <Input
                type="number"
                placeholder="e.g., 180"
                value={weightLb}
                onChange={(e) => onWeightChange(e.target.value)}
                className="font-mono text-sm mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
