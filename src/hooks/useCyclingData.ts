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
  CENTURY_PLAN_WEEKS,
  BIKE_PLANS,
} from '@/lib/cyclingTemplates';
import { emitPlanChange, onPlanChange } from '@/lib/planChangeEvent';

const STORAGE_KEY_BIKE_PLAN = 'bike_plan_settings';
const STORAGE_KEY_BIKE_LOGS = 'bike_logs';
const STORAGE_KEY_BIKE_PROGRESS = 'bike_progress';

export interface BikePlanSettings {
  enabled: boolean;
  planKey: BikePlanKey;
  bikeDays: number[]; // 2 or 3 days (Sun=0..Sat=6)
  daysPerWeek: 2 | 3;
  planStartDate?: string; // ISO date when plan started
  hasSeenExplanation: boolean;
}

const DEFAULT_SETTINGS: BikePlanSettings = {
  enabled: false,
  planKey: 'bike_base_2',
  bikeDays: [],
  daysPerWeek: 2,
  hasSeenExplanation: false,
};

export function useCyclingData() {
  // Helper to read from localStorage
  const readSettings = (): BikePlanSettings => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BIKE_PLAN);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  };

  const [settings, setSettings] = useState<BikePlanSettings>(readSettings);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BIKE_PLAN, JSON.stringify(settings));
  }, [settings]);

  // Helper: update state + persist synchronously (so plan change listeners read the latest)
  const updateSettings = useCallback((updater: (prev: BikePlanSettings) => BikePlanSettings) => {
    setSettings(prev => {
      const next = updater(prev);
      localStorage.setItem(STORAGE_KEY_BIKE_PLAN, JSON.stringify(next));
      return next;
    });
    emitPlanChange();
  }, []);

  // Re-read from localStorage when plan changes occur (e.g., from Profile page)
  useEffect(() => {
    const handleStorageChange = () => {
      setSettings(readSettings());
    };

    // Listen for storage events (cross-tab) and custom plan change events (same-tab)
    window.addEventListener('storage', handleStorageChange);
    const unsubscribe = onPlanChange(handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      unsubscribe();
    };
  }, []);

  /**
   * Get current week number in plan (1-indexed)
   */
  const getCurrentWeekNumber = useCallback((): number => {
    if (!settings.planStartDate) return 1;
    const start = new Date(settings.planStartDate);
    const now = new Date();
    const diffTime = now.getTime() - start.getTime();
    const diffWeeks = Math.floor(diffTime / (7 * 24 * 60 * 60 * 1000));
    return Math.max(1, Math.min(diffWeeks + 1, 12));
  }, [settings.planStartDate]);

  /**
   * Enable/disable bike plan
   */
  const setBikePlanEnabled = useCallback((enabled: boolean) => {
    updateSettings(prev => ({ ...prev, enabled }));
  }, [updateSettings]);

  /**
   * Set bike plan key (switching plans)
   */
  const setBikePlanKey = useCallback((planKey: BikePlanKey) => {
    updateSettings(prev => {
      const plan = BIKE_PLANS[planKey];
      const newDaysPerWeek = prev.daysPerWeek > plan.maxDays ? (plan.maxDays as 2 | 3) : prev.daysPerWeek;
      const newBikeDays = prev.bikeDays.slice(0, newDaysPerWeek);

      return {
        ...prev,
        planKey,
        daysPerWeek: newDaysPerWeek,
        bikeDays: newBikeDays,
        planStartDate: planKey !== 'bike_base_2' ? new Date().toISOString().split('T')[0] : undefined,
      };
    });
  }, [updateSettings]);

  /**
   * Set days per week (2 or 3)
   */
  const setDaysPerWeek = useCallback((daysPerWeek: 2 | 3) => {
    updateSettings(prev => {
      const newBikeDays = daysPerWeek < prev.bikeDays.length ? prev.bikeDays.slice(0, daysPerWeek) : prev.bikeDays;
      return { ...prev, daysPerWeek, bikeDays: newBikeDays };
    });
  }, [updateSettings]);

  /**
   * Set bike days
   */
  const setBikeDays = useCallback((bikeDays: number[]) => {
    updateSettings(prev => ({ ...prev, bikeDays }));
  }, [updateSettings]);

  /**
   * Mark explanation as seen
   */
  const markExplanationSeen = useCallback(() => {
    // No need to emit a plan change here; it doesn't affect the schedule.
    setSettings(prev => {
      const next = { ...prev, hasSeenExplanation: true };
      localStorage.setItem(STORAGE_KEY_BIKE_PLAN, JSON.stringify(next));
      return next;
    });
  }, []);

  /**
   * Check if a day is a bike day
   */
  const isBikeDay = useCallback((dayIndex: number): boolean => {
    return settings.enabled && settings.bikeDays.includes(dayIndex);
  }, [settings.enabled, settings.bikeDays]);

  /**
   * Get the bike session info for a specific day
   */
  const getBikeSessionForDayIndex = useCallback((dayIndex: number): {
    sessionType: BikeSessionType;
    prescription: WeeklyBikePrescription | null;
    weekNumber: number;
  } | null => {
    if (!settings.enabled) return null;
    
    const weekNumber = getCurrentWeekNumber();
    const result = getBikeSessionForEventPlan(
      settings.bikeDays,
      dayIndex,
      weekNumber,
      settings.planKey
    );
    
    if (!result) return null;
    return { ...result, weekNumber };
  }, [settings.enabled, settings.bikeDays, settings.planKey, getCurrentWeekNumber]);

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
    // Settings
    bikePlanEnabled: settings.enabled,
    bikePlanKey: settings.planKey,
    bikeDays: settings.bikeDays,
    daysPerWeek: settings.daysPerWeek,
    hasSeenExplanation: settings.hasSeenExplanation,
    planStartDate: settings.planStartDate,
    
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
