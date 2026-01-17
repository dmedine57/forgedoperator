/**
 * useHyroxData Hook
 * Manages HYROX plan settings from track_settings table.
 */

import { useState, useCallback, useEffect } from 'react';
import { useTrackSettings, Modality } from './useTrackSettings';
import { HyroxPlanKey, DEFAULT_HYROX_DAYS, HYROX_PLANS } from '@/lib/hyroxTemplates';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';

const DEFAULT_HYROX_PLAN: HyroxPlanKey = 'hyrox_lite_v1';
const HYROX_MODALITY: Modality = 'hyrox' as Modality;

interface UseHyroxDataReturn {
  hyroxPlanEnabled: boolean;
  planKey: HyroxPlanKey;
  hyroxDays: number[];
  hasSeenExplanation: boolean;
  currentWeekNumber: number;
  isLoading: boolean;
  setHyroxPlanEnabled: (enabled: boolean) => Promise<void>;
  setHyroxPlanKey: (key: HyroxPlanKey) => Promise<void>;
  setHyroxDays: (days: number[]) => Promise<void>;
  markExplanationSeen: () => Promise<void>;
}

export function useHyroxData(): UseHyroxDataReturn {
  const { user, profile } = useAuth();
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
  const currentWeekNumber = (() => {
    if (!startDate) return 1;
    const start = new Date(startDate);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const plan = HYROX_PLANS[planKey];
    const totalWeeks = plan?.weeks || 8;
    return Math.min(Math.max(1, Math.floor(diffDays / 7) + 1), totalWeeks);
  })();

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

  return {
    hyroxPlanEnabled: hyroxEnabled,
    planKey,
    hyroxDays,
    hasSeenExplanation,
    currentWeekNumber,
    isLoading: isLoading || localLoading,
    setHyroxPlanEnabled,
    setHyroxPlanKey,
    setHyroxDays,
    markExplanationSeen,
  };
}
