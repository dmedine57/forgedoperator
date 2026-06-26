import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TemplateKey, getWorkoutLabels, getRequiredDays } from '@/lib/programTemplates';

const DAYS = [
  { index: 0, short: 'Sun', full: 'Sunday' },
  { index: 1, short: 'Mon', full: 'Monday' },
  { index: 2, short: 'Tue', full: 'Tuesday' },
  { index: 3, short: 'Wed', full: 'Wednesday' },
  { index: 4, short: 'Thu', full: 'Thursday' },
  { index: 5, short: 'Fri', full: 'Friday' },
  { index: 6, short: 'Sat', full: 'Saturday' },
];

interface TrainingDayPickerProps {
  selectedDays: number[];
  onDaysChange: (days: number[]) => void;
  templateKey: TemplateKey;
  disabled?: boolean;
  workoutLabelsOverride?: string[];
}

export default function TrainingDayPicker({ 
  selectedDays, 
  onDaysChange, 
  templateKey,
  disabled,
  workoutLabelsOverride,
}: TrainingDayPickerProps) {
  const [localDays, setLocalDays] = useState<number[]>(selectedDays);
  
  const requiredDays = getRequiredDays(templateKey);
  const workoutLabels = workoutLabelsOverride && workoutLabelsOverride.length
    ? workoutLabelsOverride
    : getWorkoutLabels(templateKey);

  useEffect(() => {
    setLocalDays(selectedDays);
  }, [selectedDays]);

  const toggleDay = (dayIndex: number) => {
    if (disabled) return;

    let newDays: number[];
    if (localDays.includes(dayIndex)) {
      // Remove day
      newDays = localDays.filter(d => d !== dayIndex);
    } else {
      // Add day (if we have less than required)
      if (localDays.length >= requiredDays) {
        // Replace the first selected day with new one
        newDays = [...localDays.slice(1), dayIndex];
      } else {
        newDays = [...localDays, dayIndex];
      }
    }
    
    // Sort days chronologically
    newDays.sort((a, b) => a - b);
    setLocalDays(newDays);
  };

  const handleSave = () => {
    if (localDays.length === requiredDays) {
      onDaysChange(localDays);
    }
  };

  const hasChanges = JSON.stringify(localDays.sort()) !== JSON.stringify([...selectedDays].sort());
  const isValid = localDays.length === requiredDays;

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <CardTitle className="font-mono text-sm">TRAINING DAYS</CardTitle>
        </div>
        <CardDescription className="text-xs font-mono">
          Select exactly {requiredDays} days for your program
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Day selector grid */}
        <div className="grid grid-cols-7 gap-1">
          {DAYS.map((day) => {
            const isSelected = localDays.includes(day.index);
            const selectionIndex = localDays.indexOf(day.index);
            
            return (
              <button
                key={day.index}
                onClick={() => toggleDay(day.index)}
                disabled={disabled}
                className={cn(
                  "relative flex flex-col items-center justify-center p-2 rounded transition-all font-mono text-xs",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <span className="font-bold">{day.short}</span>
                {isSelected && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-accent-foreground rounded-full text-[10px] flex items-center justify-center">
                    {selectionIndex + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Workout mapping preview */}
        {localDays.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-mono text-muted-foreground">MISSION MAPPING:</p>
            <div className={cn(
              "grid gap-2",
              requiredDays === 3 ? "grid-cols-3" : "grid-cols-2"
            )}>
              {localDays.map((dayIndex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-muted/30 rounded px-2 py-1 text-xs font-mono"
                >
                  <span className="text-muted-foreground">{DAYS[dayIndex].short}</span>
                  <span className="text-primary">{workoutLabels[i] || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status and save */}
        <div className="flex items-center justify-between">
          <span className={cn(
            "text-xs font-mono",
            isValid ? "text-green-500" : "text-amber-500"
          )}>
            {localDays.length}/{requiredDays} DAYS SELECTED
          </span>
          {hasChanges && isValid && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={disabled}
              className="font-mono text-xs"
            >
              <Check className="w-3 h-3 mr-1" />
              SAVE
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
