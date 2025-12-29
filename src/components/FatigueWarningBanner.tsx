import { useState } from 'react';
import { FatigueWarning } from '@/hooks/useFatigueWarnings';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AlertTriangle, ChevronDown, ChevronUp, Zap, Activity, Brain } from 'lucide-react';

interface FatigueWarningBannerProps {
  warning: FatigueWarning;
  compact?: boolean;
}

const WARNING_STYLES = {
  high_load_day: {
    bg: 'bg-yellow-950/40',
    border: 'border-yellow-600/50',
    text: 'text-yellow-500',
    subtext: 'text-yellow-400/80',
    icon: Zap,
  },
  fatigue_risk: {
    bg: 'bg-orange-950/40',
    border: 'border-orange-600/50',
    text: 'text-orange-500',
    subtext: 'text-orange-400/80',
    icon: Activity,
  },
  accumulated_fatigue: {
    bg: 'bg-red-950/40',
    border: 'border-red-600/50',
    text: 'text-red-500',
    subtext: 'text-red-400/80',
    icon: Brain,
  },
};

export default function FatigueWarningBanner({ warning, compact = false }: FatigueWarningBannerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const styles = WARNING_STYLES[warning.type];
  const Icon = styles.icon;

  // Group contributors by day for the explanation
  const contributorsByDay = warning.contributors.reduce((acc, c) => {
    const day = c.dayName || 'Today';
    if (!acc[day]) acc[day] = [];
    acc[day].push(c);
    return acc;
  }, {} as Record<string, typeof warning.contributors>);

  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-2 py-1 rounded ${styles.bg} ${styles.border} border`}>
        <AlertTriangle className={`w-3 h-3 ${styles.text}`} />
        <span className={`text-[10px] font-mono ${styles.text}`}>{warning.title}</span>
      </div>
    );
  }

  return (
    <Card className={`${styles.bg} ${styles.border}`}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon className={`w-5 h-5 ${styles.text}`} />
              <div>
                <CardTitle className={`font-mono text-sm ${styles.text}`}>
                  {warning.title}
                </CardTitle>
                <CardDescription className={`text-xs font-mono ${styles.subtext}`}>
                  {warning.message}
                </CardDescription>
              </div>
            </div>
            <CollapsibleTrigger className={`${styles.text} hover:opacity-80`}>
              <div className="flex items-center gap-1 text-xs font-mono">
                Why?
                {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </CollapsibleTrigger>
          </div>
        </CardHeader>
        
        <CollapsibleContent>
          <CardContent className="pt-0 pb-3 px-4">
            <div className={`bg-background/30 rounded p-3 space-y-2`}>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className={styles.subtext}>
                  {warning.days === 1 ? 'Today' : `Last ${warning.days} days`} strain score:
                </span>
                <span className={`font-bold ${styles.text}`}>
                  {warning.actual} / {warning.threshold} threshold
                </span>
              </div>
              
              <div className="border-t border-border/30 pt-2 space-y-1">
                <p className="text-[10px] font-mono text-muted-foreground uppercase">
                  Contributing Missions:
                </p>
                {Object.entries(contributorsByDay).map(([day, contributors]) => (
                  <div key={day} className="text-xs font-mono">
                    <span className="text-muted-foreground">{day}:</span>
                    {contributors.map((c, i) => (
                      <span key={i} className={`ml-2 ${styles.subtext}`}>
                        {c.label} (+{c.strain})
                        {i < contributors.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              
              <p className="text-[10px] text-muted-foreground italic pt-1">
                This is informational only — proceed with the mission as planned, but consider intensity adjustments.
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
