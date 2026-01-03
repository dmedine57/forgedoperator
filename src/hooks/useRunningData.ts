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
   * Log a run session to Supabase (including assessments)
   * Also upserts to session_completions for unified tracking
   */
  const logRunSession = useCallback(async (
    sessionType: RunSessionType,
    durationMin?: number,
    distanceMi?: number,
    rpe?: number,
    notes?: string,
    timeSeconds?: number,
    scheduledSessionId?: string,
    programInstanceId?: string,
    sessionDate?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const session_date = sessionDate || new Date().toISOString().split('T')[0];

      // Insert log to Supabase
      const { error } = await supabase
        .from('run_logs')
        .insert({
          user_id: user.id,
          session_date,
          session_type: sessionType,
          duration_min: durationMin,
          distance_mi: distanceMi,
          rpe,
          notes,
          time_seconds: timeSeconds,
          plan_key: planKey,
          scheduled_session_id: scheduledSessionId || null,
          program_instance_id: programInstanceId || null,
        });

      if (error) {
        console.error('Error logging run session:', error);
        return { success: false, error: error.message };
      }

      // Upsert to session_completions if we have a scheduled_session_id
      if (scheduledSessionId) {
        await supabase
          .from('session_completions')
          .upsert({
            user_id: user.id,
            scheduled_session_id: scheduledSessionId,
            session_date,
            modality: 'run',
            summary: {
              duration_min: durationMin,
              distance_mi: distanceMi,
              rpe,
              notes,
              session_type: sessionType,
            },
            completed_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id,scheduled_session_id',
          });
      }

      // Update progress (still use localStorage for now)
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
  }, [user, planKey, getRunProgress]);

  /**
   * Get today's run log if exists (from Supabase)
   */
  const getRunLogForToday = useCallback(async (sessionType: RunSessionType): Promise<RunLog | null> => {
    if (!supabase || !user) return null;

    try {
      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('run_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_date', today)
        .eq('session_type', sessionType)
        .maybeSingle();
      
      if (error || !data) return null;
      
      return {
        id: data.id,
        session_date: data.session_date,
        session_type: data.session_type as RunSessionType,
        duration_min: data.duration_min,
        distance_mi: data.distance_mi,
        rpe: data.rpe,
        notes: data.notes,
        time_seconds: data.time_seconds,
        created_at: data.created_at,
      };
    } catch {
      return null;
    }
  }, [user]);

  /**
   * Get run history for a session type (from Supabase)
   */
  const getRunHistory = useCallback(async (sessionType: RunSessionType, limit: number = 5): Promise<RunLog[]> => {
    if (!supabase || !user) return [];

    try {
      const { data, error } = await supabase
        .from('run_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_type', sessionType)
        .order('session_date', { ascending: false })
        .limit(limit);
      
      if (error || !data) return [];
      
      return data.map(log => ({
        id: log.id,
        session_date: log.session_date,
        session_type: log.session_type as RunSessionType,
        duration_min: log.duration_min,
        distance_mi: log.distance_mi,
        rpe: log.rpe,
        notes: log.notes,
        time_seconds: log.time_seconds,
        created_at: log.created_at,
      }));
    } catch {
      return [];
    }
  }, [user]);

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
