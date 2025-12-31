import { useState, useCallback, useEffect } from 'react';
import {
  RunSessionType,
  RunProgress,
  RunLog,
  RunPlanKey,
  RUN_SESSION_ORDER,
  DEFAULT_RUN_PROGRESS,
  calculateNextProgression,
  getRunSessionForDay,
  getPlanPrescription,
  RUN_PLANS,
  getAssessmentInfo,
} from '@/lib/runTemplates';
import { emitPlanChange, onPlanChange } from '@/lib/planChangeEvent';
import { useAuth } from './useAuth';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY_RUN_PLAN = 'run_plan_settings';
const STORAGE_KEY_RUN_LOGS = 'run_logs';
const STORAGE_KEY_RUN_PROGRESS = 'run_progress';

export interface RunPlanSettings {
  enabled: boolean;
  runDays: number[]; // exactly 3 days (Sun=0..Sat=6)
  hasSeenExplanation: boolean;
  planKey: RunPlanKey;
}

const DEFAULT_SETTINGS: RunPlanSettings = {
  enabled: false,
  runDays: [],
  hasSeenExplanation: false,
  planKey: 'run_base_3',
};

export function useRunningData() {
  const { user, profile } = useAuth();
  
  // Lift plan enabled from Supabase profile
  const [liftPlanEnabled, setLiftPlanEnabledState] = useState<boolean>(true);
  
  // Helper to read from localStorage
  const readSettings = (): RunPlanSettings => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_RUN_PLAN);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  };

  // Load settings from localStorage
  const [settings, setSettings] = useState<RunPlanSettings>(readSettings);

  // Sync lift plan enabled from profile
  useEffect(() => {
    if (profile) {
      setLiftPlanEnabledState(profile.lift_plan_enabled ?? true);
    }
  }, [profile]);

  // Persist settings to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_RUN_PLAN, JSON.stringify(settings));
  }, [settings]);

  // Helper: update state + persist synchronously (so plan change listeners read the latest)
  const updateSettings = useCallback((updater: (prev: RunPlanSettings) => RunPlanSettings) => {
    setSettings(prev => {
      const next = updater(prev);
      // Important: write immediately so other listeners (including same-tab) can read fresh state
      localStorage.setItem(STORAGE_KEY_RUN_PLAN, JSON.stringify(next));
      return next;
    });
    emitPlanChange();
  }, []);

  // Re-read from localStorage when plan changes occur (e.g., from Profile page)
  // Also refetch lift plan enabled state from Supabase
  useEffect(() => {
    const handleStorageChange = () => {
      setSettings(readSettings());
    };

    const handlePlanChange = async () => {
      setSettings(readSettings());

      // Refetch lift_plan_enabled from profile
      if (supabase && user) {
        const { data } = await supabase
          .from('profiles')
          .select('lift_plan_enabled')
          .eq('id', user.id)
          .maybeSingle();

        if (data) {
          setLiftPlanEnabledState(data.lift_plan_enabled ?? true);
        }
      }
    };

    // Listen for storage events (cross-tab) and custom plan change events (same-tab)
    window.addEventListener('storage', handleStorageChange);
    const unsubscribe = onPlanChange(handlePlanChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      unsubscribe();
    };
  }, [user]);

  /**
   * Enable/disable run plan
   */
  const setRunPlanEnabled = useCallback((enabled: boolean) => {
    updateSettings(prev => ({ ...prev, enabled }));
  }, [updateSettings]);

  /**
   * Set run days (exactly 3)
   */
  const setRunDays = useCallback((runDays: number[]) => {
    updateSettings(prev => ({ ...prev, runDays }));
  }, [updateSettings]);

  /**
   * Mark explanation as seen
   */
  const markExplanationSeen = useCallback(() => {
    // No need to emit a plan change here; it doesn't affect the schedule.
    setSettings(prev => {
      const next = { ...prev, hasSeenExplanation: true };
      localStorage.setItem(STORAGE_KEY_RUN_PLAN, JSON.stringify(next));
      return next;
    });
  }, []);

  /**
   * Set run plan key
   */
  const setRunPlanKey = useCallback((planKey: RunPlanKey) => {
    updateSettings(prev => ({ ...prev, planKey }));
  }, [updateSettings]);

  /**
   * Get current plan info
   */
  const getCurrentPlan = useCallback(() => {
    return RUN_PLANS[settings.planKey] || RUN_PLANS['run_base_3'];
  }, [settings.planKey]);

  /**
   * Get prescription for a session type based on current plan and week
   */
  const getPrescriptionForSession = useCallback((
    sessionType: RunSessionType,
    weekNumber: number
  ) => {
    return getPlanPrescription(settings.planKey, sessionType, weekNumber);
  }, [settings.planKey]);

  /**
   * Get assessment info for current week
   */
  const getAssessmentInfoForWeek = useCallback((weekNumber: number) => {
    return getAssessmentInfo(settings.planKey, weekNumber);
  }, [settings.planKey]);

  /**
   * Set lift plan enabled (saves to Supabase)
   */
  const setLiftPlanEnabled = useCallback(async (enabled: boolean) => {
    if (!supabase || !user) return;
    
    setLiftPlanEnabledState(enabled);
    
    await supabase
      .from('profiles')
      .update({ lift_plan_enabled: enabled, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    
    emitPlanChange();
  }, [user]);
  const isRunDay = useCallback((dayIndex: number): boolean => {
    return settings.enabled && settings.runDays.includes(dayIndex);
  }, [settings.enabled, settings.runDays]);

  /**
   * Get the run session type for a specific day
   */
  const getRunSessionForDayIndex = useCallback((dayIndex: number): RunSessionType | null => {
    if (!settings.enabled) return null;
    return getRunSessionForDay(settings.runDays, dayIndex);
  }, [settings.enabled, settings.runDays]);

  /**
   * Get run progress for a session type
   */
  const getRunProgress = useCallback((sessionType: RunSessionType): RunProgress => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_RUN_PROGRESS);
      const progressMap: Record<string, RunProgress> = stored ? JSON.parse(stored) : {};
      
      if (progressMap[sessionType]) {
        return progressMap[sessionType];
      }

      // Return default progress
      const defaults = DEFAULT_RUN_PROGRESS[sessionType];
      return {
        session_type: sessionType,
        suggested_duration_min: defaults.duration_min,
        suggested_reps: defaults.reps,
        completions_since_increase: 0,
        updated_at: new Date().toISOString(),
      };
    } catch {
      const defaults = DEFAULT_RUN_PROGRESS[sessionType];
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
   * Log a run session (including assessments)
   */
  const logRunSession = useCallback(async (
    sessionType: RunSessionType,
    durationMin?: number,
    distanceMi?: number,
    rpe?: number,
    notes?: string,
    timeSeconds?: number // For timed assessments
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logId = `${today}-${sessionType}`;

      const newLog: RunLog = {
        id: logId,
        session_date: today,
        session_type: sessionType,
        duration_min: durationMin,
        distance_mi: distanceMi,
        rpe,
        notes,
        time_seconds: timeSeconds,
        created_at: new Date().toISOString(),
      };

      // Save log
      const existingLogs: RunLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_RUN_LOGS) || '[]'
      );
      const filteredLogs = existingLogs.filter(log => log.id !== logId);
      filteredLogs.push(newLog);
      localStorage.setItem(STORAGE_KEY_RUN_LOGS, JSON.stringify(filteredLogs));

      // Update progress
      const currentProgress = getRunProgress(sessionType);
      const nextValues = calculateNextProgression(sessionType, currentProgress);
      
      // Check if we should reset completions counter (progression happened)
      const progressionHappened = 
        nextValues.suggested_duration_min > currentProgress.suggested_duration_min ||
        (nextValues.suggested_reps && nextValues.suggested_reps > (currentProgress.suggested_reps || 0));

      const updatedProgress: RunProgress = {
        session_type: sessionType,
        last_duration_min: durationMin,
        last_reps: sessionType === 'intervals' ? currentProgress.suggested_reps : undefined,
        suggested_duration_min: nextValues.suggested_duration_min,
        suggested_reps: nextValues.suggested_reps,
        completions_since_increase: progressionHappened ? 0 : currentProgress.completions_since_increase + 1,
        updated_at: new Date().toISOString(),
      };

      // Save progress
      const stored = localStorage.getItem(STORAGE_KEY_RUN_PROGRESS);
      const progressMap: Record<string, RunProgress> = stored ? JSON.parse(stored) : {};
      progressMap[sessionType] = updatedProgress;
      localStorage.setItem(STORAGE_KEY_RUN_PROGRESS, JSON.stringify(progressMap));

      return { success: true };
    } catch (error) {
      console.error('Error logging run session:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [getRunProgress]);

  /**
   * Get today's run log if exists
   */
  const getRunLogForToday = useCallback((sessionType: RunSessionType): RunLog | null => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const logId = `${today}-${sessionType}`;

      const logs: RunLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_RUN_LOGS) || '[]'
      );
      
      return logs.find(log => log.id === logId) || null;
    } catch {
      return null;
    }
  }, []);

  /**
   * Get run history for a session type
   */
  const getRunHistory = useCallback((sessionType: RunSessionType, limit: number = 5): RunLog[] => {
    try {
      const logs: RunLog[] = JSON.parse(
        localStorage.getItem(STORAGE_KEY_RUN_LOGS) || '[]'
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
    runPlanEnabled: settings.enabled,
    runDays: settings.runDays,
    hasSeenExplanation: settings.hasSeenExplanation,
    planKey: settings.planKey,
    liftPlanEnabled,
    
    // Actions
    setRunPlanEnabled,
    setRunDays,
    markExplanationSeen,
    setRunPlanKey,
    setLiftPlanEnabled,
    
    // Query helpers
    isRunDay,
    getRunSessionForDayIndex,
    getRunProgress,
    getRunLogForToday,
    getRunHistory,
    getCurrentPlan,
    getPrescriptionForSession,
    getAssessmentInfoForWeek,
    
    // Logging
    logRunSession,
  };
}
