import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalRecord {
  exerciseName: string;
  weight: number;
  reps: number;
  date: string;
  estimated1RM: number;
}

export interface ExercisePRData {
  exerciseName: string;
  heaviestLifts: {
    reps: number;
    weight: number;
    date: string;
  }[];
  estimated1RM: number;
  ytdData: {
    date: string;
    weight: number;
    estimated1RM: number;
  }[];
}

export interface CardioPR {
  label: string;
  value: string;
  secondaryValue?: string;
  date: string;
  type: 'time' | 'distance' | 'pace';
  category?: 'run' | 'bike' | 'swim';
}

export interface MetconPR {
  metconName: string;
  score: string;
  scoreType: string;
  scaleOption: string;
  date: string;
  rpe?: number;
}

export interface HyroxPR {
  type: 'race_simulation' | 'benchmark' | 'station' | 'strength';
  label: string;
  value: string;
  secondaryValue?: string;
  date: string;
  totalTimeSeconds?: number;
  avgRunPace?: string;
  avgStationTime?: number;
  rpe?: number;
  weight?: number;
  reps?: number;
  estimated1RM?: number;
}

// Brzycki formula: 1RM = weight × (36 / (37 - reps))
export function calculateBrzycki1RM(weight: number, reps: number): number {
  if (reps <= 0 || reps >= 37) return weight;
  return Math.round(weight * (36 / (37 - reps)));
}

// Calculate percentage of 1RM
export function calculate1RMPercentage(oneRepMax: number, percentage: number): number {
  return Math.round(oneRepMax * (percentage / 100));
}

// Format seconds to mm:ss or hh:mm:ss
export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Calculate pace (min/mile) from distance and time
export function calculatePace(distanceMi: number, timeSeconds: number): string {
  if (!distanceMi || !timeSeconds) return '--';
  const paceSeconds = timeSeconds / distanceMi;
  const mins = Math.floor(paceSeconds / 60);
  const secs = Math.round(paceSeconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}/mi`;
}

export function usePersonalRecords() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<string[]>([]);
  const [cardioPRs, setCardioPRs] = useState<CardioPR[]>([]);
  const [metconPRs, setMetconPRs] = useState<MetconPR[]>([]);
  const [hyroxPRs, setHyroxPRs] = useState<HyroxPR[]>([]);

  // Fetch all unique exercises the user has logged
  const fetchExercises = useCallback(async () => {
    if (!supabase || !user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('strength_log_exercises')
        .select('exercise_name')
        .eq('user_id', user.id);

      if (error) throw error;

      // Get unique exercise names sorted alphabetically
      const uniqueExercises = [...new Set(data?.map(d => d.exercise_name) || [])].sort();
      setExercises(uniqueExercises);
    } catch (err) {
      console.error('Error fetching exercises:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch cardio personal bests from run_logs, bike_logs, and swim_logs
  const fetchCardioPRs = useCallback(async () => {
    if (!supabase || !user) return;

    try {
      // Fetch run logs - don't filter out null time_seconds, we can derive from duration_min
      const { data: runLogs, error: runError } = await supabase
        .from('run_logs')
        .select('session_date, session_type, distance_mi, time_seconds, duration_min')
        .eq('user_id', user.id);

      // Fetch bike logs
      const { data: bikeLogs, error: bikeError } = await supabase
        .from('bike_logs')
        .select('session_date, session_type, distance_mi, time_seconds, duration_min')
        .eq('user_id', user.id);

      // Fetch swim logs
      const { data: swimLogs, error: swimError } = await supabase
        .from('swim_logs')
        .select('session_date, session_type, distance_m, time_seconds, duration_min')
        .eq('user_id', user.id);

      if (runError) throw runError;
      if (bikeError) throw bikeError;
      if (swimError) throw swimError;

      const prs: CardioPR[] = [];

      // Helper to get time in seconds from either time_seconds or duration_min
      const getTimeSeconds = (log: { time_seconds?: number | null; duration_min?: number | null }): number | null => {
        if (log.time_seconds) return log.time_seconds;
        if (log.duration_min) return Math.round(Number(log.duration_min) * 60);
        return null;
      };

      // Process RUN logs
      if (runLogs && runLogs.length > 0) {
        const timedRuns = runLogs.filter(r => r.distance_mi && r.distance_mi > 0 && getTimeSeconds(r));
        
        // Fastest Mile
        const mileRuns = timedRuns.filter(r => r.distance_mi! >= 0.9 && r.distance_mi! <= 1.1);
        if (mileRuns.length > 0) {
          const fastestMile = mileRuns.reduce((best, run) => {
            const runPace = getTimeSeconds(run)! / (run.distance_mi || 1);
            const bestPace = getTimeSeconds(best)! / (best.distance_mi || 1);
            return runPace < bestPace ? run : best;
          });
          const timeSeconds = getTimeSeconds(fastestMile)!;
          prs.push({
            label: 'Fastest Mile',
            value: formatTime(timeSeconds),
            secondaryValue: calculatePace(fastestMile.distance_mi || 1, timeSeconds),
            date: fastestMile.session_date,
            type: 'time',
            category: 'run'
          });
        }

        // Best 5K
        const fiveKRuns = timedRuns.filter(r => r.distance_mi! >= 2.9 && r.distance_mi! <= 3.3);
        if (fiveKRuns.length > 0) {
          const fastest5K = fiveKRuns.reduce((best, run) => {
            const runPace = getTimeSeconds(run)! / (run.distance_mi || 3.1);
            const bestPace = getTimeSeconds(best)! / (best.distance_mi || 3.1);
            return runPace < bestPace ? run : best;
          });
          const timeSeconds = getTimeSeconds(fastest5K)!;
          prs.push({
            label: 'Best 5K',
            value: formatTime(timeSeconds),
            secondaryValue: calculatePace(fastest5K.distance_mi || 3.1, timeSeconds),
            date: fastest5K.session_date,
            type: 'time',
            category: 'run'
          });
        }

        // Longest Run
        const longestRun = runLogs.reduce((best, run) => 
          (run.distance_mi || 0) > (best.distance_mi || 0) ? run : best
        );
        if (longestRun.distance_mi && longestRun.distance_mi > 0) {
          const timeSeconds = getTimeSeconds(longestRun);
          prs.push({
            label: 'Longest Run',
            value: `${longestRun.distance_mi.toFixed(2)} mi`,
            secondaryValue: timeSeconds ? formatTime(timeSeconds) : undefined,
            date: longestRun.session_date,
            type: 'distance',
            category: 'run'
          });
        }

        // Best 10K
        const tenKRuns = timedRuns.filter(r => r.distance_mi! >= 5.9 && r.distance_mi! <= 6.5);
        if (tenKRuns.length > 0) {
          const fastest10K = tenKRuns.reduce((best, run) => {
            const runPace = getTimeSeconds(run)! / (run.distance_mi || 6.2);
            const bestPace = getTimeSeconds(best)! / (best.distance_mi || 6.2);
            return runPace < bestPace ? run : best;
          });
          const timeSeconds = getTimeSeconds(fastest10K)!;
          prs.push({
            label: 'Best 10K',
            value: formatTime(timeSeconds),
            secondaryValue: calculatePace(fastest10K.distance_mi || 6.2, timeSeconds),
            date: fastest10K.session_date,
            type: 'time',
            category: 'run'
          });
        }

        // Best Half Marathon
        const halfRuns = timedRuns.filter(r => r.distance_mi! >= 12.8 && r.distance_mi! <= 13.4);
        if (halfRuns.length > 0) {
          const fastestHalf = halfRuns.reduce((best, run) => {
            const runPace = getTimeSeconds(run)! / (run.distance_mi || 13.1);
            const bestPace = getTimeSeconds(best)! / (best.distance_mi || 13.1);
            return runPace < bestPace ? run : best;
          });
          const timeSeconds = getTimeSeconds(fastestHalf)!;
          prs.push({
            label: 'Best Half Marathon',
            value: formatTime(timeSeconds),
            secondaryValue: calculatePace(fastestHalf.distance_mi || 13.1, timeSeconds),
            date: fastestHalf.session_date,
            type: 'time',
            category: 'run'
          });
        }

        // Best Run Pace
        if (timedRuns.length > 0) {
          const fastestPaceRun = timedRuns.reduce((best, run) => {
            const runPace = getTimeSeconds(run)! / (run.distance_mi || 1);
            const bestPace = getTimeSeconds(best)! / (best.distance_mi || 1);
            return runPace < bestPace ? run : best;
          });
          const timeSeconds = getTimeSeconds(fastestPaceRun)!;
          prs.push({
            label: 'Best Run Pace',
            value: calculatePace(fastestPaceRun.distance_mi || 1, timeSeconds),
            secondaryValue: `${fastestPaceRun.distance_mi?.toFixed(2)} mi`,
            date: fastestPaceRun.session_date,
            type: 'pace',
            category: 'run'
          });
        }
      }

      // Process BIKE logs
      if (bikeLogs && bikeLogs.length > 0) {
        const timedRides = bikeLogs.filter(r => r.distance_mi && r.distance_mi > 0 && getTimeSeconds(r));

        // Longest Ride
        const longestRide = bikeLogs.reduce((best, ride) => 
          (ride.distance_mi || 0) > (best.distance_mi || 0) ? ride : best
        );
        if (longestRide.distance_mi && longestRide.distance_mi > 0) {
          const timeSeconds = getTimeSeconds(longestRide);
          prs.push({
            label: 'Longest Ride',
            value: `${longestRide.distance_mi.toFixed(2)} mi`,
            secondaryValue: timeSeconds ? formatTime(timeSeconds) : undefined,
            date: longestRide.session_date,
            type: 'distance',
            category: 'bike'
          });
        }

        // Best Avg Speed
        if (timedRides.length > 0) {
          const fastestRide = timedRides.reduce((best, ride) => {
            const rideSpeed = (ride.distance_mi || 0) / (getTimeSeconds(ride)! / 3600);
            const bestSpeed = (best.distance_mi || 0) / (getTimeSeconds(best)! / 3600);
            return rideSpeed > bestSpeed ? ride : best;
          });
          const timeSeconds = getTimeSeconds(fastestRide)!;
          const avgSpeed = (fastestRide.distance_mi || 0) / (timeSeconds / 3600);
          prs.push({
            label: 'Best Avg Speed',
            value: `${avgSpeed.toFixed(1)} mph`,
            secondaryValue: `${fastestRide.distance_mi?.toFixed(2)} mi`,
            date: fastestRide.session_date,
            type: 'pace',
            category: 'bike'
          });
        }

        // Total Bike Mileage
        const totalBikeMiles = bikeLogs.reduce((sum, ride) => sum + (ride.distance_mi || 0), 0);
        if (totalBikeMiles > 0) {
          prs.push({
            label: 'Total Bike Miles',
            value: `${totalBikeMiles.toFixed(1)} mi`,
            secondaryValue: `${bikeLogs.length} rides`,
            date: bikeLogs[0]?.session_date,
            type: 'distance',
            category: 'bike'
          });
        }
      }

      // Process SWIM logs
      if (swimLogs && swimLogs.length > 0) {
        const timedSwims = swimLogs.filter(s => s.distance_m && s.distance_m > 0 && getTimeSeconds(s));

        // Helper: find fastest swim for a target distance with tolerance
        const findFastestSwim = (targetM: number, toleranceM: number, label: string) => {
          const matching = timedSwims.filter(s => 
            s.distance_m! >= targetM - toleranceM && s.distance_m! <= targetM + toleranceM
          );
          if (matching.length > 0) {
            const fastest = matching.reduce((best, swim) => {
              // Normalize pace to per-100m for fair comparison
              const swimPace = getTimeSeconds(swim)! / (swim.distance_m || targetM);
              const bestPace = getTimeSeconds(best)! / (best.distance_m || targetM);
              return swimPace < bestPace ? swim : best;
            });
            const timeSeconds = getTimeSeconds(fastest)!;
            const per100m = timeSeconds / ((fastest.distance_m || targetM) / 100);
            const per100Mins = Math.floor(per100m / 60);
            const per100Secs = Math.round(per100m % 60);
            prs.push({
              label,
              value: formatTime(timeSeconds),
              secondaryValue: `${per100Mins}:${per100Secs.toString().padStart(2, '0')}/100m`,
              date: fastest.session_date,
              type: 'time',
              category: 'swim'
            });
          }
        };

        findFastestSwim(400, 50, 'Fastest 400m Swim');
        findFastestSwim(800, 50, 'Fastest 800m Swim');
        findFastestSwim(1600, 100, 'Fastest 1600m Swim');

        // Longest Swim
        const longestSwim = swimLogs.reduce((best, swim) =>
          (swim.distance_m || 0) > (best.distance_m || 0) ? swim : best
        );
        if (longestSwim.distance_m && longestSwim.distance_m > 0) {
          const timeSeconds = getTimeSeconds(longestSwim);
          prs.push({
            label: 'Longest Swim',
            value: `${longestSwim.distance_m}m`,
            secondaryValue: timeSeconds ? formatTime(timeSeconds) : undefined,
            date: longestSwim.session_date,
            type: 'distance',
            category: 'swim'
          });
        }

        // Total Swim Distance
        const totalSwimM = swimLogs.reduce((sum, swim) => sum + (swim.distance_m || 0), 0);
        if (totalSwimM > 0) {
          prs.push({
            label: 'Total Swim Distance',
            value: `${totalSwimM.toLocaleString()}m`,
            secondaryValue: `${swimLogs.length} sessions`,
            date: swimLogs[0]?.session_date,
            type: 'distance',
            category: 'swim'
          });
        }
      }

      // Add total run mileage if we have run logs
      if (runLogs && runLogs.length > 0) {
        const totalRunMiles = runLogs.reduce((sum, run) => sum + (run.distance_mi || 0), 0);
        if (totalRunMiles > 0) {
          prs.push({
            label: 'Total Run Miles',
            value: `${totalRunMiles.toFixed(1)} mi`,
            secondaryValue: `${runLogs.length} runs`,
            date: runLogs[0]?.session_date,
            type: 'distance',
            category: 'run'
          });
        }
      }

      setCardioPRs(prs);
    } catch (err) {
      console.error('Error fetching cardio PRs:', err);
    }
  }, [user]);

  // Fetch CrossFit metcon personal bests from crossfit_logs
  const fetchMetconPRs = useCallback(async () => {
    if (!supabase || !user) return;

    try {
      const { data: cfLogs, error } = await supabase
        .from('crossfit_logs')
        .select('session_date, metcon_name, metcon_score, metcon_score_type, scale_option, rpe')
        .eq('user_id', user.id)
        .not('metcon_score', 'is', null)
        .order('session_date', { ascending: false });

      if (error) throw error;
      if (!cfLogs || cfLogs.length === 0) {
        setMetconPRs([]);
        return;
      }

      // Group by metcon name and get best score for each
      const metconMap = new Map<string, MetconPR>();
      
      cfLogs.forEach(log => {
        if (!log.metcon_name || !log.metcon_score) return;
        
        const existing = metconMap.get(log.metcon_name);
        
        // For 'time' score types, lower is better. For 'rounds_reps', higher is better.
        const isBetter = (newLog: typeof log, oldPR: MetconPR | undefined): boolean => {
          if (!oldPR) return true;
          
          if (log.metcon_score_type === 'time') {
            // Parse time scores (e.g., "10:30" or "630" seconds)
            const parseTimeScore = (score: string): number => {
              if (score.includes(':')) {
                const parts = score.split(':').map(Number);
                if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
                if (parts.length === 2) return parts[0] * 60 + parts[1];
              }
              return parseFloat(score) || Infinity;
            };
            return parseTimeScore(newLog.metcon_score || '') < parseTimeScore(oldPR.score);
          }
          
          // For rounds+reps or rounds_reps, higher is better
          const parseRoundScore = (score: string): number => {
            const match = score.match(/(\d+)\s*\+?\s*(\d*)/);
            if (match) {
              const rounds = parseInt(match[1]) || 0;
              const reps = parseInt(match[2]) || 0;
              return rounds * 1000 + reps; // Convert to single number for comparison
            }
            return parseFloat(score) || 0;
          };
          return parseRoundScore(newLog.metcon_score || '') > parseRoundScore(oldPR.score);
        };
        
        if (isBetter(log, existing)) {
          metconMap.set(log.metcon_name, {
            metconName: log.metcon_name,
            score: log.metcon_score,
            scoreType: log.metcon_score_type || 'rounds_reps',
            scaleOption: log.scale_option || 'rx',
            date: log.session_date,
            rpe: log.rpe || undefined
          });
        }
      });

      setMetconPRs(Array.from(metconMap.values()));
    } catch (err) {
      console.error('Error fetching metcon PRs:', err);
    }
  }, [user]);

  // Fetch HYROX personal bests from hyrox_logs
  const fetchHyroxPRs = useCallback(async () => {
    if (!supabase || !user) return;

    try {
      const { data: hyroxLogs, error } = await supabase
        .from('hyrox_logs')
        .select('session_date, session_type, conditioning_name, conditioning_score, conditioning_type, total_time_seconds, avg_run_pace, avg_station_time, rpe, scale_option, station_times, strength_exercise, strength_weight_lb, strength_reps')
        .eq('user_id', user.id)
        .order('session_date', { ascending: false });

      if (error) throw error;
      if (!hyroxLogs || hyroxLogs.length === 0) {
        setHyroxPRs([]);
        return;
      }

      // Station name mapping for display
      const STATION_NAMES: Record<string, string> = {
        ski_erg: 'Ski Erg',
        sled_push: 'Sled Push',
        sled_pull: 'Sled Pull',
        burpee_broad_jump: 'Burpee Broad Jump',
        rowing: 'Rowing',
        farmers_carry: 'Farmers Carry',
        sandbag_lunges: 'Sandbag Lunges',
        wall_balls: 'Wall Balls',
      };

      const prs: HyroxPR[] = [];

      // Best Race Simulation (fastest total time)
      const raceSimulations = hyroxLogs.filter(log => log.total_time_seconds && log.total_time_seconds > 0);
      if (raceSimulations.length > 0) {
        const bestRace = raceSimulations.reduce((best, log) => 
          (log.total_time_seconds || Infinity) < (best.total_time_seconds || Infinity) ? log : best
        );
        prs.push({
          type: 'race_simulation',
          label: 'Best Race Simulation',
          value: formatTime(bestRace.total_time_seconds || 0),
          secondaryValue: bestRace.avg_run_pace ? `Avg Pace: ${bestRace.avg_run_pace}` : undefined,
          date: bestRace.session_date,
          totalTimeSeconds: bestRace.total_time_seconds || undefined,
          avgRunPace: bestRace.avg_run_pace || undefined,
          avgStationTime: bestRace.avg_station_time || undefined,
          rpe: bestRace.rpe || undefined
        });
      }

      // Best Average Run Pace (fastest pace across sessions)
      const sessionsWithPace = hyroxLogs.filter(log => log.avg_run_pace);
      if (sessionsWithPace.length > 0) {
        const parsePace = (pace: string): number => {
          const parts = pace.replace('/km', '').replace('/mi', '').split(':').map(Number);
          if (parts.length === 2) return parts[0] * 60 + parts[1];
          return Infinity;
        };
        const bestPaceSession = sessionsWithPace.reduce((best, log) => 
          parsePace(log.avg_run_pace || '') < parsePace(best.avg_run_pace || '') ? log : best
        );
        prs.push({
          type: 'race_simulation',
          label: 'Fastest Avg Run Pace',
          value: bestPaceSession.avg_run_pace || '--',
          date: bestPaceSession.session_date,
          avgRunPace: bestPaceSession.avg_run_pace || undefined,
          rpe: bestPaceSession.rpe || undefined
        });
      }

      // Best Average Station Time (fastest avg station)
      const sessionsWithStation = hyroxLogs.filter(log => log.avg_station_time && log.avg_station_time > 0);
      if (sessionsWithStation.length > 0) {
        const bestStationSession = sessionsWithStation.reduce((best, log) => 
          (log.avg_station_time || Infinity) < (best.avg_station_time || Infinity) ? log : best
        );
        prs.push({
          type: 'race_simulation',
          label: 'Fastest Avg Station',
          value: formatTime(bestStationSession.avg_station_time || 0),
          date: bestStationSession.session_date,
          avgStationTime: bestStationSession.avg_station_time || undefined,
          rpe: bestStationSession.rpe || undefined
        });
      }

      // Benchmark workouts (conditioning sessions with scores)
      const benchmarkMap = new Map<string, HyroxPR>();
      hyroxLogs.forEach(log => {
        if (!log.conditioning_name || !log.conditioning_score) return;

        const existing = benchmarkMap.get(log.conditioning_name);
        
        // For 'time' score types, lower is better. Otherwise, higher is better.
        const isBetter = (newScore: string, oldScore: string | undefined, scoreType: string | null): boolean => {
          if (!oldScore) return true;
          
          if (scoreType === 'time') {
            const parseTimeScore = (score: string): number => {
              if (score.includes(':')) {
                const parts = score.split(':').map(Number);
                if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
                if (parts.length === 2) return parts[0] * 60 + parts[1];
              }
              return parseFloat(score) || Infinity;
            };
            return parseTimeScore(newScore) < parseTimeScore(oldScore);
          }
          
          // For rounds/reps, higher is better
          const parseRoundScore = (score: string): number => {
            const match = score.match(/(\d+)\s*\+?\s*(\d*)/);
            if (match) {
              const rounds = parseInt(match[1]) || 0;
              const reps = parseInt(match[2]) || 0;
              return rounds * 1000 + reps;
            }
            return parseFloat(score) || 0;
          };
          return parseRoundScore(newScore) > parseRoundScore(oldScore);
        };

        if (isBetter(log.conditioning_score, existing?.value, log.conditioning_type)) {
          benchmarkMap.set(log.conditioning_name, {
            type: 'benchmark',
            label: log.conditioning_name,
            value: log.conditioning_score,
            secondaryValue: log.scale_option ? `${log.scale_option}` : undefined,
            date: log.session_date,
            rpe: log.rpe || undefined
          });
        }
      });

      prs.push(...Array.from(benchmarkMap.values()));

      // Station PRs (best time for each individual station)
      const stationPRMap = new Map<string, { time: number; date: string }>();
      hyroxLogs.forEach(log => {
        if (!log.station_times || typeof log.station_times !== 'object') return;
        
        const stationTimes = log.station_times as Record<string, number>;
        Object.entries(stationTimes).forEach(([stationKey, timeSeconds]) => {
          if (typeof timeSeconds !== 'number' || timeSeconds <= 0) return;
          
          const existing = stationPRMap.get(stationKey);
          if (!existing || timeSeconds < existing.time) {
            stationPRMap.set(stationKey, { time: timeSeconds, date: log.session_date });
          }
        });
      });

      stationPRMap.forEach((data, stationKey) => {
        const stationName = STATION_NAMES[stationKey] || stationKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        prs.push({
          type: 'station',
          label: stationName,
          value: formatTime(data.time),
          date: data.date
        });
      });

      // Strength PRs from HYROX sessions (best estimated 1RM for each exercise)
      const strengthPRMap = new Map<string, { weight: number; reps: number; estimated1RM: number; date: string }>();
      hyroxLogs.forEach(log => {
        if (!log.strength_exercise || !log.strength_weight_lb || !log.strength_reps) return;
        
        const exerciseName = log.strength_exercise;
        const weight = Number(log.strength_weight_lb);
        const reps = Number(log.strength_reps);
        const estimated1RM = calculateBrzycki1RM(weight, reps);
        
        const existing = strengthPRMap.get(exerciseName);
        if (!existing || estimated1RM > existing.estimated1RM) {
          strengthPRMap.set(exerciseName, {
            weight,
            reps,
            estimated1RM,
            date: log.session_date
          });
        }
      });

      strengthPRMap.forEach((data, exerciseName) => {
        prs.push({
          type: 'strength',
          label: exerciseName,
          value: `${data.weight} lb × ${data.reps}`,
          secondaryValue: `Est. 1RM: ${data.estimated1RM} lb`,
          date: data.date,
          weight: data.weight,
          reps: data.reps,
          estimated1RM: data.estimated1RM
        });
      });

      setHyroxPRs(prs);
    } catch (err) {
      console.error('Error fetching HYROX PRs:', err);
    }
  }, [user]);

  // Fetch PR data for a specific exercise
  const fetchExercisePRs = useCallback(async (exerciseName: string): Promise<ExercisePRData | null> => {
    if (!supabase || !user) return null;

    try {
      // Get all sets for this exercise
      const { data: exercises, error: exerciseError } = await supabase
        .from('strength_log_exercises')
        .select(`
          id,
          exercise_name,
          created_at,
          strength_logs!inner (
            session_date,
            user_id
          ),
          strength_log_sets (
            weight,
            reps,
            is_complete
          )
        `)
        .eq('exercise_name', exerciseName)
        .eq('strength_logs.user_id', user.id)
        .order('created_at', { ascending: false });

      if (exerciseError) throw exerciseError;
      if (!exercises || exercises.length === 0) return null;

      // Process data to find heaviest lifts per rep range
      const setsByReps: Map<number, { weight: number; date: string }[]> = new Map();
      const ytdDataMap: Map<string, { weight: number; estimated1RM: number }> = new Map();

      const currentYear = new Date().getFullYear();
      const ytdStart = new Date(currentYear, 0, 1);

      exercises.forEach((ex: any) => {
        const sessionDate = ex.strength_logs?.session_date || ex.created_at.split('T')[0];
        const sets = ex.strength_log_sets || [];

        sets.forEach((set: any) => {
          if (!set.is_complete || !set.weight || !set.reps) return;

          // Track by reps for heaviest lifts
          if (!setsByReps.has(set.reps)) {
            setsByReps.set(set.reps, []);
          }
          setsByReps.get(set.reps)!.push({ weight: set.weight, date: sessionDate });

          // Track YTD data
          const setDate = new Date(sessionDate);
          if (setDate >= ytdStart) {
            const existing = ytdDataMap.get(sessionDate);
            const estimated1RM = calculateBrzycki1RM(set.weight, set.reps);
            
            if (!existing || estimated1RM > existing.estimated1RM) {
              ytdDataMap.set(sessionDate, { 
                weight: set.weight, 
                estimated1RM 
              });
            }
          }
        });
      });

      // Get heaviest lift for each rep range (1-5 reps)
      const heaviestLifts: { reps: number; weight: number; date: string }[] = [];
      for (let reps = 1; reps <= 5; reps++) {
        const liftsAtReps = setsByReps.get(reps) || [];
        if (liftsAtReps.length > 0) {
          const heaviest = liftsAtReps.reduce((max, lift) => 
            lift.weight > max.weight ? lift : max
          );
          heaviestLifts.push({ reps, ...heaviest });
        }
      }

      // Sort heaviest lifts by weight descending
      heaviestLifts.sort((a, b) => b.weight - a.weight);

      // Calculate overall estimated 1RM from best lift
      let estimated1RM = 0;
      setsByReps.forEach((lifts, reps) => {
        lifts.forEach(lift => {
          const est = calculateBrzycki1RM(lift.weight, reps);
          if (est > estimated1RM) estimated1RM = est;
        });
      });

      // Convert YTD data to array sorted by date
      const ytdData = Array.from(ytdDataMap.entries())
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      return {
        exerciseName,
        heaviestLifts: heaviestLifts.slice(0, 3), // Top 3 heaviest
        estimated1RM,
        ytdData
      };
    } catch (err) {
      console.error('Error fetching exercise PRs:', err);
      return null;
    }
  }, [user]);

  // Add a manual PR entry
  const addManualPR = useCallback(async (exerciseName: string, weight: number, reps: number): Promise<boolean> => {
    if (!supabase || !user) return false;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Create a strength log for today
      const { data: logData, error: logError } = await supabase
        .from('strength_logs')
        .insert({
          user_id: user.id,
          session_date: today,
          program_key: 'manual_pr',
          notes: 'Manual PR entry'
        })
        .select('id')
        .single();

      if (logError) throw logError;

      // Create the exercise entry
      const { data: exerciseData, error: exerciseError } = await supabase
        .from('strength_log_exercises')
        .insert({
          user_id: user.id,
          strength_log_id: logData.id,
          exercise_name: exerciseName,
          order_index: 0
        })
        .select('id')
        .single();

      if (exerciseError) throw exerciseError;

      // Create the set entry
      const { error: setError } = await supabase
        .from('strength_log_sets')
        .insert({
          user_id: user.id,
          strength_log_exercise_id: exerciseData.id,
          set_index: 0,
          weight,
          reps,
          is_complete: true
        });

      if (setError) throw setError;

      return true;
    } catch (err) {
      console.error('Error adding manual PR:', err);
      return false;
    }
  }, [user]);

  // Add a manual HYROX PR entry
  const addManualHyroxPR = useCallback(async (data: {
    type: 'race_simulation' | 'benchmark' | 'strength';
    name?: string;
    totalTimeSeconds?: number;
    avgRunPace?: string;
    conditioningScore?: string;
    conditioningType?: string;
    scaleOption?: string;
    rpe?: number;
    strengthExercise?: string;
    strengthWeight?: number;
    strengthReps?: number;
  }): Promise<boolean> => {
    if (!supabase || !user) return false;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      const insertData: Record<string, any> = {
        user_id: user.id,
        session_date: today,
        plan_key: 'manual_pr',
        week_number: 1,
        day_number: 1,
        notes: 'Manual PR entry'
      };

      if (data.type === 'race_simulation') {
        insertData.total_time_seconds = data.totalTimeSeconds;
        insertData.avg_run_pace = data.avgRunPace;
        insertData.session_type = 'race_simulation';
      } else if (data.type === 'benchmark') {
        insertData.conditioning_name = data.name;
        insertData.conditioning_score = data.conditioningScore;
        insertData.conditioning_type = data.conditioningType;
        insertData.scale_option = data.scaleOption;
        insertData.session_type = 'benchmark';
      } else if (data.type === 'strength') {
        insertData.strength_exercise = data.strengthExercise;
        insertData.strength_weight_lb = data.strengthWeight;
        insertData.strength_reps = data.strengthReps;
        insertData.session_type = 'strength';
      }

      if (data.rpe) {
        insertData.rpe = data.rpe;
      }

      const { error } = await supabase
        .from('hyrox_logs')
        .insert(insertData);

      if (error) throw error;

      // Refresh HYROX PRs
      await fetchHyroxPRs();
      return true;
    } catch (err) {
      console.error('Error adding manual HYROX PR:', err);
      return false;
    }
  }, [user, fetchHyroxPRs]);

  useEffect(() => {
    fetchExercises();
    fetchCardioPRs();
    fetchMetconPRs();
    fetchHyroxPRs();
  }, [fetchExercises, fetchCardioPRs, fetchMetconPRs, fetchHyroxPRs]);

  return {
    exercises,
    cardioPRs,
    metconPRs,
    hyroxPRs,
    loading,
    fetchExercises,
    fetchCardioPRs,
    fetchMetconPRs,
    fetchHyroxPRs,
    fetchExercisePRs,
    addManualPR,
    addManualHyroxPR,
    calculateBrzycki1RM,
    calculate1RMPercentage
  };
}
