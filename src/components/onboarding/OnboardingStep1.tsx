import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Target, Dumbbell, Flame, Heart, Timer, Bike, Activity } from 'lucide-react';

const OBJECTIVES = [
  { id: 'strength_muscle', label: 'Build Strength / Muscle', icon: Dumbbell },
  { id: 'athletic_strength', label: 'Athletic Strength / Performance', icon: Activity },
  { id: 'fat_loss', label: 'Fat Loss / Body Recomposition', icon: Flame },
  { id: 'conditioning', label: 'Improve Conditioning', icon: Heart },
  { id: 'longevity', label: 'Longevity / Joint Health', icon: Heart },
  { id: 'run_performance', label: 'Improve Run Performance', icon: Timer },
  { id: 'bike_endurance', label: 'Improve Cycling Endurance', icon: Bike },
  { id: 'general_fitness', label: 'General Fitness / Readiness', icon: Activity },
  { id: 'rebuild_confidence', label: 'Rebuild Movement Confidence', icon: Heart },
];

const FOCUS_MODES = [
  { id: 'strength', label: 'Strength', description: 'lifting-focused programming' },
  { id: 'hybrid', label: 'Hybrid', description: 'strength plus endurance' },
  { id: 'endurance', label: 'Endurance', description: 'running or cycling focused' },
  { id: 'crossfit', label: 'CrossFit', description: 'high-intensity mixed modal training' },
  { id: 'general', label: 'General', description: 'balanced, no specialization' },
  { id: 'rebuild', label: 'Foundational Rebuild', description: 'restore movement, mobility, and low-load strength' },
];

interface OnboardingStep1Props {
  objectives: string[];
  focusMode: string;
  onObjectivesChange: (objectives: string[]) => void;
  onFocusModeChange: (mode: string) => void;
}

export default function OnboardingStep1({
  objectives,
  focusMode,
  onObjectivesChange,
  onFocusModeChange,
}: OnboardingStep1Props) {
  const toggleObjective = (id: string) => {
    if (objectives.includes(id)) {
      onObjectivesChange(objectives.filter((o) => o !== id));
    } else if (objectives.length < 2) {
      onObjectivesChange([...objectives, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Question 1: Objectives */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">WHAT ARE YOUR CURRENT OBJECTIVES?</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select up to two.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {OBJECTIVES.map((obj) => {
            const Icon = obj.icon;
            const isSelected = objectives.includes(obj.id);
            const isDisabled = !isSelected && objectives.length >= 2;
            
            return (
              <div
                key={obj.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary/10 border-primary/50'
                    : isDisabled
                    ? 'opacity-40 cursor-not-allowed border-border/30'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={(event) => { if (!(event.target as Element).closest('label, button') && !isDisabled) toggleObjective(obj.id); }}
              >
                <Checkbox
                  onClick={(event) => event.stopPropagation()}
                  id={obj.id}
                  checked={isSelected}
                  disabled={isDisabled}
                  onCheckedChange={() => toggleObjective(obj.id)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Icon className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                <Label
                  htmlFor={obj.id}
                  className={`font-mono text-sm cursor-pointer ${isDisabled ? 'cursor-not-allowed' : ''}`}
                >
                  {obj.label}
                </Label>
              </div>
            );
          })}
          <p className="text-xs font-mono text-muted-foreground pt-2">
            Objectives help determine your starting program and weekly structure.
          </p>
        </CardContent>
      </Card>

      {/* Question 2: Focus Mode */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">WHAT IS YOUR PRIMARY FOCUS RIGHT NOW?</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={focusMode} onValueChange={onFocusModeChange} className="space-y-3">
            {FOCUS_MODES.map((mode) => (
              <div
                key={mode.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  focusMode === mode.id
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={() => onFocusModeChange(mode.id)}
              >
                <RadioGroupItem value={mode.id} id={`focus-${mode.id}`} />
                <div className="flex flex-col">
                  <Label htmlFor={`focus-${mode.id}`} className="font-mono text-sm cursor-pointer">
                    {mode.label}
                  </Label>
                  <span className="text-xs text-muted-foreground font-mono">
                    {mode.description}
                  </span>
                </div>
              </div>
            ))}
          </RadioGroup>
          <p className="text-xs font-mono text-muted-foreground pt-4">
            This determines which programs are activated first.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
