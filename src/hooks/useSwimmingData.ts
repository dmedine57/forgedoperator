/**
 * useSwimmingData Hook
 * Provides swim session logging, plan settings, and day helpers.
 * Mirrors useCyclingData pattern using useTrackSettings.
 */

import { useState, useCallback } from 'react';
import {
  SwimSessionType,
  SwimPlanKey,
  SwimPlanPrescription,
  SwimLog,
  SWIM_PLANS,
  getSwimSessionForDay,
} from '@/lib/swimTemplates';
import { useTrackSettings } from './useTrackSettings';
import { useAuth } from './useAuth';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY_SWIM_EXPLANATION_SEEN = 'swim_explanation_seen';

export function useSwimmingData() {
  const { user } = useAuth();
  const {
    swimEnabled,
    swimTemplateKey,
    swimDays,
    swimStartDate,
    setSwimEnabled: setTrackSwimEnabled,
    setSwimTemplateKey: setTrackSwimTemplateKey,
    setSwimDays: setTrackSwimDays,
    updateTrackSetting,
    isLoading: trackLoading,
  } = useTrackSettings();

  const [hasSeenExplanation, setHasSeenExplanation] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SWIM_EXPLANATION_SEEN) === 'true';
    } catch {
      return false;
    }
  });

  const planKey = (swimTemplateKey || 'swim_1600_2d') as SwimPlanKey;
  const plan = SWIM_PLANS[planKey];
  const daysPerWeek = plan?.daysPerWeek || 2;

  const getCurrentWeekNumber = useCallback((): number => {
    if (!swimStartDate) return 1;
    const start = new Date(swimStartDate);
    const now = new Date();
    const diffTime = now.getTime() - start.getTime();
    const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
    return Math.max(1, Math.min(diffWeeks + 1, plan?.weeks || 8));
  }, [swimStartDate, plan]);

  const setSwimPlanEnabled = useCallback(async (enabled: boolean) => {
    await setTrackSwimEnabled(enabled);
  }, [setTrackSwimEnabled]);

  const setSwimPlanKey = useCallback(async (key: SwimPlanKey) => {
    const newPlan = SWIM_PLANS[key];
    await updateTrackSetting('swim', {
      template_key: key,
      days_per_week: newPlan.daysPerWeek,
      start_date: new Date().toISOString().split('T')[0],
    });
  }, [updateTrackSetting]);

  const setSwimDays = useCallback(async (days: number[]) => {
    await setTrackSwimDays(days);
  }, [setTrackSwimDays]);

  const markExplanationSeen = useCallback(() => {
    setHasSeenExplanation(true);
    localStorage.setItem(STORAGE_KEY_SWIM_EXPLANATION_SEEN, 'true');
  }, []);

  const isSwimDay = useCallback((dayIndex: number): boolean => {
    return swimEnabled && swimDays.includes(dayIndex);
  }, [swimEnabled, swimDays]);

  const getSwimSessionForDayIndex = useCallback((dayIndex: number): {
    sessionType: SwimSessionType;
    prescription: SwimPlanPrescription | null;
    weekNumber: number;
  } | null => {
    if (!swimEnabled) return null;
    const weekNumber = getCurrentWeekNumber();
    return getSwimSessionForDay(swimDays, dayIndex, weekNumber, planKey);
  }, [swimEnabled, swimDays, planKey, getCurrentWeekNumber]);

  const logSwimSession = useCallback(async (
    sessionType: SwimSessionType,
    durationMin?: number,
    distanceM?: number,
    rpe?: number,
    notes?: string,
    timeSeconds?: number,
    scheduledSessionId?: string,
    programInstanceId?: string,
    sessionDate?: string,
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const session_date = sessionDate || new Date().toISOString().split('T')[0];
      const weekNumber = getCurrentWeekNumber();

      const { error } = await supabase.from('swim_logs').insert({
        user_id: user.id,
        session_date,
        session_type: sessionType,
        duration_min: durationMin,
        distance_m: distanceM,
        time_seconds: timeSeconds,
        rpe,
        notes,
        week_number: weekNumber,
        plan_key: planKey,
        scheduled_session_id: scheduledSessionId || null,
        program_instance_id: programInstanceId || null,
      });

      if (error) {
        console.error('Error logging swim session:', error);
        return { success: false, error: error.message };
      }

      // Upsert session_completions if scheduled
      if (scheduledSessionId) {
        await supabase.from('session_completions').upsert({
          user_id: user.id,
          scheduled_session_id: scheduledSessionId,
          session_date,
          modality: 'swim',
          summary: { duration_min: durationMin, distance_m: distanceM, rpe, notes, session_type: sessionType },
          completed_at: new Date().toISOString(),
        }, { onConflict: 'user_id,scheduled_session_id' });
      }

      return { success: true };
    } catch (error) {
      console.error('Error logging swim session:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [user, planKey, getCurrentWeekNumber]);

  const getSwimLogForDate = useCallback(async (sessionDate: string, sessionType: SwimSessionType): Promise<SwimLog | null> => {
    if (!supabase || !user) return null;
    try {
      const { data, error } = await supabase
        .from('swim_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_date', sessionDate)
        .eq('session_type', sessionType)
        .maybeSingle();

      if (error || !data) return null;
      return data as unknown as SwimLog;
    } catch {
      return null;
    }
  }, [user]);

  return {
    swimPlanEnabled: swimEnabled,
    swimPlanKey: planKey,
    swimDays,
    daysPerWeek,
    hasSeenExplanation,
    planStartDate: swimStartDate,
    isLoading: trackLoading,
    currentWeekNumber: getCurrentWeekNumber(),

    setSwimPlanEnabled,
    setSwimPlanKey,
    setSwimDays,
    markExplanationSeen,

    isSwimDay,
    getSwimSessionForDayIndex,
    getSwimLogForDate,
    logSwimSession,
  };
}
