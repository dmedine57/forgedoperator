/**
 * useHyroxData Hook
 * Manages HYROX plan settings from track_settings table and session logging.
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useTrackSettings, Modality } from './useTrackSettings';
import { 
  HyroxPlanKey, 
  DEFAULT_HYROX_DAYS, 
  HYROX_PLANS,
  HyroxSession,
  getHyroxSessionForDay 
} from '@/lib/hyroxTemplates';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';

const DEFAULT_HYROX_PLAN: HyroxPlanKey = 'hyrox_lite_v1';
const HYROX_MODALITY: Modality = 'hyrox' as Modality;

export interface HyroxLog {
  id: string;
  user_id: string;
  session_date: string;
  plan_key: HyroxPlanKey;
  day_number: number;
  week_number: number;
  session_type?: string;
  strength_exercise?: string;
  strength_weight_lb?: number;
  strength_reps?: number;
  conditioning_name?: string;
  conditioning_score?: string;
  conditioning_type?: string;
  scale_option?: 'rx' | 'scaled' | 'limited';
  rpe?: number;
  notes?: string;
  // New performance tracking fields
  station_times?: Record<string, number>;
  running_splits?: number[];
  total_time_seconds?: number;
  avg_run_pace?: string;
  avg_station_time?: number;
  created_at: string;
}

interface UseHyroxDataReturn {
  hyroxPlanEnabled: boolean;
  planKey: HyroxPlanKey;
  hyroxDays: number[];
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  isLoading: boolean;
  
  // Session helpers
  isHyroxDay: (dayIndex: number) => boolean;
  getHyroxSessionForDay: (dayIndex: number) => HyroxSession | null;
  getSessionDayNumber: (dayIndex: number) => number | null;
  
  // Actions
  setHyroxPlanEnabled: (enabled: boolean) => Promise<void>;
  setHyroxPlanKey: (key: HyroxPlanKey) => Promise<void>;
  setHyroxDays: (days: number[]) => Promise<void>;
  markExplanationSeen: () => Promise<void>;
  
  // Logging
  logHyroxSession: (log: Omit<HyroxLog, 'id' | 'user_id' | 'created_at'> & { scheduled_session_id?: string }) => Promise<{ error: Error | null }>;
}

export function useHyroxData(): UseHyroxDataReturn {
  const { user } = useAuth();
  const { updateTrackSetting, isLoading, refetch } = useTrackSettings();
  
  // Local state synced from track_settings
  const [hyroxEnabled, setHyroxEnabled] = useState(false);
  const [planKey, setPlanKey] = useState<HyroxPlanKey>(DEFAULT_HYROX_PLAN);
  const [hyroxDays, setHyroxDaysState] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [hasSeenExplanation, setHasSeenExplanation] = useState(false);
  const [localLoading, setLocalLoading] = useState(true);

  // Fetch HYROX-specific settings
  const fetchHyroxSettings = useCallback(async () => {
    if (!supabase || !user) {
      setLocalLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('track_settings')
        .select('*')
        .eq('user_id', user.id)
        .eq('modality', 'hyrox')
        .maybeSingle();

      if (error) {
        console.error('Error fetching hyrox settings:', error);
      } else if (data) {
        setHyroxEnabled(data.enabled ?? false);
        setPlanKey((data.template_key as HyroxPlanKey) || DEFAULT_HYROX_PLAN);
        setHyroxDaysState(data.training_days || []);
        setStartDate(data.start_date || null);
      }
    } catch (err) {
      console.error('Error in fetchHyroxSettings:', err);
    } finally {
      setLocalLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHyroxSettings();
  }, [fetchHyroxSettings]);

  // Check localStorage for explanation seen status
  useEffect(() => {
    const seen = localStorage.getItem('hyrox_explanation_seen') === 'true';
    setHasSeenExplanation(seen);
  }, []);

  // Calculate current week number
  const currentWeekNumber = useMemo(() => {
    if (!startDate) return 1;
    const start = new Date(startDate);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const plan = HYROX_PLANS[planKey];
    const totalWeeks = plan?.weeks || 8;
    return Math.min(Math.max(1, Math.floor(diffDays / 7) + 1), totalWeeks);
  }, [startDate, planKey]);

  // Session mapping - which calendar days map to which session day numbers
  const dayToSessionMap = useMemo(() => {
    const map: Record<number, number> = {};
    hyroxDays.forEach((calendarDay, idx) => {
      map[calendarDay] = idx + 1; // Day 1, 2, 3, etc.
    });
    return map;
  }, [hyroxDays]);

  // Check if a calendar day is a HYROX day
  const isHyroxDay = useCallback((dayIndex: number): boolean => {
    return hyroxEnabled && hyroxDays.includes(dayIndex);
  }, [hyroxEnabled, hyroxDays]);

  // Get the session for a specific calendar day
  const getHyroxSessionForDayFn = useCallback((dayIndex: number): HyroxSession | null => {
    if (!isHyroxDay(dayIndex)) return null;
    const sessionDayNumber = dayToSessionMap[dayIndex];
    if (!sessionDayNumber) return null;
    return getHyroxSessionForDay(planKey, currentWeekNumber, sessionDayNumber - 1);
  }, [isHyroxDay, dayToSessionMap, planKey, currentWeekNumber]);

  // Get the session day number (1-5) for a calendar day
  const getSessionDayNumber = useCallback((dayIndex: number): number | null => {
    if (!isHyroxDay(dayIndex)) return null;
    return dayToSessionMap[dayIndex] || null;
  }, [isHyroxDay, dayToSessionMap]);

  // Actions
  const setHyroxPlanEnabled = useCallback(async (enabled: boolean) => {
    const { error } = await updateTrackSetting(HYROX_MODALITY, {
      enabled,
      template_key: planKey || DEFAULT_HYROX_PLAN,
      start_date: enabled && !startDate ? new Date().toISOString().split('T')[0] : startDate,
    });
    if (!error) {
      setHyroxEnabled(enabled);
      if (enabled && !startDate) {
        setStartDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [updateTrackSetting, planKey, startDate]);

  const setHyroxPlanKey = useCallback(async (key: HyroxPlanKey) => {
    const defaultDays = DEFAULT_HYROX_DAYS[key];
    const { error } = await updateTrackSetting(HYROX_MODALITY, {
      template_key: key,
      training_days: defaultDays,
      start_date: new Date().toISOString().split('T')[0],
    });
    if (!error) {
      setPlanKey(key);
      setHyroxDaysState(defaultDays);
      setStartDate(new Date().toISOString().split('T')[0]);
    }
  }, [updateTrackSetting]);

  const setHyroxDays = useCallback(async (days: number[]) => {
    const plan = HYROX_PLANS[planKey];
    const requiredDays = plan?.frequency || 5;
    const { error } = await updateTrackSetting(HYROX_MODALITY, {
      training_days: days,
      enabled: days.length === requiredDays ? true : hyroxEnabled,
    });
    if (!error) {
      setHyroxDaysState(days);
      if (days.length === requiredDays && !hyroxEnabled) {
        setHyroxEnabled(true);
      }
    }
  }, [updateTrackSetting, planKey, hyroxEnabled]);

  const markExplanationSeen = useCallback(async () => {
    localStorage.setItem('hyrox_explanation_seen', 'true');
    setHasSeenExplanation(true);
  }, []);

  // Logging function
  const logHyroxSession = useCallback(async (
    log: Omit<HyroxLog, 'id' | 'user_id' | 'created_at'> & { scheduled_session_id?: string }
  ): Promise<{ error: Error | null }> => {
    if (!supabase || !user) {
      return { error: new Error('Not authenticated') };
    }

    try {
      const { error } = await supabase
        .from('hyrox_logs')
        .insert({
          user_id: user.id,
          session_date: log.session_date,
          plan_key: log.plan_key,
          day_number: log.day_number,
          week_number: log.week_number,
          session_type: log.session_type,
          strength_exercise: log.strength_exercise,
          strength_weight_lb: log.strength_weight_lb,
          strength_reps: log.strength_reps,
          conditioning_name: log.conditioning_name,
          conditioning_score: log.conditioning_score,
          conditioning_type: log.conditioning_type,
          scale_option: log.scale_option,
          rpe: log.rpe,
          notes: log.notes,
          scheduled_session_id: log.scheduled_session_id,
          // Performance tracking fields
          station_times: log.station_times,
          running_splits: log.running_splits,
          total_time_seconds: log.total_time_seconds,
          avg_run_pace: log.avg_run_pace,
          avg_station_time: log.avg_station_time,
        });

      if (error) throw error;

      // Also insert into session_completions for Week view tracking
      if (log.scheduled_session_id) {
        await supabase
          .from('session_completions')
          .upsert({
            user_id: user.id,
            scheduled_session_id: log.scheduled_session_id,
            session_date: log.session_date,
            modality: 'hyrox',
            summary: {
              conditioning_score: log.conditioning_score,
              strength_weight_lb: log.strength_weight_lb,
              rpe: log.rpe,
              scale_option: log.scale_option,
              station_times: log.station_times,
              running_splits: log.running_splits,
              total_time_seconds: log.total_time_seconds,
              avg_run_pace: log.avg_run_pace,
              avg_station_time: log.avg_station_time,
            },
            completed_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id,scheduled_session_id',
          });
      }

      return { error: null };
    } catch (err) {
      console.error('Error logging hyrox session:', err);
      return { error: err as Error };
    }
  }, [user]);

  return {
    hyroxPlanEnabled: hyroxEnabled,
    planKey,
    hyroxDays,
    hasSeenExplanation,
    currentWeekNumber,
    isLoading: isLoading || localLoading,
    isHyroxDay,
    getHyroxSessionForDay: getHyroxSessionForDayFn,
    getSessionDayNumber,
    setHyroxPlanEnabled,
    setHyroxPlanKey,
    setHyroxDays,
    markExplanationSeen,
    logHyroxSession,
  };
}
