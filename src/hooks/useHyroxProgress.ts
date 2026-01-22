import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface StationProgressData {
  stationKey: string;
  stationName: string;
  data: {
    date: string;
    timeSeconds: number;
    weekNumber?: number;
  }[];
}

export interface RunPaceProgressData {
  date: string;
  avgPaceSeconds: number; // pace in seconds per mile
  weekNumber?: number;
}

export interface HyroxProgressData {
  stationProgress: StationProgressData[];
  runPaceProgress: RunPaceProgressData[];
  loading: boolean;
}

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

// Parse pace string (e.g., "8:30/mi") to seconds
function parsePaceToSeconds(pace: string): number {
  if (!pace) return 0;
  const cleanPace = pace.replace('/mi', '').replace('/km', '').trim();
  const parts = cleanPace.split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

export function useHyroxProgress(): HyroxProgressData {
  const { user } = useAuth();
  const [stationProgress, setStationProgress] = useState<StationProgressData[]>([]);
  const [runPaceProgress, setRunPaceProgress] = useState<RunPaceProgressData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProgressData = useCallback(async () => {
    if (!supabase || !user) return;

    setLoading(true);
    try {
      const { data: hyroxLogs, error } = await supabase
        .from('hyrox_logs')
        .select('session_date, week_number, station_times, avg_run_pace')
        .eq('user_id', user.id)
        .order('session_date', { ascending: true });

      if (error) throw error;
      if (!hyroxLogs || hyroxLogs.length === 0) {
        setStationProgress([]);
        setRunPaceProgress([]);
        return;
      }

      // Process station times
      const stationDataMap = new Map<string, StationProgressData['data']>();
      
      hyroxLogs.forEach(log => {
        if (log.station_times && typeof log.station_times === 'object') {
          const stationTimes = log.station_times as Record<string, number>;
          Object.entries(stationTimes).forEach(([stationKey, timeSeconds]) => {
            if (typeof timeSeconds !== 'number' || timeSeconds <= 0) return;
            
            if (!stationDataMap.has(stationKey)) {
              stationDataMap.set(stationKey, []);
            }
            stationDataMap.get(stationKey)!.push({
              date: log.session_date,
              timeSeconds,
              weekNumber: log.week_number || undefined
            });
          });
        }
      });

      const stationProgressData: StationProgressData[] = [];
      stationDataMap.forEach((data, stationKey) => {
        stationProgressData.push({
          stationKey,
          stationName: STATION_NAMES[stationKey] || stationKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          data: data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        });
      });

      setStationProgress(stationProgressData);

      // Process running pace data
      const runPaceData: RunPaceProgressData[] = hyroxLogs
        .filter(log => log.avg_run_pace)
        .map(log => ({
          date: log.session_date,
          avgPaceSeconds: parsePaceToSeconds(log.avg_run_pace || ''),
          weekNumber: log.week_number || undefined
        }))
        .filter(d => d.avgPaceSeconds > 0)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setRunPaceProgress(runPaceData);
    } catch (err) {
      console.error('Error fetching HYROX progress:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProgressData();
  }, [fetchProgressData]);

  return { stationProgress, runPaceProgress, loading };
}
