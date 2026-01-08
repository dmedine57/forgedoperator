import { useState, useMemo } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { EXERCISE_LIBRARY, ExerciseLibraryItem } from '@/lib/exerciseLibraryData';
import { RUN_TEMPLATES } from '@/lib/runTemplates';
import { BIKE_TEMPLATES } from '@/lib/cyclingTemplates';
import { ScrollArea } from '@/components/ui/scroll-area';

// CrossFit Metcon names for PR tracking
const CROSSFIT_METCONS = [
  // Variant A - Base Camp
  { name: 'Base Engine', type: 'amrap', notes: 'Clean + Pull-ups + Wall Balls' },
  { name: 'Mixed Modal', type: 'amrap', notes: 'Row/Run + Box Jumps + Push Press + Pull-ups' },
  { name: 'Interval Conditioning', type: 'intervals', notes: 'Row/Bike/Run intervals' },
  { name: 'Endurance Chipper', type: 'for_time', notes: 'Run + KB Swings + Burpees + Thrusters + TTB' },
  // Variant B - Forge & Fire
  { name: 'Sprint Couplet', type: 'amrap', notes: 'Power Clean + TTB' },
  { name: 'Classic Triplet', type: 'amrap', notes: 'Thrusters + Pull-ups + Bike/Row' },
  { name: 'Repeat Intervals', type: 'intervals', notes: 'Repeatable cardio intervals' },
  { name: 'Benchmark Effort', type: 'for_time', notes: 'Deadlifts + Box Jump Overs + HSPU' },
  // Variant C - Operator Engine
  { name: 'Long Interval Engine', type: 'intervals', notes: 'Extended cardio intervals' },
  { name: 'Extended Mixed Modal', type: 'amrap', notes: 'Row/Run + Power Clean + Pull-ups + Push-ups' },
  { name: 'Aerobic Intervals', type: 'intervals', notes: 'Moderate effort aerobic work' },
  { name: 'Long Grind Chipper', type: 'for_time', notes: 'Run + Wall Balls + KB Swings + Step-ups + Burpees' },
  // Variant D - Peak Test
  { name: 'Sprint Benchmark', type: 'amrap', notes: 'Power Clean + Bar-Facing Burpees' },
  { name: 'Classic Benchmark', type: 'amrap', notes: 'Thrusters + Chest-to-Bar Pull-ups' },
  { name: 'Aerobic Test', type: 'for_time', notes: '2000m Row / 2 Mile Bike / 1 Mile Run' },
  { name: 'Final Mission Benchmark', type: 'for_time', notes: 'Run + Wall Balls + Pull-ups + KB Swings + Push-ups + Box Jumps' },
];

// Unified exercise item type for the picker
interface PickerExercise {
  key: string;
  name: string;
  category: 'lift' | 'crossfit' | 'run' | 'bike' | 'metcon';
  subtitle: string;
}

// Build the complete exercise list
function buildExerciseList(): PickerExercise[] {
  const exercises: PickerExercise[] = [];
  
  // Add strength/crossfit exercises from library
  EXERCISE_LIBRARY.forEach(ex => {
    if (ex.modality === 'lift' || ex.modality === 'crossfit') {
      exercises.push({
        key: ex.key,
        name: ex.name,
        category: ex.modality,
        subtitle: `${ex.movementPattern} • ${ex.primaryMuscles[0] || 'compound'}`,
      });
    }
  });
  
  // Add CrossFit metcons
  CROSSFIT_METCONS.forEach(metcon => {
    exercises.push({
      key: `metcon_${metcon.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: metcon.name,
      category: 'metcon',
      subtitle: `${metcon.type} • ${metcon.notes}`,
    });
  });
  
  // Add run session types
  Object.values(RUN_TEMPLATES).forEach(template => {
    exercises.push({
      key: template.type,
      name: template.title,
      category: 'run',
      subtitle: `run • ${template.duration}`,
    });
  });
  
  // Add bike session types
  Object.values(BIKE_TEMPLATES).forEach(template => {
    exercises.push({
      key: template.type,
      name: template.title,
      category: 'bike',
      subtitle: `bike • ${template.duration}`,
    });
  });
  
  return exercises;
}

const ALL_EXERCISES = buildExerciseList();

interface ExercisePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  modalityFilter?: 'lift' | 'crossfit' | 'run' | 'bike' | 'metcon' | 'strength' | 'cardio' | 'all';
}

export function ExercisePicker({ 
  value, 
  onChange, 
  placeholder = "Select exercise...",
  modalityFilter = 'all'
}: ExercisePickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Filter exercises based on modality and search
  const filteredExercises = useMemo(() => {
    let exercises = ALL_EXERCISES;
    
    // Filter by modality
    if (modalityFilter === 'strength') {
      exercises = exercises.filter(ex => ex.category === 'lift' || ex.category === 'crossfit');
    } else if (modalityFilter === 'cardio') {
      exercises = exercises.filter(ex => ex.category === 'run' || ex.category === 'bike');
    } else if (modalityFilter === 'metcon') {
      exercises = exercises.filter(ex => ex.category === 'metcon');
    } else if (modalityFilter !== 'all') {
      exercises = exercises.filter(ex => ex.category === modalityFilter);
    }
    
    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      exercises = exercises.filter(ex => 
        ex.name.toLowerCase().includes(searchLower) ||
        ex.subtitle.toLowerCase().includes(searchLower) ||
        ex.category.toLowerCase().includes(searchLower)
      );
    }
    
    return exercises;
  }, [modalityFilter, search]);

  // Group exercises by category for display
  const groupedExercises = useMemo(() => {
    const groups: Record<string, PickerExercise[]> = {};
    filteredExercises.forEach(ex => {
      const groupName = ex.category === 'lift' ? 'Strength' : 
                        ex.category === 'crossfit' ? 'CrossFit' :
                        ex.category === 'metcon' ? 'CrossFit Metcons' :
                        ex.category === 'run' ? 'Running' : 'Cycling';
      if (!groups[groupName]) groups[groupName] = [];
      groups[groupName].push(ex);
    });
    return groups;
  }, [filteredExercises]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-mono text-sm h-10"
        >
          <span className="truncate">{value || placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder="Search exercises..." 
            value={search}
            onValueChange={setSearch}
            className="font-mono"
          />
          <CommandList>
            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground font-mono">
              No exercise found.
            </CommandEmpty>
            <ScrollArea className="h-[300px]">
              {Object.entries(groupedExercises).map(([groupName, exercises]) => (
                <CommandGroup key={groupName} heading={groupName}>
                  {exercises.map((exercise) => (
                    <CommandItem
                      key={exercise.key}
                      value={exercise.name}
                      onSelect={() => {
                        onChange(exercise.name);
                        setOpen(false);
                        setSearch('');
                      }}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4 flex-shrink-0",
                          value === exercise.name ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-mono text-sm truncate">{exercise.name}</span>
                        <span className="text-xs text-muted-foreground capitalize truncate">
                          {exercise.subtitle}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
