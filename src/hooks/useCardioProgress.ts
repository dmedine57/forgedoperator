import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { startOfWeek, format, parseISO } from 'date-fns';

export interface WeeklyMileageData {
  weekStart: string;
  weekLabel: string;
  runMiles: number;
  bikeMiles: number;
  totalMiles: number;
}

export interface CardioProgressData {
  weeklyMileage: WeeklyMileageData[];
  totalRunMiles: number;
  totalBikeMiles: number;
  loading: boolean;
}

export function useCardioProgress(): CardioProgressData {
  const { user } = useAuth();
  const [weeklyMileage, setWeeklyMileage] = useState<WeeklyMileageData[]>([]);
  const [totalRunMiles, setTotalRunMiles] = useState(0);
  const [totalBikeMiles, setTotalBikeMiles] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchProgressData = useCallback(async () => {
    if (!supabase || !user) return;

    setLoading(true);
    try {
      // Fetch run logs
      const { data: runLogs, error: runError } = await supabase
        .from('run_logs')
        .select('session_date, distance_mi')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      // Fetch bike logs
      const { data: bikeLogs, error: bikeError } = await supabase
        .from('bike_logs')
        .select('session_date, distance_mi')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      if (runError) throw runError;
      if (bikeError) throw bikeError;

      // Aggregate by week
      const weeklyMap = new Map<string, { runMiles: number; bikeMiles: number }>();

      // Process run logs
      (runLogs || []).forEach(log => {
        if (!log.session_date || !log.distance_mi) return;
        const weekStart = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weeklyMap.get(weekStart) || { runMiles: 0, bikeMiles: 0 };
        existing.runMiles += log.distance_mi;
        weeklyMap.set(weekStart, existing);
      });

      // Process bike logs
      (bikeLogs || []).forEach(log => {
        if (!log.session_date || !log.distance_mi) return;
        const weekStart = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weeklyMap.get(weekStart) || { runMiles: 0, bikeMiles: 0 };
        existing.bikeMiles += log.distance_mi;
        weeklyMap.set(weekStart, existing);
      });

      // Convert map to sorted array
      const sortedWeeks = Array.from(weeklyMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-12) // Last 12 weeks
        .map(([weekStart, data]) => ({
          weekStart,
          weekLabel: format(parseISO(weekStart), 'MMM d'),
          runMiles: Math.round(data.runMiles * 10) / 10,
          bikeMiles: Math.round(data.bikeMiles * 10) / 10,
          totalMiles: Math.round((data.runMiles + data.bikeMiles) * 10) / 10,
        }));

      setWeeklyMileage(sortedWeeks);

      // Calculate totals
      const totalRun = (runLogs || []).reduce((sum, log) => sum + (log.distance_mi || 0), 0);
      const totalBike = (bikeLogs || []).reduce((sum, log) => sum + (log.distance_mi || 0), 0);
      setTotalRunMiles(Math.round(totalRun * 10) / 10);
      setTotalBikeMiles(Math.round(totalBike * 10) / 10);
    } catch (err) {
      console.error('Error fetching cardio progress:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  return { weeklyMileage, totalRunMiles, totalBikeMiles, loading };
}
