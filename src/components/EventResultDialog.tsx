import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { EventDefinition, parseTimeToSeconds, formatEventTime } from '@/lib/eventDefinitions';
import { toast } from 'sonner';

interface EventResultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: EventDefinition;
  onSubmit: (params: {
    event_key: string;
    total_time_seconds: number;
    swim_time_seconds?: number | null;
    bike_time_seconds?: number | null;
    run_time_seconds?: number | null;
    notes?: string;
    completed_at: string;
  }) => Promise<boolean>;
}

export function EventResultDialog({ open, onOpenChange, event, onSubmit }: EventResultDialogProps) {
  const [totalTime, setTotalTime] = useState('');
  const [swimTime, setSwimTime] = useState('');
  const [bikeTime, setBikeTime] = useState('');
  const [runTime, setRunTime] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    let totalSeconds: number | null;

    if (event.isMultiLeg) {
      // For triathlons, parse each leg
      const swimSec = parseTimeToSeconds(swimTime);
      const bikeSec = parseTimeToSeconds(bikeTime);
      const runSec = parseTimeToSeconds(runTime);

      if (swimSec === null || bikeSec === null || runSec === null) {
        toast.error('Please enter valid times for all legs (mm:ss or hh:mm:ss)');
        return;
      }

      // If total time provided, use it; otherwise sum the legs
      totalSeconds = totalTime ? parseTimeToSeconds(totalTime) : (swimSec + bikeSec + runSec);
      if (totalSeconds === null) {
        toast.error('Invalid total time format');
        return;
      }

      setSaving(true);
      const success = await onSubmit({
        event_key: event.key,
        total_time_seconds: totalSeconds,
        swim_time_seconds: swimSec,
        bike_time_seconds: bikeSec,
        run_time_seconds: runSec,
        notes: notes || undefined,
        completed_at: date,
      });
      setSaving(false);

      if (success) {
        toast.success('Event result saved!');
        resetForm();
        onOpenChange(false);
      } else {
        toast.error('Failed to save result');
      }
    } else {
      // Single-leg event
      totalSeconds = parseTimeToSeconds(totalTime);
      if (totalSeconds === null) {
        toast.error('Please enter a valid time (mm:ss or hh:mm:ss)');
        return;
      }

      setSaving(true);
      const success = await onSubmit({
        event_key: event.key,
        total_time_seconds: totalSeconds,
        notes: notes || undefined,
        completed_at: date,
      });
      setSaving(false);

      if (success) {
        toast.success('Event result saved!');
        resetForm();
        onOpenChange(false);
      } else {
        toast.error('Failed to save result');
      }
    }
  };

  const resetForm = () => {
    setTotalTime('');
    setSwimTime('');
    setBikeTime('');
    setRunTime('');
    setNotes('');
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="font-mono">{event.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {/* Date */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">DATE</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="font-mono"
            />
          </div>

          {event.isMultiLeg ? (
            <>
              {/* Leg times */}
              {event.legs.map((leg) => (
                <div key={leg.modality} className="space-y-2">
                  <Label className="font-mono text-xs">
                    {leg.label.toUpperCase()} ({leg.distance})
                  </Label>
                  <Input
                    placeholder="mm:ss or hh:mm:ss"
                    value={leg.modality === 'swim' ? swimTime : leg.modality === 'bike' ? bikeTime : runTime}
                    onChange={(e) => {
                      if (leg.modality === 'swim') setSwimTime(e.target.value);
                      else if (leg.modality === 'bike') setBikeTime(e.target.value);
                      else setRunTime(e.target.value);
                    }}
                    className="font-mono"
                  />
                </div>
              ))}
              {/* Optional total override */}
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground">
                  TOTAL TIME (optional — auto-summed if blank)
                </Label>
                <Input
                  placeholder="hh:mm:ss"
                  value={totalTime}
                  onChange={(e) => setTotalTime(e.target.value)}
                  className="font-mono"
                />
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label className="font-mono text-xs">
                FINISH TIME ({event.legs[0]?.distance})
              </Label>
              <Input
                placeholder="mm:ss or hh:mm:ss"
                value={totalTime}
                onChange={(e) => setTotalTime(e.target.value)}
                className="font-mono"
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label className="font-mono text-xs">NOTES (optional)</Label>
            <Textarea
              placeholder="Conditions, how you felt..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="font-mono text-sm"
              rows={2}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full font-mono"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {saving ? 'SAVING...' : 'LOG RESULT'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
