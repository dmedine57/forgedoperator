import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { 
  ConditioningType, 
  getConditioningTypeForDay, 
  getNonLiftingDays 
} from '@/lib/conditioningTemplates';

export interface ConditioningLog {
  id: string;
  user_id: string;
  session_date: string;
  conditioning_type: ConditioningType;
  status: 'completed' | 'skipped';
  duration_min?: number;
  modality?: string;
  rpe?: number;
  notes?: string;
  week_number?: number;
  program_instance_id?: string;
  scheduled_session_id?: string;
  created_at: string;
}

const STORAGE_KEY_SWAPS = 'conditioning_swaps';

export function useConditioningData(trainingDays: number[], crossfitDays: number[] = []) {
  const { user } = useAuth();
  
  // Non-conditioning days = lifting days + crossfit days (both are "strength" days)
  const occupiedDays = [...new Set([...trainingDays, ...crossfitDays])];
  const nonLiftingDays = getNonLiftingDays(occupiedDays);

  // Load swapped types from localStorage
  const [swappedTypes, setSwappedTypes] = useState<Record<string, ConditioningType>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SWAPS);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Persist swaps to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SWAPS, JSON.stringify(swappedTypes));
  }, [swappedTypes]);

  /**
   * Get the current week's start date (Sunday)
   */
  const getWeekStartDate = useCallback((): string => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - dayOfWeek);
    return sunday.toISOString().split('T')[0];
  }, []);

  /**
   * Check if a day is a conditioning day
   */
  const isConditioningDay = useCallback((dayIndex: number): boolean => {
    return nonLiftingDays.includes(dayIndex);
  }, [nonLiftingDays]);

  /**
   * Get the conditioning type for a specific day (with swap override)
   */
  const getConditioningForDay = useCallback((dayIndex: number): ConditioningType | null => {
    if (!nonLiftingDays.includes(dayIndex)) return null;
    
    const weekStart = getWeekStartDate();
    const swapKey = `${weekStart}-${dayIndex}`;
    
    if (swappedTypes[swapKey]) {
      return swappedTypes[swapKey];
    }
    
    return getConditioningTypeForDay(nonLiftingDays, dayIndex);
  }, [nonLiftingDays, swappedTypes, getWeekStartDate]);

  /**
   * Swap the conditioning type for a specific day (persists to localStorage per week)
   */
  const swapConditioningType = useCallback((dayIndex: number, newType: ConditioningType) => {
    const weekStart = getWeekStartDate();
    const swapKey = `${weekStart}-${dayIndex}`;
    setSwappedTypes(prev => ({ ...prev, [swapKey]: newType }));
  }, [getWeekStartDate]);

  /**
   * Log a conditioning mission to Supabase
   * Also upserts to session_completions for unified tracking
   */
  const logConditioningMission = useCallback(async (
    dayIndex: number,
    conditioningType: ConditioningType,
    status: 'completed' | 'skipped',
    options?: {
      durationMinutes?: number;
      modality?: string;
      rpe?: number;
      notes?: string;
      scheduledSessionId?: string;
    }
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const sessionDate = new Date().toISOString().split('T')[0];

      const { error } = await supabase
        .from('conditioning_logs')
        .insert({
          user_id: user.id,
          session_date: sessionDate,
          conditioning_type: conditioningType,
          status,
          duration_min: options?.durationMinutes,
          modality: options?.modality,
          rpe: options?.rpe,
          notes: options?.notes,
          scheduled_session_id: options?.scheduledSessionId,
        });

      if (error) {
        console.error('Error logging conditioning:', error);
        return { success: false, error: error.message };
      }

      // Upsert to session_completions if we have a scheduled_session_id
      if (options?.scheduledSessionId) {
        await supabase
          .from('session_completions')
          .upsert({
            user_id: user.id,
            scheduled_session_id: options.scheduledSessionId,
            session_date: sessionDate,
            modality: 'conditioning',
            summary: {
              conditioning_type: conditioningType,
              status,
              duration_min: options?.durationMinutes,
              modality: options?.modality,
              rpe: options?.rpe,
              notes: options?.notes,
            },
            completed_at: new Date().toISOString(),
          }, {
            onConflict: 'user_id,scheduled_session_id',
          });
      }

      return { success: true };
    } catch (error) {
      console.error('Error logging conditioning mission:', error);
      return { success: false, error: 'Failed to save log' };
    }
  }, [user]);

  /**
   * Get conditioning log for a specific date
   */
  const getConditioningLogForDate = useCallback(async (date: Date): Promise<ConditioningLog | null> => {
    if (!supabase || !user) return null;

    try {
      const dateStr = date.toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('conditioning_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('session_date', dateStr)
        .maybeSingle();

      if (error) {
        console.error('Error fetching conditioning log:', error);
        return null;
      }

      return data as ConditioningLog | null;
    } catch {
      return null;
    }
  }, [user]);

  return {
    nonLiftingDays,
    getConditioningForDay,
    swapConditioningType,
    isConditioningDay,
    logConditioningMission,
    getConditioningLogForDate,
    swappedTypes
  };
}
