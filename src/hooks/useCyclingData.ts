import { useState, useCallback, useEffect } from 'react';
import {
  BikeSessionType,
  BikeProgress,
  BikeLog,
  BIKE_SESSION_ORDER,
  DEFAULT_BIKE_PROGRESS,
  calculateNextProgression,
  getBikeSessionForDay,
} from '@/lib/cyclingTemplates';

const STORAGE_KEY_BIKE_PLAN = 'bike_plan_settings';
const STORAGE_KEY_BIKE_LOGS = 'bike_logs';
const STORAGE_KEY_BIKE_PROGRESS = 'bike_progress';

export interface BikePlanSettings {
  enabled: boolean;
  bikeDays: number[]; // exactly 2 days (Sun=0..Sat=6)
  hasSeenExplanation: boolean;
}

const DEFAULT_SETTINGS: BikePlanSettings = {
  enabled: false,
  bikeDays: [],
  hasSeenExplanation: false,
};

export function useCyclingData() {
  // Load settings from localStorage
  const [settings, setSettings] = useState<BikePlanSettings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_BIKE_PLAN);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Persist settings to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BIKE_PLAN, JSON.stringify(settings));
  }, [settings]);

  /**
   * Enable/disable bike plan
   */
  const setBikePlanEnabled = useCallback((enabled: boolean) => {
    setSettings(prev => ({ ...prev, enabled }));
  }, []);

  /**
   * Set bike days (exactly 2)
   */
  const setBikeDays = useCallback((bikeDays: number[]) => {
    setSettings(prev => ({ ...prev, bikeDays }));
  }, []);

  /**
   * Mark explanation as seen
   */
  const markExplanationSeen = useCallback(() => {
    setSettings(prev => ({ ...prev, hasSeenExplanation: true }));
  }, []);

  /**
   * Check if a day is a bike day
   */
  const isBikeDay = useCallback((dayIndex: number): boolean => {
    return settings.enabled && settings.bikeDays.includes(dayIndex);
  }, [settings.enabled, settings.bikeDays]);

  /**
   * Get the bike session type for a specific day
   */
  const getBikeSessionForDayIndex = useCallback((dayIndex: number): BikeSessionType | null => {
    if (!settings.enabled) return null;
    return getBikeSessionForDay(settings.bikeDays, dayIndex);
  }, [settings.enabled, settings.bikeDays]);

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

      // Return default progress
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
    notes?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logId = `${today}-${sessionType}`;

      const newLog: BikeLog = {
        id: logId,
        session_date: today,
        session_type: sessionType,
        duration_min: durationMin,
        distance_mi: distanceMi,
        rpe,
        notes,
        created_at: new Date().toISOString(),
      };

      // Save log
      const existingLogs: BikeLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_BIKE_LOGS) || '[]'
      );
      const filteredLogs = existingLogs.filter(log => log.id !== logId);
      filteredLogs.push(newLog);
      localStorage.setItem(STORAGE_KEY_BIKE_LOGS, JSON.stringify(filteredLogs));

      // Update progress
      const currentProgress = getBikeProgress(sessionType);
      const nextValues = calculateNextProgression(sessionType, currentProgress);
      
      // Check if we should reset completions counter (progression happened)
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

      // Save progress
      const stored = localStorage.getItem(STORAGE_KEY_BIKE_PROGRESS);
      const progressMap: Record<string, BikeProgress> = stored ? JSON.parse(stored) : {};
      progressMap[sessionType] = updatedProgress;
      localStorage.setItem(STORAGE_KEY_BIKE_PROGRESS, JSON.stringify(progressMap));

      return { success: true };
    } catch (error) {
      console.error('Error logging bike session:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [getBikeProgress]);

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
    bikeDays: settings.bikeDays,
    hasSeenExplanation: settings.hasSeenExplanation,
    
    // Actions
    setBikePlanEnabled,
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
