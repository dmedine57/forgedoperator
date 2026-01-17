/**
 * HyroxPerformanceLogger Component
 * Detailed performance tracking for HYROX sessions including station times and running splits.
 */

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  Timer, 
  Footprints, 
  ChevronDown, 
  ChevronUp,
  Plus,
  Trash2,
  Clock,
  TrendingUp
} from 'lucide-react';
import { HyroxSession } from '@/lib/hyroxTemplates';

// HYROX station types for tracking
const HYROX_STATIONS = [
  { key: 'ski_erg', name: 'Ski Erg', icon: '⛷️' },
  { key: 'sled_push', name: 'Sled Push', icon: '🛷' },
  { key: 'sled_pull', name: 'Sled Pull', icon: '🪢' },
  { key: 'burpee_broad_jump', name: 'Burpee Broad Jump', icon: '🦘' },
  { key: 'rowing', name: 'Rowing', icon: '🚣' },
  { key: 'farmers_carry', name: 'Farmers Carry', icon: '💪' },
  { key: 'sandbag_lunges', name: 'Sandbag Lunges', icon: '🏋️' },
  { key: 'wall_balls', name: 'Wall Balls', icon: '🏐' },
];

export interface StationTime {
  station: string;
  timeSeconds: number;
}

export interface RunningSplit {
  splitNumber: number;
  timeSeconds: number;
  distanceM?: number;
}

export interface HyroxPerformanceData {
  stationTimes: Record<string, number>;
  runningSplits: number[];
  totalTimeSeconds?: number;
  avgRunPace?: string;
  avgStationTime?: number;
}

interface HyroxPerformanceLoggerProps {
  session: HyroxSession;
  onDataChange: (data: HyroxPerformanceData) => void;
  initialData?: HyroxPerformanceData;
}

// Helper to parse mm:ss or m:ss format to seconds
const parseTimeToSeconds = (timeStr: string): number | null => {
  if (!timeStr) return null;
  const parts = timeStr.split(':').map(p => parseInt(p, 10));
  if (parts.some(isNaN)) return null;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return null;
};

// Helper to format seconds to mm:ss
const formatSecondsToTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default function HyroxPerformanceLogger({ 
  session, 
  onDataChange,
  initialData 
}: HyroxPerformanceLoggerProps) {
  const [isStationsOpen, setIsStationsOpen] = useState(false);
  const [isRunsOpen, setIsRunsOpen] = useState(false);
  
  // Station times as string inputs (user-friendly mm:ss format)
  const [stationInputs, setStationInputs] = useState<Record<string, string>>(() => {
    if (initialData?.stationTimes) {
      const inputs: Record<string, string> = {};
      Object.entries(initialData.stationTimes).forEach(([key, secs]) => {
        inputs[key] = formatSecondsToTime(secs);
      });
      return inputs;
    }
    return {};
  });
  
  // Running splits as string inputs
  const [runSplitInputs, setRunSplitInputs] = useState<string[]>(() => {
    if (initialData?.runningSplits) {
      return initialData.runningSplits.map(secs => formatSecondsToTime(secs));
    }
    return ['', '', '', ''];
  });

  // Detect which stations are in this session's conditioning
  const sessionStations = useMemo(() => {
    const conditioningExercises = session.conditioning.exercises.map(e => 
      e.name.toLowerCase().replace(/[^a-z]/g, '_')
    );
    
    // Match against known stations or return all for simulation days
    if (session.sessionType === 'hyrox_stations' || session.conditioning.name.toLowerCase().includes('simulation')) {
      return HYROX_STATIONS;
    }
    
    // Filter to relevant stations based on exercise names
    return HYROX_STATIONS.filter(station => 
      conditioningExercises.some(ex => 
        ex.includes(station.key.split('_')[0]) || 
        station.name.toLowerCase().split(' ').some(word => ex.includes(word.toLowerCase()))
      )
    );
  }, [session]);

  // Detect number of run segments
  const runCount = useMemo(() => {
    const exercises = session.conditioning.exercises;
    return exercises.filter(e => 
      e.name.toLowerCase().includes('run') || 
      e.name.toLowerCase().includes('800m') ||
      e.name.toLowerCase().includes('1k') ||
      e.name.toLowerCase().includes('400m')
    ).length || 4; // Default to 4 for HYROX format
  }, [session]);

  // Calculate derived metrics
  const metrics = useMemo(() => {
    const stationTimes: Record<string, number> = {};
    Object.entries(stationInputs).forEach(([key, val]) => {
      const secs = parseTimeToSeconds(val);
      if (secs !== null && secs > 0) {
        stationTimes[key] = secs;
      }
    });

    const runningSplits: number[] = [];
    runSplitInputs.forEach(val => {
      const secs = parseTimeToSeconds(val);
      if (secs !== null && secs > 0) {
        runningSplits.push(secs);
      }
    });

    const totalStationTime = Object.values(stationTimes).reduce((a, b) => a + b, 0);
    const totalRunTime = runningSplits.reduce((a, b) => a + b, 0);
    const totalTimeSeconds = totalStationTime + totalRunTime;

    const avgStationTime = Object.keys(stationTimes).length > 0 
      ? Math.round(totalStationTime / Object.keys(stationTimes).length) 
      : undefined;

    const avgRunPace = runningSplits.length > 0
      ? formatSecondsToTime(Math.round(totalRunTime / runningSplits.length))
      : undefined;

    return {
      stationTimes,
      runningSplits,
      totalTimeSeconds: totalTimeSeconds > 0 ? totalTimeSeconds : undefined,
      avgRunPace,
      avgStationTime,
    };
  }, [stationInputs, runSplitInputs]);

  // Notify parent of changes
  const handleStationChange = (stationKey: string, value: string) => {
    const newInputs = { ...stationInputs, [stationKey]: value };
    setStationInputs(newInputs);
    
    // Debounced update
    setTimeout(() => {
      const newMetrics = { ...metrics };
      const secs = parseTimeToSeconds(value);
      if (secs !== null && secs > 0) {
        newMetrics.stationTimes = { ...metrics.stationTimes, [stationKey]: secs };
      }
      onDataChange(newMetrics);
    }, 300);
  };

  const handleRunSplitChange = (index: number, value: string) => {
    const newSplits = [...runSplitInputs];
    newSplits[index] = value;
    setRunSplitInputs(newSplits);
    
    setTimeout(() => {
      onDataChange(metrics);
    }, 300);
  };

  const addRunSplit = () => {
    setRunSplitInputs([...runSplitInputs, '']);
  };

  const removeRunSplit = (index: number) => {
    if (runSplitInputs.length > 1) {
      const newSplits = runSplitInputs.filter((_, i) => i !== index);
      setRunSplitInputs(newSplits);
      setTimeout(() => onDataChange(metrics), 100);
    }
  };

  const hasAnyData = Object.keys(metrics.stationTimes).length > 0 || metrics.runningSplits.length > 0;

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="font-mono text-sm flex items-center gap-2">
          <Timer className="w-4 h-4 text-primary" />
          DETAILED PERFORMANCE (Optional)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Quick Stats Summary */}
        {hasAnyData && (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              {metrics.totalTimeSeconds && (
                <div>
                  <p className="text-lg font-mono font-bold text-primary">
                    {formatSecondsToTime(metrics.totalTimeSeconds)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">TOTAL TIME</p>
                </div>
              )}
              {metrics.avgRunPace && (
                <div>
                  <p className="text-lg font-mono font-bold">{metrics.avgRunPace}</p>
                  <p className="text-[10px] text-muted-foreground">AVG RUN</p>
                </div>
              )}
              {metrics.avgStationTime && (
                <div>
                  <p className="text-lg font-mono font-bold">
                    {formatSecondsToTime(metrics.avgStationTime)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">AVG STATION</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Running Splits Section */}
        <Collapsible open={isRunsOpen} onOpenChange={setIsRunsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-2 h-auto">
              <div className="flex items-center gap-2">
                <Footprints className="w-4 h-4 text-accent" />
                <span className="text-xs font-mono">RUNNING SPLITS</span>
                {metrics.runningSplits.length > 0 && (
                  <Badge variant="secondary" className="text-[10px]">
                    {metrics.runningSplits.length} logged
                  </Badge>
                )}
              </div>
              {isRunsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2 space-y-2">
            <p className="text-xs text-muted-foreground mb-2">
              Enter each run segment time (mm:ss format)
            </p>
            {runSplitInputs.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs w-12 justify-center">
                  R{idx + 1}
                </Badge>
                <Input
                  type="text"
                  placeholder="e.g., 4:30"
                  value={val}
                  onChange={(e) => handleRunSplitChange(idx, e.target.value)}
                  className="bg-background/50 font-mono text-sm flex-1"
                />
                {runSplitInputs.length > 1 && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => removeRunSplit(idx)}
                  >
                    <Trash2 className="w-3 h-3 text-muted-foreground" />
                  </Button>
                )}
              </div>
            ))}
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full text-xs font-mono"
              onClick={addRunSplit}
            >
              <Plus className="w-3 h-3 mr-1" />
              ADD RUN SPLIT
            </Button>
          </CollapsibleContent>
        </Collapsible>

        {/* Station Times Section */}
        {sessionStations.length > 0 && (
          <Collapsible open={isStationsOpen} onOpenChange={setIsStationsOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-2 h-auto">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="text-xs font-mono">STATION TIMES</span>
                  {Object.keys(metrics.stationTimes).length > 0 && (
                    <Badge variant="secondary" className="text-[10px]">
                      {Object.keys(metrics.stationTimes).length} logged
                    </Badge>
                  )}
                </div>
                {isStationsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 space-y-2">
              <p className="text-xs text-muted-foreground mb-2">
                Time to complete each station (mm:ss format)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {sessionStations.map((station) => (
                  <div key={station.key} className="space-y-1">
                    <Label className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                      <span>{station.icon}</span>
                      {station.name.toUpperCase()}
                    </Label>
                    <Input
                      type="text"
                      placeholder="e.g., 2:15"
                      value={stationInputs[station.key] || ''}
                      onChange={(e) => handleStationChange(station.key, e.target.value)}
                      className="bg-background/50 font-mono text-sm h-8"
                    />
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Helper Text */}
        <p className="text-[10px] text-muted-foreground text-center pt-2 border-t border-border/30">
          <Clock className="w-3 h-3 inline mr-1" />
          Detailed tracking helps identify improvement areas over time
        </p>
      </CardContent>
    </Card>
  );
}
