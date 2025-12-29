import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dumbbell, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROGRAM_TEMPLATES, TemplateKey } from '@/lib/programTemplates';

interface ProgramPickerProps {
  selectedProgram: TemplateKey;
  onProgramChange: (program: TemplateKey) => void;
  disabled?: boolean;
}

export default function ProgramPicker({ selectedProgram, onProgramChange, disabled }: ProgramPickerProps) {
  const programs = Object.values(PROGRAM_TEMPLATES);

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-primary" />
          <CardTitle className="font-mono text-sm">SELECT PROGRAM</CardTitle>
        </div>
        <CardDescription className="text-xs font-mono">
          Choose your training template
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {programs.map((program) => {
          const isSelected = selectedProgram === program.key;
          
          return (
            <button
              key={program.key}
              onClick={() => !disabled && onProgramChange(program.key)}
              disabled={disabled}
              className={cn(
                "w-full text-left p-3 rounded-lg border transition-all",
                isSelected
                  ? "bg-primary/10 border-primary"
                  : "bg-muted/30 border-border/50 hover:bg-muted/50",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold">
                      {program.shortTitle}
                    </span>
                    {isSelected && (
                      <span className="bg-primary text-primary-foreground rounded-full p-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">
                    {program.description}
                  </p>
                </div>
              </div>
              
              {/* Workout preview */}
              <div className="mt-2 flex flex-wrap gap-1">
                {program.workoutTitles.map((title, i) => (
                  <span
                    key={i}
                    className={cn(
                      "text-[10px] font-mono px-1.5 py-0.5 rounded",
                      isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {title}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}
