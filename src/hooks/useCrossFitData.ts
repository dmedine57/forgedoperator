/**
 * CrossFit Data Hook
 * Manages CrossFit plan state, session mapping, and logging
 * SEPARATE from traditional lifting progression
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/lib/supabase';
import { 
  CrossFitPlanKey, 
  CROSSFIT_PLANS, 
  getCrossFitSession,
  mapCrossFitDaysToSessions,
  DEFAULT_CROSSFIT_DAYS,
  CrossFitSession 
} from '@/lib/crossfitTemplates';
import { emitPlanChange, onPlanChange } from '@/lib/planChangeEvent';

export interface CrossFitLog {
  id: string;
  user_id: string;
  session_date: string;
  plan_key: CrossFitPlanKey;
  day_number: number;
  week_number: number;
  // Strength logging
  strength_exercise?: string;
  strength_weight_lb?: number;
  strength_reps?: number;
  // Metcon logging
  metcon_name?: string;
  metcon_score?: string; // "4+12" for rounds+reps, "15:32" for time
  metcon_score_type?: string;
  scale_option?: 'rx' | 'scaled' | 'limited';
  // General
  rpe?: number;
  notes?: string;
  created_at: string;
}

export interface UseCrossFitDataResult {
  // State
  crossfitPlanEnabled: boolean;
  planKey: CrossFitPlanKey;
  crossfitDays: number[];
  currentWeekNumber: number;
  loading: boolean;
  hasSeenExplanation: boolean;
  
  // Session helpers
  isCrossFitDay: (dayIndex: number) => boolean;
  getCrossFitSessionForDay: (dayIndex: number) => CrossFitSession | null;
  getSessionDayNumber: (dayIndex: number) => number | null;
  
  // Actions
  setCrossFitPlanEnabled: (enabled: boolean) => Promise<void>;
  setCrossFitPlanKey: (key: CrossFitPlanKey) => Promise<void>;
  setCrossFitDays: (days: number[]) => Promise<void>;
  markExplanationSeen: () => Promise<void>;
  
  // Logging
  logCrossFitSession: (log: Omit<CrossFitLog, 'id' | 'user_id' | 'created_at'> & { scheduled_session_id?: string }) => Promise<{ error: Error | null }>;
  getSessionLogs: (dayNumber: number, limit?: number) => Promise<CrossFitLog[]>;
}

export function useCrossFitData(): UseCrossFitDataResult {
  const { user, profile } = useAuth();
  
  // Core state from profile
  const [crossfitPlanEnabled, setCrossfitPlanEnabledState] = useState<boolean>(false);
  const [planKey, setPlanKeyState] = useState<CrossFitPlanKey>('crossfit_base_camp_v1');
  const [crossfitDays, setCrossfitDaysState] = useState<number[]>(DEFAULT_CROSSFIT_DAYS);
  const [hasSeenExplanation, setHasSeenExplanationState] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  
  // Calculate current week based on when CrossFit was enabled (or default to 1)
  const [crossfitStartDate, setCrossfitStartDate] = useState<string | null>(null);
  
  const currentWeekNumber = useMemo(() => {
    if (!crossfitStartDate) return 1;
    const start = new Date(crossfitStartDate);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  }, [crossfitStartDate]);
  
  // Load profile data
  useEffect(() => {
    if (profile) {
      setCrossfitPlanEnabledState(profile.crossfit_plan_enabled || false);
      setPlanKeyState((profile.crossfit_plan_key as CrossFitPlanKey) || 'crossfit_base_camp_v1');
      setCrossfitDaysState(profile.crossfit_days || DEFAULT_CROSSFIT_DAYS);
      setHasSeenExplanationState(profile.crossfit_explanation_seen || false);
      setCrossfitStartDate(profile.crossfit_start_date || null);
      setLoading(false);
    }
  }, [profile]);
  
  // Session mapping for current week
  const sessionMap = useMemo(() => {
    if (!crossfitPlanEnabled) return new Map<number, CrossFitSession>();
    return mapCrossFitDaysToSessions(planKey, currentWeekNumber, crossfitDays);
  }, [crossfitPlanEnabled, planKey, currentWeekNumber, crossfitDays]);
  
  // Day-to-session-number mapping
  const dayToSessionNumber = useMemo(() => {
    const map = new Map<number, number>();
    const sortedDays = [...crossfitDays].sort((a, b) => a - b);
    sortedDays.forEach((day, idx) => {
      map.set(day, idx + 1); // 1-indexed day number
    });
    return map;
  }, [crossfitDays]);
  
  // Check if a day is a CrossFit day
  const isCrossFitDay = useCallback((dayIndex: number): boolean => {
    return crossfitPlanEnabled && crossfitDays.includes(dayIndex);
  }, [crossfitPlanEnabled, crossfitDays]);
  
  // Get session for a specific day
  const getCrossFitSessionForDay = useCallback((dayIndex: number): CrossFitSession | null => {
    if (!crossfitPlanEnabled) return null;
    return sessionMap.get(dayIndex) || null;
  }, [crossfitPlanEnabled, sessionMap]);
  
  // Get session day number for a day of week
  const getSessionDayNumber = useCallback((dayIndex: number): number | null => {
    if (!crossfitPlanEnabled) return null;
    return dayToSessionNumber.get(dayIndex) || null;
  }, [crossfitPlanEnabled, dayToSessionNumber]);
  
  // Update profile helper
  const updateProfile = async (updates: Record<string, any>) => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };
    
    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    
    return { error: error ? new Error(error.message) : null };
  };
  
  // Enable/disable CrossFit plan
  const setCrossFitPlanEnabled = useCallback(async (enabled: boolean) => {
    setCrossfitPlanEnabledState(enabled);
    const updates: Record<string, any> = { crossfit_plan_enabled: enabled };
    
    // If enabling for the first time, set start date
    if (enabled && !crossfitStartDate) {
      const startDate = new Date().toISOString().split('T')[0];
      updates.crossfit_start_date = startDate;
      setCrossfitStartDate(startDate);
    }
    
    await updateProfile(updates);
    emitPlanChange();
  }, [user, crossfitStartDate]);
  
  // Change plan key
  const setCrossFitPlanKey = useCallback(async (key: CrossFitPlanKey) => {
    setPlanKeyState(key);
    await updateProfile({ crossfit_plan_key: key });
    emitPlanChange();
  }, [user]);
  
  // Change training days
  const setCrossFitDays = useCallback(async (days: number[]) => {
    // Validate: must be exactly 4 days for CrossFit
    if (days.length !== 4) return;
    
    setCrossfitDaysState(days);
    await updateProfile({ crossfit_days: days });
    emitPlanChange();
  }, [user]);
  
  // Mark explanation as seen
  const markExplanationSeen = useCallback(async () => {
    setHasSeenExplanationState(true);
    await updateProfile({ crossfit_explanation_seen: true });
  }, [user]);
  
  // Log a CrossFit session
  // Also upserts to session_completions for unified tracking
  const logCrossFitSession = useCallback(async (
    log: Omit<CrossFitLog, 'id' | 'user_id' | 'created_at'> & { scheduled_session_id?: string }
  ): Promise<{ error: Error | null }> => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };
    
    const { error } = await supabase
      .from('crossfit_logs')
      .insert({
        ...log,
        user_id: user.id,
      });
    
    if (error) return { error: new Error(error.message) };

    // Upsert to session_completions if we have a scheduled_session_id
    if (log.scheduled_session_id) {
      await supabase
        .from('session_completions')
        .upsert({
          user_id: user.id,
          scheduled_session_id: log.scheduled_session_id,
          session_date: log.session_date,
          modality: 'crossfit',
          summary: {
            metcon_name: log.metcon_name,
            metcon_score: log.metcon_score,
            strength_weight_lb: log.strength_weight_lb,
            scale_option: log.scale_option,
            rpe: log.rpe,
            notes: log.notes,
          },
          completed_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,scheduled_session_id',
        });
    }
    
    return { error: null };
  }, [user]);
  
  // Get logs for a specific session day number
  const getSessionLogs = useCallback(async (
    dayNumber: number,
    limit: number = 5
  ): Promise<CrossFitLog[]> => {
    if (!supabase || !user) return [];
    
    const { data, error } = await supabase
      .from('crossfit_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('day_number', dayNumber)
      .order('session_date', { ascending: false })
      .limit(limit);
    
    if (error || !data) return [];
    return data as CrossFitLog[];
  }, [user]);
  
  return {
    crossfitPlanEnabled,
    planKey,
    crossfitDays,
    currentWeekNumber,
    loading,
    hasSeenExplanation,
    isCrossFitDay,
    getCrossFitSessionForDay,
    getSessionDayNumber,
    setCrossFitPlanEnabled,
    setCrossFitPlanKey,
    setCrossFitDays,
    markExplanationSeen,
    logCrossFitSession,
    getSessionLogs,
  };
}
