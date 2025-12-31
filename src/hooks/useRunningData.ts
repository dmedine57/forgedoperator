/**
 * useRunningData Hook
 * Provides run session logging, progress tracking, and prescription helpers.
 * Settings (enabled, template_key, days) now come from useTrackSettings (Supabase).
 */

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
import { useTrackSettings } from './useTrackSettings';

const STORAGE_KEY_RUN_LOGS = 'run_logs';
const STORAGE_KEY_RUN_PROGRESS = 'run_progress';
const STORAGE_KEY_RUN_EXPLANATION_SEEN = 'run_explanation_seen';

export interface RunPlanSettings {
  enabled: boolean;
  runDays: number[];
  hasSeenExplanation: boolean;
  planKey: RunPlanKey;
}

export function useRunningData() {
  const { user, profile } = useAuth();
  const {
    runEnabled,
    runTemplateKey,
    runDays,
    setRunEnabled: setTrackRunEnabled,
    setRunTemplateKey: setTrackRunTemplateKey,
    setRunDays: setTrackRunDays,
    isLoading: trackLoading,
  } = useTrackSettings();
  
  // Lift plan enabled from Supabase profile
  const [liftPlanEnabled, setLiftPlanEnabledState] = useState<boolean>(true);
  
  // Explanation seen stored in localStorage (UI-only state)
  const [hasSeenExplanation, setHasSeenExplanation] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_RUN_EXPLANATION_SEEN) === 'true';
    } catch {
      return false;
    }
  });

  // Sync lift plan enabled from profile
  useEffect(() => {
    if (profile) {
      setLiftPlanEnabledState(profile.lift_plan_enabled ?? true);
    }
  }, [profile]);

  // Re-fetch lift_plan_enabled on plan change events
  useEffect(() => {
    const handlePlanChange = async () => {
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

    const unsubscribe = onPlanChange(handlePlanChange);
    return unsubscribe;
  }, [user]);

  /**
   * Enable/disable run plan
   */
  const setRunPlanEnabled = useCallback(async (enabled: boolean) => {
    await setTrackRunEnabled(enabled);
  }, [setTrackRunEnabled]);

  /**
   * Set run days (exactly 3)
   */
  const setRunDaysHandler = useCallback(async (days: number[]) => {
    await setTrackRunDays(days);
  }, [setTrackRunDays]);

  /**
   * Mark explanation as seen
   */
  const markExplanationSeen = useCallback(() => {
    setHasSeenExplanation(true);
    localStorage.setItem(STORAGE_KEY_RUN_EXPLANATION_SEEN, 'true');
  }, []);

  /**
   * Set run plan key
   */
  const setRunPlanKey = useCallback(async (planKey: RunPlanKey) => {
    await setTrackRunTemplateKey(planKey);
  }, [setTrackRunTemplateKey]);

  /**
   * Get current plan info
   */
  const planKey = (runTemplateKey || 'run_base_3') as RunPlanKey;
  
  const getCurrentPlan = useCallback(() => {
    return RUN_PLANS[planKey] || RUN_PLANS['run_base_3'];
  }, [planKey]);

  /**
   * Get prescription for a session type based on current plan and week
   */
  const getPrescriptionForSession = useCallback((
    sessionType: RunSessionType,
    weekNumber: number
  ) => {
    return getPlanPrescription(planKey, sessionType, weekNumber);
  }, [planKey]);

  /**
   * Get assessment info for current week
   */
  const getAssessmentInfoForWeek = useCallback((weekNumber: number) => {
    return getAssessmentInfo(planKey, weekNumber);
  }, [planKey]);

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
    return runEnabled && runDays.includes(dayIndex);
  }, [runEnabled, runDays]);

  /**
   * Get the run session type for a specific day
   */
  const getRunSessionForDayIndex = useCallback((dayIndex: number): RunSessionType | null => {
    if (!runEnabled) return null;
    return getRunSessionForDay(runDays, dayIndex);
  }, [runEnabled, runDays]);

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
    timeSeconds?: number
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
    // Settings (from Supabase via useTrackSettings)
    runPlanEnabled: runEnabled,
    runDays,
    hasSeenExplanation,
    planKey,
    liftPlanEnabled,
    isLoading: trackLoading,
    
    // Actions
    setRunPlanEnabled,
    setRunDays: setRunDaysHandler,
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
