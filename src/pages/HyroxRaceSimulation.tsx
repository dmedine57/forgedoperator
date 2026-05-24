import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Play, Pause, RotateCcw, CheckCircle2, Timer, Flag, Zap, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

// HYROX Race format: 8 x 1km runs alternating with 8 workout stations
const HYROX_STATIONS = [
  { id: 'run_1', name: 'Run 1', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'ski_erg', name: 'Ski Erg', type: 'station', distance: '1000m', icon: '⛷️' },
  { id: 'run_2', name: 'Run 2', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'sled_push', name: 'Sled Push', type: 'station', distance: '50m', icon: '🛷' },
  { id: 'run_3', name: 'Run 3', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'sled_pull', name: 'Sled Pull', type: 'station', distance: '50m', icon: '🪢' },
  { id: 'run_4', name: 'Run 4', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'burpee_broad_jump', name: 'Burpee Broad Jump', type: 'station', distance: '80m', icon: '💪' },
  { id: 'run_5', name: 'Run 5', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'rowing', name: 'Rowing', type: 'station', distance: '1000m', icon: '🚣' },
  { id: 'run_6', name: 'Run 6', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'farmers_carry', name: 'Farmers Carry', type: 'station', distance: '200m', icon: '🏋️' },
  { id: 'run_7', name: 'Run 7', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'sandbag_lunges', name: 'Sandbag Lunges', type: 'station', distance: '100m', icon: '🎒' },
  { id: 'run_8', name: 'Run 8', type: 'run', distance: '1 km', icon: '🏃' },
  { id: 'wall_balls', name: 'Wall Balls', type: 'station', distance: '100 reps', icon: '🎯' },
];

interface StationTime {
  stationId: string;
  timeSeconds: number;
}

function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parseInt(timeStr) || 0;
}

export default function HyroxRaceSimulation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Race state
  const [raceStarted, setRaceStarted] = useState(false);
  const [raceFinished, setRaceFinished] = useState(false);
  const [currentStationIndex, setCurrentStationIndex] = useState(0);
  const [stationTimes, setStationTimes] = useState<StationTime[]>([]);
  
  // Timer state
  const [isRunning, setIsRunning] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [stationElapsed, setStationElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const stationStartRef = useRef<number>(0);
  
  // Summary dialog
  const [showSummary, setShowSummary] = useState(false);
  const [rpe, setRpe] = useState('');
  const [saving, setSaving] = useState(false);

  const currentStation = HYROX_STATIONS[currentStationIndex];
  const progress = ((currentStationIndex) / HYROX_STATIONS.length) * 100;

  // Timer effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        if (startTimeRef.current) {
          setTotalElapsed(Math.floor((now - startTimeRef.current) / 1000));
          setStationElapsed(Math.floor((now - stationStartRef.current) / 1000));
        }
      }, 100);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const startRace = () => {
    const now = Date.now();
    startTimeRef.current = now;
    stationStartRef.current = now;
    setRaceStarted(true);
    setIsRunning(true);
    toast.success('Race started! Good luck! 💪');
  };

  const toggleTimer = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      // Resume - adjust start times
      const pausedDuration = Date.now() - (stationStartRef.current + stationElapsed * 1000);
      if (startTimeRef.current) {
        startTimeRef.current += pausedDuration;
      }
      stationStartRef.current += pausedDuration;
      setIsRunning(true);
    }
  };

  const completeStation = () => {
    const stationTime: StationTime = {
      stationId: currentStation.id,
      timeSeconds: stationElapsed
    };
    
    setStationTimes(prev => [...prev, stationTime]);
    
    if (currentStationIndex < HYROX_STATIONS.length - 1) {
      setCurrentStationIndex(prev => prev + 1);
      stationStartRef.current = Date.now();
      setStationElapsed(0);
      toast.success(`${currentStation.name} complete! Moving to ${HYROX_STATIONS[currentStationIndex + 1].name}`);
    } else {
      // Race finished!
      setIsRunning(false);
      setRaceFinished(true);
      setShowSummary(true);
      toast.success('🏆 Race Complete! Great job!');
    }
  };

  const resetRace = () => {
    setRaceStarted(false);
    setRaceFinished(false);
    setCurrentStationIndex(0);
    setStationTimes([]);
    setTotalElapsed(0);
    setStationElapsed(0);
    setIsRunning(false);
    startTimeRef.current = null;
    stationStartRef.current = 0;
    setRpe('');
  };

  const saveRaceResults = async () => {
    if (!user || !supabase) return;
    
    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Calculate running splits and station times
      const runningSplits: Record<string, number> = {};
      const stationTimesObj: Record<string, number> = {};
      let totalRunTime = 0;
      let runCount = 0;
      let totalStationTime = 0;
      let stationCount = 0;
      
      stationTimes.forEach(st => {
        const station = HYROX_STATIONS.find(s => s.id === st.stationId);
        if (station?.type === 'run') {
          runningSplits[st.stationId] = st.timeSeconds;
          totalRunTime += st.timeSeconds;
          runCount++;
        } else if (station?.type === 'station') {
          stationTimesObj[st.stationId] = st.timeSeconds;
          totalStationTime += st.timeSeconds;
          stationCount++;
        }
      });
      
      const avgRunPaceSeconds = runCount > 0 ? totalRunTime / runCount : 0;
      const avgRunPace = avgRunPaceSeconds > 0 
        ? `${Math.floor(avgRunPaceSeconds / 60)}:${Math.floor(avgRunPaceSeconds % 60).toString().padStart(2, '0')}/km`
        : null;
      
      const avgStationTime = stationCount > 0 ? Math.floor(totalStationTime / stationCount) : null;
      
      const { error } = await supabase
        .from('hyrox_logs')
        .insert({
          user_id: user.id,
          session_date: today,
          plan_key: 'race_simulation',
          week_number: 1,
          day_number: 1,
          session_type: 'race_simulation',
          total_time_seconds: totalElapsed,
          avg_run_pace: avgRunPace,
          avg_station_time: avgStationTime,
          running_splits: runningSplits,
          station_times: stationTimesObj,
          rpe: rpe ? parseInt(rpe) : null,
          notes: 'Race simulation completed'
        });
      
      if (error) throw error;
      
      toast.success('Race results saved!');
      setShowSummary(false);
      navigate('/personal-records?tab=hyrox');
    } catch (err) {
      console.error('Error saving race:', err);
      toast.error('Failed to save race results');
    } finally {
      setSaving(false);
    }
  };

  // Calculate stats for summary
  const getRunningStats = () => {
    const runs = stationTimes.filter(st => HYROX_STATIONS.find(s => s.id === st.stationId)?.type === 'run');
    const totalRunTime = runs.reduce((sum, r) => sum + r.timeSeconds, 0);
    const avgPace = runs.length > 0 ? totalRunTime / runs.length : 0;
    return { totalRunTime, avgPace, count: runs.length };
  };

  const getStationStats = () => {
    const stations = stationTimes.filter(st => HYROX_STATIONS.find(s => s.id === st.stationId)?.type === 'station');
    const totalStationTime = stations.reduce((sum, s) => sum + s.timeSeconds, 0);
    const avgStation = stations.length > 0 ? totalStationTime / stations.length : 0;
    return { totalStationTime, avgStation, count: stations.length };
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold text-primary">HYROX RACE SIMULATION</h1>
            <p className="text-xs text-muted-foreground font-mono">8 Runs • 8 Stations</p>
          </div>
          {raceStarted && (
            <div className="text-right">
              <p className="font-mono text-2xl font-bold text-primary">{formatTime(totalElapsed)}</p>
              <p className="text-xs text-muted-foreground font-mono">Total Time</p>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {!raceStarted ? (
          // Pre-race screen
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
              <CardHeader>
                <CardTitle className="font-mono flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-primary" />
                  Race Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Complete all 16 segments in order: alternating 1km runs with workout stations.
                  Time each segment to track your performance.
                </p>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="bg-card/50 rounded-lg p-3">
                    <p className="text-2xl font-bold font-mono text-primary">8</p>
                    <p className="text-xs text-muted-foreground">1km Runs</p>
                  </div>
                  <div className="bg-card/50 rounded-lg p-3">
                    <p className="text-2xl font-bold font-mono text-primary">8</p>
                    <p className="text-xs text-muted-foreground">Stations</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Station list */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="font-mono text-sm">Race Stations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {HYROX_STATIONS.map((station, idx) => (
                    <div 
                      key={station.id}
                      className={`flex items-center gap-3 p-2 rounded-lg ${
                        station.type === 'run' ? 'bg-primary/5' : 'bg-secondary/20'
                      }`}
                    >
                      <span className="text-lg">{station.icon}</span>
                      <span className="font-mono text-sm flex-1">{station.name}</span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {station.distance}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Button 
              onClick={startRace}
              className="w-full h-14 font-mono text-lg"
              size="lg"
            >
              <Flag className="w-5 h-5 mr-2" />
              START RACE
            </Button>
          </div>
        ) : (
          // Active race screen
          <div className="space-y-6">
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>Station {currentStationIndex + 1} of {HYROX_STATIONS.length}</span>
                <span>{Math.round(progress)}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Current Station */}
            <Card className="bg-gradient-to-br from-primary/20 to-primary/5 border-primary/50">
              <CardContent className="py-8 text-center space-y-4">
                <span className="text-6xl">{currentStation.icon}</span>
                <div>
                  <h2 className="text-2xl font-mono font-bold text-primary">{currentStation.name}</h2>
                  <Badge variant="secondary" className="mt-2 font-mono">
                    {currentStation.distance}
                  </Badge>
                </div>
                
                {/* Station Timer */}
                <div className="bg-card/80 rounded-xl p-6 mx-auto max-w-xs">
                  <p className="font-mono text-5xl font-bold text-primary">
                    {formatTime(stationElapsed)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 font-mono">Station Time</p>
                </div>

                {/* Timer Controls */}
                <div className="flex gap-3 justify-center">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleTimer}
                    className="h-12 w-12"
                  >
                    {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </Button>
                  <Button
                    onClick={completeStation}
                    disabled={!isRunning && stationElapsed === 0}
                    className="h-12 px-6 font-mono"
                  >
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    {currentStationIndex < HYROX_STATIONS.length - 1 ? 'NEXT STATION' : 'FINISH RACE'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Completed stations */}
            {stationTimes.length > 0 && (
              <Card className="bg-card/50 border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="font-mono text-sm flex items-center gap-2">
                    <Timer className="w-4 h-4" />
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-2">
                    {stationTimes.map((st) => {
                      const station = HYROX_STATIONS.find(s => s.id === st.stationId);
                      return (
                        <div 
                          key={st.stationId}
                          className={`flex items-center justify-between p-2 rounded-lg ${
                            station?.type === 'run' ? 'bg-primary/5' : 'bg-secondary/20'
                          }`}
                        >
                          <span className="font-mono text-xs truncate">{station?.name}</span>
                          <span className="font-mono text-sm font-bold text-primary">
                            {formatTime(st.timeSeconds)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Upcoming stations */}
            {currentStationIndex < HYROX_STATIONS.length - 1 && (
              <Card className="bg-card/30 border-border/30">
                <CardHeader className="pb-2">
                  <CardTitle className="font-mono text-xs text-muted-foreground">Up Next</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {HYROX_STATIONS.slice(currentStationIndex + 1, currentStationIndex + 4).map((station) => (
                      <Badge key={station.id} variant="outline" className="font-mono text-xs">
                        {station.icon} {station.name}
                      </Badge>
                    ))}
                    {currentStationIndex + 4 < HYROX_STATIONS.length && (
                      <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                        +{HYROX_STATIONS.length - currentStationIndex - 4} more
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reset button */}
            <Button 
              variant="ghost" 
              onClick={resetRace}
              className="w-full font-mono text-xs text-muted-foreground"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Race
            </Button>
          </div>
        )}
      </main>

      {/* Summary Dialog */}
      <Dialog open={showSummary} onOpenChange={setShowSummary}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="font-mono flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Race Complete!
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Total Time */}
            <div className="text-center bg-primary/10 rounded-xl p-4">
              <p className="text-xs text-muted-foreground font-mono">Total Race Time</p>
              <p className="text-4xl font-bold font-mono text-primary">{formatTime(totalElapsed)}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground font-mono">Avg Run Pace</p>
                <p className="font-mono font-bold text-primary">
                  {formatTime(Math.floor(getRunningStats().avgPace))}/km
                </p>
              </div>
              <div className="bg-card/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground font-mono">Avg Station</p>
                <p className="font-mono font-bold text-primary">
                  {formatTime(Math.floor(getStationStats().avgStation))}
                </p>
              </div>
              <div className="bg-card/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground font-mono">Total Run Time</p>
                <p className="font-mono font-bold">
                  {formatTime(getRunningStats().totalRunTime)}
                </p>
              </div>
              <div className="bg-card/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground font-mono">Total Station Time</p>
                <p className="font-mono font-bold">
                  {formatTime(getStationStats().totalStationTime)}
                </p>
              </div>
            </div>

            {/* RPE */}
            <div className="space-y-2">
              <Label className="font-mono text-xs">Rate of Perceived Exertion (RPE)</Label>
              <Select value={rpe} onValueChange={setRpe}>
                <SelectTrigger className="font-mono">
                  <SelectValue placeholder="How hard was it?" />
                </SelectTrigger>
                <SelectContent>
                  {[6, 7, 8, 9, 10].map(n => (
                    <SelectItem key={n} value={n.toString()} className="font-mono">
                      {n} - {n <= 7 ? 'Moderate' : n <= 8 ? 'Hard' : n <= 9 ? 'Very Hard' : 'Max Effort'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowSummary(false)} className="font-mono">
              Close
            </Button>
            <Button onClick={saveRaceResults} disabled={saving} className="font-mono">
              {saving ? 'Saving...' : 'Save Results'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
