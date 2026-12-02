import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { User, Dumbbell, Timer, Bike, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Beginner', description: 'less than 6 months of structured training' },
  { id: 'intermediate', label: 'Intermediate', description: '6–24 months of consistent training' },
  { id: 'advanced', label: 'Advanced', description: '2+ years of structured training' },
];

const ACTIVITIES = [
  { id: 'lifting', label: 'Traditional weight lifting', icon: Dumbbell },
  { id: 'running', label: 'Running', icon: Timer },
  { id: 'cycling', label: 'Cycling', icon: Bike },
  { id: 'crossfit', label: 'CrossFit', icon: Zap },
];

const LIFTING_TEMPLATES = [
  { id: 'recommend', label: 'Recommend for me' },
  { id: 'fb_3', label: '3-Day Full Body' },
  { id: 'ul_4', label: '4-Day Upper / Lower' },
  { id: 'af_4', label: '5-Day Beachin' },
  { id: 'mg_5', label: '5-Day Muscle Group Split' },
  { id: 'f5_5', label: '5-Day Forged 5' },
];

interface RunBaselines {
  threeMileTime?: string;
  fiveKTime?: string;
  tenKTime?: string;
  weeklyMiles?: string;
}

interface BikeBaselines {
  weeklyHours?: string;
}

interface OnboardingStep2Props {
  experienceLevel: string;
  currentActivities: string[];
  liftingTemplatePref: string;
  runBaselines: RunBaselines;
  bikeBaselines: BikeBaselines;
  onExperienceLevelChange: (level: string) => void;
  onActivitiesChange: (activities: string[]) => void;
  onLiftingTemplateChange: (template: string) => void;
  onRunBaselinesChange: (baselines: RunBaselines) => void;
  onBikeBaselinesChange: (baselines: BikeBaselines) => void;
}

export default function OnboardingStep2({
  experienceLevel,
  currentActivities,
  liftingTemplatePref,
  runBaselines,
  bikeBaselines,
  onExperienceLevelChange,
  onActivitiesChange,
  onLiftingTemplateChange,
  onRunBaselinesChange,
  onBikeBaselinesChange,
}: OnboardingStep2Props) {
  const [baselinesOpen, setBaselinesOpen] = useState(false);

  const toggleActivity = (id: string) => {
    if (currentActivities.includes(id)) {
      onActivitiesChange(currentActivities.filter((a) => a !== id));
    } else {
      onActivitiesChange([...currentActivities, id]);
    }
  };

  const showRunBaselines = currentActivities.includes('running');
  const showBikeBaselines = currentActivities.includes('cycling');

  return (
    <div className="space-y-6">
      {/* Experience Level */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">TRAINING EXPERIENCE LEVEL</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <RadioGroup value={experienceLevel} onValueChange={onExperienceLevelChange} className="space-y-3">
            {EXPERIENCE_LEVELS.map((level) => (
              <div
                key={level.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  experienceLevel === level.id
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={() => onExperienceLevelChange(level.id)}
              >
                <RadioGroupItem value={level.id} id={`exp-${level.id}`} />
                <div className="flex flex-col">
                  <Label htmlFor={`exp-${level.id}`} className="font-mono text-sm cursor-pointer">
                    {level.label}
                  </Label>
                  <span className="text-xs text-muted-foreground font-mono">
                    {level.description}
                  </span>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Current Activities */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">CURRENT TRAINING ACTIVITIES</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select all that apply.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {ACTIVITIES.map((activity) => {
            const Icon = activity.icon;
            const isSelected = currentActivities.includes(activity.id);
            
            return (
              <div
                key={activity.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={(event) => { if (!(event.target as Element).closest('label, button')) toggleActivity(activity.id); }}
              >
                <Checkbox
                  onClick={(event) => event.stopPropagation()}
                  id={activity.id}
                  checked={isSelected}
                  onCheckedChange={() => toggleActivity(activity.id)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Icon className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                <Label htmlFor={activity.id} className="font-mono text-sm cursor-pointer">
                  {activity.label}
                </Label>
              </div>
            );
          })}
          <p className="text-xs font-mono text-muted-foreground pt-2">
            This helps tailor program recommendations and progression rates.
          </p>
        </CardContent>
      </Card>

      {/* Optional Baselines */}
      {(showRunBaselines || showBikeBaselines) && (
        <Collapsible open={baselinesOpen} onOpenChange={setBaselinesOpen}>
          <Card className="bg-card/80 backdrop-blur-sm border-border/50">
            <CollapsibleTrigger className="w-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-primary" />
                    <CardTitle className="font-mono text-sm">OPTIONAL PERFORMANCE BASELINES</CardTitle>
                  </div>
                  {baselinesOpen ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <CardDescription className="font-mono text-xs text-left">
                  Optional — you can skip this and add later
                </CardDescription>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="space-y-4">
                {showRunBaselines && (
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Running</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="font-mono text-xs text-muted-foreground">3-Mile Time</Label>
                        <Input
                          placeholder="e.g., 24:00"
                          value={runBaselines.threeMileTime || ''}
                          onChange={(e) => onRunBaselinesChange({ ...runBaselines, threeMileTime: e.target.value })}
                          className="font-mono text-sm mt-1"
                        />
                      </div>
                      <div>
                        <Label className="font-mono text-xs text-muted-foreground">5K Time</Label>
                        <Input
                          placeholder="e.g., 25:00"
                          value={runBaselines.fiveKTime || ''}
                          onChange={(e) => onRunBaselinesChange({ ...runBaselines, fiveKTime: e.target.value })}
                          className="font-mono text-sm mt-1"
                        />
                      </div>
                      <div>
                        <Label className="font-mono text-xs text-muted-foreground">10K Time</Label>
                        <Input
                          placeholder="e.g., 55:00"
                          value={runBaselines.tenKTime || ''}
                          onChange={(e) => onRunBaselinesChange({ ...runBaselines, tenKTime: e.target.value })}
                          className="font-mono text-sm mt-1"
                        />
                      </div>
                      <div>
                        <Label className="font-mono text-xs text-muted-foreground">Weekly Miles</Label>
                        <Input
                          placeholder="e.g., 15"
                          value={runBaselines.weeklyMiles || ''}
                          onChange={(e) => onRunBaselinesChange({ ...runBaselines, weeklyMiles: e.target.value })}
                          className="font-mono text-sm mt-1"
                        />
                      </div>
                    </div>
                  </div>
                )}
                {showBikeBaselines && (
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Cycling</h4>
                    <div>
                      <Label className="font-mono text-xs text-muted-foreground">Weekly Ride Hours</Label>
                      <Input
                        placeholder="e.g., 5"
                        value={bikeBaselines.weeklyHours || ''}
                        onChange={(e) => onBikeBaselinesChange({ ...bikeBaselines, weeklyHours: e.target.value })}
                        className="font-mono text-sm mt-1"
                      />
                    </div>
                  </div>
                )}
                <p className="text-xs font-mono text-muted-foreground">
                  Used to fine-tune endurance progression. Skipping will start you at base levels.
                </p>
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Lifting Template Preference */}
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">PREFERRED LIFTING STRUCTURE</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Select one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={liftingTemplatePref} onValueChange={onLiftingTemplateChange} className="space-y-3">
            {LIFTING_TEMPLATES.map((template) => (
              <div
                key={template.id}
                className={`flex items-center space-x-3 p-3 rounded border transition-all cursor-pointer ${
                  liftingTemplatePref === template.id
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 hover:border-primary/30 hover:bg-card'
                }`}
                onClick={() => onLiftingTemplateChange(template.id)}
              >
                <RadioGroupItem value={template.id} id={`template-${template.id}`} />
                <Label htmlFor={`template-${template.id}`} className="font-mono text-sm cursor-pointer">
                  {template.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
    </div>
  );
}
