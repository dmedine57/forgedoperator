import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { startOfWeek, format, parseISO } from 'date-fns';

export interface WeeklyMileageData {
  weekStart: string;
  weekLabel: string;
  runMiles: number;
  bikeMiles: number;
  swimMeters: number;
  totalMiles: number;
}

export interface PaceProgressData {
  date: string;
  dateLabel: string;
  paceSeconds: number; // seconds per mile
  sessionType: string;
}

export interface CardioProgressData {
  weeklyMileage: WeeklyMileageData[];
  paceProgress: PaceProgressData[];
  totalRunMiles: number;
  totalBikeMiles: number;
  totalSwimMeters: number;
  loading: boolean;
}

// Calculate pace in seconds per mile from distance and time
function calculatePace(distanceMi: number, timeSeconds: number): number {
  if (!distanceMi || distanceMi <= 0 || !timeSeconds || timeSeconds <= 0) return 0;
  return timeSeconds / distanceMi;
}

export function useCardioProgress(): CardioProgressData {
  const { user } = useAuth();
  const [weeklyMileage, setWeeklyMileage] = useState<WeeklyMileageData[]>([]);
  const [paceProgress, setPaceProgress] = useState<PaceProgressData[]>([]);
  const [totalRunMiles, setTotalRunMiles] = useState(0);
  const [totalBikeMiles, setTotalBikeMiles] = useState(0);
  const [totalSwimMeters, setTotalSwimMeters] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchProgressData = useCallback(async () => {
    if (!supabase || !user) return;

    setLoading(true);
    try {
      // Fetch run logs with time data for pace calculation
      const { data: runLogs, error: runError } = await supabase
        .from('run_logs')
        .select('session_date, session_type, distance_mi, time_seconds, duration_min')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      // Fetch bike logs
      const { data: bikeLogs, error: bikeError } = await supabase
        .from('bike_logs')
        .select('session_date, distance_mi')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      // Fetch swim logs
      const { data: swimLogs, error: swimError } = await supabase
        .from('swim_logs')
        .select('session_date, distance_m')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      if (runError) throw runError;
      if (bikeError) throw bikeError;
      if (swimError) throw swimError;

      // Aggregate by week for mileage chart
      const weeklyMap = new Map<string, { runMiles: number; bikeMiles: number; swimMeters: number }>();

      // Process run logs for mileage
      (runLogs || []).forEach(log => {
        if (!log.session_date || !log.distance_mi) return;
        const weekStart = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weeklyMap.get(weekStart) || { runMiles: 0, bikeMiles: 0, swimMeters: 0 };
        existing.runMiles += log.distance_mi;
        weeklyMap.set(weekStart, existing);
      });

      // Process bike logs for mileage
      (bikeLogs || []).forEach(log => {
        if (!log.session_date || !log.distance_mi) return;
        const weekStart = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weeklyMap.get(weekStart) || { runMiles: 0, bikeMiles: 0, swimMeters: 0 };
        existing.bikeMiles += log.distance_mi;
        weeklyMap.set(weekStart, existing);
      });

      // Process swim logs for distance
      (swimLogs || []).forEach(log => {
        if (!log.session_date || !log.distance_m) return;
        const weekStart = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weeklyMap.get(weekStart) || { runMiles: 0, bikeMiles: 0, swimMeters: 0 };
        existing.swimMeters += log.distance_m;
        weeklyMap.set(weekStart, existing);
      });

      // Convert mileage map to sorted array
      const sortedWeeks = Array.from(weeklyMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-12) // Last 12 weeks
        .map(([weekStart, data]) => ({
          weekStart,
          weekLabel: format(parseISO(weekStart), 'MMM d'),
          runMiles: Math.round(data.runMiles * 10) / 10,
          bikeMiles: Math.round(data.bikeMiles * 10) / 10,
          swimMeters: Math.round(data.swimMeters),
          totalMiles: Math.round((data.runMiles + data.bikeMiles) * 10) / 10,
        }));

      setWeeklyMileage(sortedWeeks);

      // Process run logs for pace trend (only runs with valid time and distance)
      const paceData: PaceProgressData[] = (runLogs || [])
        .filter(log => {
          const timeSeconds = log.time_seconds || (log.duration_min ? log.duration_min * 60 : 0);
          return log.distance_mi && log.distance_mi > 0 && timeSeconds > 0;
        })
        .map(log => {
          const timeSeconds = log.time_seconds || (log.duration_min! * 60);
          return {
            date: log.session_date,
            dateLabel: format(parseISO(log.session_date), 'MMM d'),
            paceSeconds: calculatePace(log.distance_mi!, timeSeconds),
            sessionType: log.session_type || 'run',
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-20); // Last 20 runs

      setPaceProgress(paceData);

      // Calculate totals
      const totalRun = (runLogs || []).reduce((sum, log) => sum + (log.distance_mi || 0), 0);
      const totalBike = (bikeLogs || []).reduce((sum, log) => sum + (log.distance_mi || 0), 0);
      const totalSwim = (swimLogs || []).reduce((sum, log) => sum + (log.distance_m || 0), 0);
      setTotalRunMiles(Math.round(totalRun * 10) / 10);
      setTotalBikeMiles(Math.round(totalBike * 10) / 10);
      setTotalSwimMeters(Math.round(totalSwim));
    } catch (err) {
      console.error('Error fetching cardio progress:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  return { weeklyMileage, paceProgress, totalRunMiles, totalBikeMiles, totalSwimMeters, loading };
}
