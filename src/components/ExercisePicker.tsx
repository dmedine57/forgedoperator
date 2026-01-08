import { useState, useMemo } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';

interface ExercisePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  modalityFilter?: 'lift' | 'crossfit' | 'all';
}

export function ExercisePicker({ 
  value, 
  onChange, 
  placeholder = "Select exercise...",
  modalityFilter = 'lift'
}: ExercisePickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Filter exercises based on modality and search
  const filteredExercises = useMemo(() => {
    let exercises = EXERCISE_LIBRARY;
    
    // Filter by modality
    if (modalityFilter !== 'all') {
      exercises = exercises.filter(ex => ex.modality === modalityFilter);
    } else {
      // For 'all', just show lift and crossfit (not run/bike)
      exercises = exercises.filter(ex => ex.modality === 'lift' || ex.modality === 'crossfit');
    }
    
    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      exercises = exercises.filter(ex => 
        ex.name.toLowerCase().includes(searchLower) ||
        ex.movementPattern.toLowerCase().includes(searchLower) ||
        ex.primaryMuscles.some(m => m.toLowerCase().includes(searchLower))
      );
    }
    
    return exercises;
  }, [modalityFilter, search]);

  // Find selected exercise
  const selectedExercise = EXERCISE_LIBRARY.find(ex => ex.name === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-mono text-sm h-10"
        >
          {value || placeholder}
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
            <CommandGroup>
              <ScrollArea className="h-[250px]">
                {filteredExercises.map((exercise) => (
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
                        "mr-2 h-4 w-4",
                        value === exercise.name ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-mono text-sm">{exercise.name}</span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {exercise.movementPattern} • {exercise.primaryMuscles[0]}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </ScrollArea>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
