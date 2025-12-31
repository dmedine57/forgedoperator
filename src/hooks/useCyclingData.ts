/**
 * useCyclingData Hook
 * Provides bike session logging, progress tracking, and prescription helpers.
 * Settings (enabled, template_key, days) now come from useTrackSettings (Supabase).
 */

import { useState, useCallback, useEffect } from 'react';
import {
  BikeSessionType,
  BikeProgress,
  BikeLog,
  BikePlanKey,
  WeeklyBikePrescription,
  DEFAULT_BIKE_PROGRESS,
  calculateNextProgression,
  getBikeSessionForEventPlan,
  BIKE_PLANS,
} from '@/lib/cyclingTemplates';
import { onPlanChange } from '@/lib/planChangeEvent';
import { useTrackSettings } from './useTrackSettings';

const STORAGE_KEY_BIKE_LOGS = 'bike_logs';
const STORAGE_KEY_BIKE_PROGRESS = 'bike_progress';
const STORAGE_KEY_BIKE_EXPLANATION_SEEN = 'bike_explanation_seen';

export interface BikePlanSettings {
  enabled: boolean;
  planKey: BikePlanKey;
  bikeDays: number[];
  daysPerWeek: 2 | 3;
  planStartDate?: string;
  hasSeenExplanation: boolean;
}

export function useCyclingData() {
  const {
    bikeEnabled,
    bikeTemplateKey,
    bikeDays,
    bikeDaysPerWeek,
    bikeStartDate,
    setBikeEnabled: setTrackBikeEnabled,
    setBikeTemplateKey: setTrackBikeTemplateKey,
    setBikeDays: setTrackBikeDays,
    setBikeDaysPerWeek: setTrackBikeDaysPerWeek,
    updateTrackSetting,
    isLoading: trackLoading,
  } = useTrackSettings();

  // Explanation seen stored in localStorage (UI-only state)
  const [hasSeenExplanation, setHasSeenExplanation] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_BIKE_EXPLANATION_SEEN) === 'true';
    } catch {
      return false;
    }
  });

  /**
   * Get current week number in plan (1-indexed)
   */
  const getCurrentWeekNumber = useCallback((): number => {
    if (!bikeStartDate) return 1;
    const start = new Date(bikeStartDate);
    const now = new Date();
    const diffTime = now.getTime() - start.getTime();
    const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
    return Math.max(1, Math.min(diffWeeks + 1, 12));
  }, [bikeStartDate]);

  /**
   * Enable/disable bike plan
   */
  const setBikePlanEnabled = useCallback(async (enabled: boolean) => {
    await setTrackBikeEnabled(enabled);
  }, [setTrackBikeEnabled]);

  /**
   * Set bike plan key (switching plans)
   */
  const setBikePlanKey = useCallback(async (planKey: BikePlanKey) => {
    const plan = BIKE_PLANS[planKey];
    const newDaysPerWeek = bikeDaysPerWeek > plan.maxDays ? plan.maxDays : bikeDaysPerWeek;
    const newBikeDays = bikeDays.slice(0, newDaysPerWeek);

    await updateTrackSetting('bike', {
      template_key: planKey,
      days_per_week: newDaysPerWeek,
      training_days: newBikeDays,
      start_date: planKey !== 'bike_base_2' ? new Date().toISOString().split('T')[0] : null,
    });
  }, [bikeDaysPerWeek, bikeDays, updateTrackSetting]);

  /**
   * Set days per week (2 or 3)
   */
  const setDaysPerWeek = useCallback(async (daysPerWeek: 2 | 3) => {
    const newBikeDays = daysPerWeek < bikeDays.length ? bikeDays.slice(0, daysPerWeek) : bikeDays;
    await updateTrackSetting('bike', { 
      days_per_week: daysPerWeek, 
      training_days: newBikeDays 
    });
  }, [bikeDays, updateTrackSetting]);

  /**
   * Set bike days
   */
  const setBikeDays = useCallback(async (days: number[]) => {
    await setTrackBikeDays(days);
  }, [setTrackBikeDays]);

  /**
   * Mark explanation as seen
   */
  const markExplanationSeen = useCallback(() => {
    setHasSeenExplanation(true);
    localStorage.setItem(STORAGE_KEY_BIKE_EXPLANATION_SEEN, 'true');
  }, []);

  /**
   * Check if a day is a bike day
   */
  const planKey = (bikeTemplateKey || 'bike_base_2') as BikePlanKey;
  
  const isBikeDay = useCallback((dayIndex: number): boolean => {
    return bikeEnabled && bikeDays.includes(dayIndex);
  }, [bikeEnabled, bikeDays]);

  /**
   * Get the bike session info for a specific day
   */
  const getBikeSessionForDayIndex = useCallback((dayIndex: number): {
    sessionType: BikeSessionType;
    prescription: WeeklyBikePrescription | null;
    weekNumber: number;
  } | null => {
    if (!bikeEnabled) return null;
    
    const weekNumber = getCurrentWeekNumber();
    const result = getBikeSessionForEventPlan(
      bikeDays,
      dayIndex,
      weekNumber,
      planKey
    );
    
    if (!result) return null;
    return { ...result, weekNumber };
  }, [bikeEnabled, bikeDays, planKey, getCurrentWeekNumber]);

  /**
   * Get bike progress for a session type
   */
  const getBikeProgress = useCallback((sessionType: BikeSessionType): BikeProgress => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BIKE_PROGRESS);
      const progressMap: Record<string, BikeProgress> = stored ? JSON.parse(stored) : {};
      
      if (progressMap[sessionType]) {
        return progressMap[sessionType];
      }

      const defaults = DEFAULT_BIKE_PROGRESS[sessionType];
      return {
        session_type: sessionType,
        suggested_duration_min: defaults.duration_min,
        suggested_reps: defaults.reps,
        completions_since_increase: 0,
        updated_at: new Date().toISOString(),
      };
    } catch {
      const defaults = DEFAULT_BIKE_PROGRESS[sessionType];
      return {
        session_type: sessionType,
        suggested_duration_min: defaults.duration_min,
        suggested_reps: defaults.reps,
        completions_since_increase: 0,
        updated_at: new Date().toISOString(),
      };
    }
  }, []);

  /**
   * Log a bike session
   */
  const logBikeSession = useCallback(async (
    sessionType: BikeSessionType,
    durationMin?: number,
    distanceMi?: number,
    rpe?: number,
    notes?: string,
    timeSeconds?: number
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logId = `${today}-${sessionType}`;
      const weekNumber = getCurrentWeekNumber();

      const newLog: BikeLog = {
        id: logId,
        session_date: today,
        session_type: sessionType,
        duration_min: durationMin,
        distance_mi: distanceMi,
        time_seconds: timeSeconds,
        rpe,
        notes,
        week_number: weekNumber,
        created_at: new Date().toISOString(),
      };

      // Save log
      const existingLogs: BikeLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_BIKE_LOGS) || '[]'
      );
      const filteredLogs = existingLogs.filter(log => log.id !== logId);
      filteredLogs.push(newLog);
      localStorage.setItem(STORAGE_KEY_BIKE_LOGS, JSON.stringify(filteredLogs));

      // Only update progress for regular session types (not TT/events)
      if (!['bike_tt_20min', 'bike_century_event'].includes(sessionType)) {
        const currentProgress = getBikeProgress(sessionType);
        const nextValues = calculateNextProgression(sessionType, currentProgress);
        
        const progressionHappened = 
          nextValues.suggested_duration_min > currentProgress.suggested_duration_min ||
          (nextValues.suggested_reps && nextValues.suggested_reps > (currentProgress.suggested_reps || 0));

        const updatedProgress: BikeProgress = {
          session_type: sessionType,
          last_duration_min: durationMin,
          last_reps: sessionType === 'intervals_ride' ? currentProgress.suggested_reps : undefined,
          suggested_duration_min: nextValues.suggested_duration_min,
          suggested_reps: nextValues.suggested_reps,
          completions_since_increase: progressionHappened ? 0 : currentProgress.completions_since_increase + 1,
          updated_at: new Date().toISOString(),
        };

        const stored = localStorage.getItem(STORAGE_KEY_BIKE_PROGRESS);
        const progressMap: Record<string, BikeProgress> = stored ? JSON.parse(stored) : {};
        progressMap[sessionType] = updatedProgress;
        localStorage.setItem(STORAGE_KEY_BIKE_PROGRESS, JSON.stringify(progressMap));
      }

      return { success: true };
    } catch (error) {
      console.error('Error logging bike session:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [getBikeProgress, getCurrentWeekNumber]);

  /**
   * Get today's bike log if exists
   */
  const getBikeLogForToday = useCallback((sessionType: BikeSessionType): BikeLog | null => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logId = `${today}-${sessionType}`;

      const logs: BikeLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_BIKE_LOGS) || '[]'
      );
      
      return logs.find(log => log.id === logId) || null;
    } catch {
      return null;
    }
  }, []);

  /**
   * Get bike history for a session type
   */
  const getBikeHistory = useCallback((sessionType: BikeSessionType, limit: number = 5): BikeLog[] => {
    try {
      const logs: BikeLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_BIKE_LOGS) || '[]'
      );
      
      return logs
        .filter(log => log.session_type === sessionType)
        .sort((a, b) => new Date(b.session_date).getTime() - new Date(a.session_date).getTime())
        .slice(0, limit);
    } catch {
      return [];
    }
  }, []);

  return {
    // Settings (from Supabase via useTrackSettings)
    bikePlanEnabled: bikeEnabled,
    bikePlanKey: planKey,
    bikeDays,
    daysPerWeek: (bikeDaysPerWeek || 2) as 2 | 3,
    hasSeenExplanation,
    planStartDate: bikeStartDate,
    isLoading: trackLoading,
    
    // Computed
    currentWeekNumber: getCurrentWeekNumber(),
    
    // Actions
    setBikePlanEnabled,
    setBikePlanKey,
    setDaysPerWeek,
    setBikeDays,
    markExplanationSeen,
    
    // Query helpers
    isBikeDay,
    getBikeSessionForDayIndex,
    getBikeProgress,
    getBikeLogForToday,
    getBikeHistory,
    
    // Logging
    logBikeSession,
  };
}
