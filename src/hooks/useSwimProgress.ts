import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { startOfWeek, format, parseISO } from 'date-fns';

export interface WeeklySwimData {
  weekStart: string;
  weekLabel: string;
  totalMeters: number;
  sessionCount: number;
}

export interface SwimDurationData {
  date: string;
  dateLabel: string;
  durationMin: number;
  distanceM: number;
  pacePerHundred: number; // seconds per 100m
  sessionType: string;
}

export interface SwimProgressData {
  weeklyDistance: WeeklySwimData[];
  sessionTrends: SwimDurationData[];
  totalMeters: number;
  totalSessions: number;
  bestPacePerHundred: number; // seconds per 100m
  loading: boolean;
}

function calcPacePer100(distanceM: number, timeSeconds: number): number {
  if (!distanceM || distanceM <= 0 || !timeSeconds || timeSeconds <= 0) return 0;
  return (timeSeconds / distanceM) * 100;
}

export function useSwimProgress(): SwimProgressData {
  const { user } = useAuth();
  const [weeklyDistance, setWeeklyDistance] = useState<WeeklySwimData[]>([]);
  const [sessionTrends, setSessionTrends] = useState<SwimDurationData[]>([]);
  const [totalMeters, setTotalMeters] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [bestPacePerHundred, setBestPacePerHundred] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    try {
      const { data: logs, error } = await supabase
        .from('swim_logs')
        .select('session_date, session_type, distance_m, duration_min, time_seconds')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      if (error) throw error;
      if (!logs || logs.length === 0) {
        setLoading(false);
        return;
      }

      // Weekly distance aggregation
      const weekMap = new Map<string, { totalMeters: number; sessionCount: number }>();
      logs.forEach(log => {
        if (!log.session_date) return;
        const ws = format(startOfWeek(parseISO(log.session_date), { weekStartsOn: 0 }), 'yyyy-MM-dd');
        const existing = weekMap.get(ws) || { totalMeters: 0, sessionCount: 0 };
        existing.totalMeters += log.distance_m || 0;
        existing.sessionCount += 1;
        weekMap.set(ws, existing);
      });

      const weekly = Array.from(weekMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(-12)
        .map(([ws, d]) => ({
          weekStart: ws,
          weekLabel: format(parseISO(ws), 'MMM d'),
          totalMeters: Math.round(d.totalMeters),
          sessionCount: d.sessionCount,
        }));
      setWeeklyDistance(weekly);

      // Session-level pace/duration trends
      const trends: SwimDurationData[] = logs
        .filter(log => {
          const t = log.time_seconds || (log.duration_min ? log.duration_min * 60 : 0);
          return log.distance_m && log.distance_m > 0 && t > 0;
        })
        .map(log => {
          const t = log.time_seconds || (log.duration_min! * 60);
          return {
            date: log.session_date,
            dateLabel: format(parseISO(log.session_date), 'MMM d'),
            durationMin: Math.round((t / 60) * 10) / 10,
            distanceM: log.distance_m!,
            pacePerHundred: calcPacePer100(log.distance_m!, t),
            sessionType: log.session_type || 'swim',
          };
        })
        .slice(-20);
      setSessionTrends(trends);

      // Totals
      const tMeters = logs.reduce((s, l) => s + (l.distance_m || 0), 0);
      setTotalMeters(Math.round(tMeters));
      setTotalSessions(logs.length);

      // Best pace (lowest seconds per 100m)
      const paces = trends.map(t => t.pacePerHundred).filter(p => p > 0);
      setBestPacePerHundred(paces.length > 0 ? Math.min(...paces) : 0);
    } catch (err) {
      console.error('Error fetching swim progress:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { weeklyDistance, sessionTrends, totalMeters, totalSessions, bestPacePerHundred, loading };
}
