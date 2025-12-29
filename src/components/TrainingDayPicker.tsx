import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const DAYS = [
  { index: 0, short: 'Sun', full: 'Sunday' },
  { index: 1, short: 'Mon', full: 'Monday' },
  { index: 2, short: 'Tue', full: 'Tuesday' },
  { index: 3, short: 'Wed', full: 'Wednesday' },
  { index: 4, short: 'Thu', full: 'Thursday' },
  { index: 5, short: 'Fri', full: 'Friday' },
  { index: 6, short: 'Sat', full: 'Saturday' },
];

// Workout mapping for 4-day Upper/Lower split
const WORKOUT_LABELS = ['Lower A', 'Upper A', 'Lower B', 'Upper B'];

interface TrainingDayPickerProps {
  selectedDays: number[];
  onDaysChange: (days: number[]) => void;
  disabled?: boolean;
}

export default function TrainingDayPicker({ selectedDays, onDaysChange, disabled }: TrainingDayPickerProps) {
  const [localDays, setLocalDays] = useState<number[]>(selectedDays);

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
      // Add day (if we have less than 4)
      if (localDays.length >= 4) {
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
    if (localDays.length === 4) {
      onDaysChange(localDays);
    }
  };

  const hasChanges = JSON.stringify(localDays.sort()) !== JSON.stringify([...selectedDays].sort());
  const isValid = localDays.length === 4;

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <CardTitle className="font-mono text-sm">TRAINING DAYS</CardTitle>
        </div>
        <CardDescription className="text-xs font-mono">
          Select exactly 4 days for your Upper/Lower split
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
            <p className="text-xs font-mono text-muted-foreground">WORKOUT MAPPING:</p>
            <div className="grid grid-cols-2 gap-2">
              {localDays.map((dayIndex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-muted/30 rounded px-2 py-1 text-xs font-mono"
                >
                  <span className="text-muted-foreground">{DAYS[dayIndex].short}</span>
                  <span className="text-primary">{WORKOUT_LABELS[i] || '—'}</span>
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
            {localDays.length}/4 DAYS SELECTED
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
