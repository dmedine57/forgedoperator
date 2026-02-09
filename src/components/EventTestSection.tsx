import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Flag, Timer, Bike, Waves, Footprints, ChevronRight, Trophy, Trash2 } from 'lucide-react';
import { EVENT_DEFINITIONS, EventDefinition, getEventsByCategory, formatEventTime } from '@/lib/eventDefinitions';
import { useEventResults, EventResult } from '@/hooks/useEventResults';
import { EventResultDialog } from '@/components/EventResultDialog';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CATEGORY_CONFIG = [
  { key: 'running' as const, label: 'RUNNING', icon: Footprints },
  { key: 'cycling' as const, label: 'CYCLING', icon: Bike },
  { key: 'swimming' as const, label: 'SWIMMING', icon: Waves },
  { key: 'triathlon' as const, label: 'TRIATHLON', icon: Flag },
];

export function EventTestSection() {
  const { results, addResult, deleteResult, getBestResult, getResultsForEvent } = useEventResults();
  const [selectedEvent, setSelectedEvent] = useState<EventDefinition | null>(null);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleToggleExpand = (eventKey: string) => {
    setExpandedEvent(prev => prev === eventKey ? null : eventKey);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    const success = await deleteResult(deleteConfirm);
    if (success) toast.success('Result deleted');
    else toast.error('Failed to delete');
    setDeleteConfirm(null);
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-mono text-lg">
          <Flag className="w-5 h-5 text-primary" />
          EVENT TESTING
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Select an event and log your race results
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {CATEGORY_CONFIG.map(({ key, label, icon: Icon }) => {
          const events = getEventsByCategory(key);
          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs text-muted-foreground tracking-wider">{label}</span>
              </div>
              <div className="space-y-1">
                {events.map((event) => {
                  const best = getBestResult(event.key);
                  const allResults = getResultsForEvent(event.key);
                  const isExpanded = expandedEvent === event.key;

                  return (
                    <div key={event.key}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleExpand(event.key)}
                          className="flex-1 flex items-center justify-between px-3 py-2.5 rounded-lg bg-background/50 hover:bg-background/80 border border-border/30 hover:border-primary/30 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm">{event.name}</span>
                            {event.isMultiLeg && (
                              <Badge variant="outline" className="text-[10px] font-mono">
                                {event.legs.length} legs
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {best && (
                              <span className="font-mono text-xs text-primary font-bold">
                                {formatEventTime(best.total_time_seconds)}
                              </span>
                            )}
                            <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          </div>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="ml-2 mt-1 mb-2 space-y-2 border-l-2 border-primary/20 pl-3">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full font-mono text-xs border-dashed"
                            onClick={() => setSelectedEvent(event)}
                          >
                            <Timer className="w-3 h-3 mr-1" />
                            LOG NEW RESULT
                          </Button>

                          {allResults.length === 0 ? (
                            <p className="text-xs text-muted-foreground font-mono py-2">
                              No results yet
                            </p>
                          ) : (
                            allResults.map((r) => (
                              <div
                                key={r.id}
                                className="flex items-center justify-between px-3 py-2 rounded bg-card/50 border border-border/20"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    {r.id === best?.id && (
                                      <Trophy className="w-3 h-3 text-yellow-500" />
                                    )}
                                    <span className="font-mono text-sm font-bold text-primary">
                                      {formatEventTime(r.total_time_seconds)}
                                    </span>
                                  </div>
                                  {event.isMultiLeg && r.swim_time_seconds && r.bike_time_seconds && r.run_time_seconds && (
                                    <p className="font-mono text-[10px] text-muted-foreground mt-0.5">
                                      S: {formatEventTime(r.swim_time_seconds)} / B: {formatEventTime(r.bike_time_seconds)} / R: {formatEventTime(r.run_time_seconds)}
                                    </p>
                                  )}
                                  <p className="font-mono text-[10px] text-muted-foreground">
                                    {format(new Date(r.completed_at), 'MMM d, yyyy')}
                                    {r.notes ? ` — ${r.notes}` : ''}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                  onClick={() => setDeleteConfirm(r.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </CardContent>

      {/* Log result dialog */}
      {selectedEvent && (
        <EventResultDialog
          open={!!selectedEvent}
          onOpenChange={(open) => !open && setSelectedEvent(null)}
          event={selectedEvent}
          onSubmit={addResult}
        />
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono">DELETE RESULT?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono">CANCEL</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="font-mono bg-destructive text-destructive-foreground hover:bg-destructive/90">
              DELETE
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
