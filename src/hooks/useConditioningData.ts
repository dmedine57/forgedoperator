import { useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { 
  ConditioningType, 
  getConditioningTypeForDay, 
  getNonLiftingDays,
  CONDITIONING_TEMPLATES 
} from '@/lib/conditioningTemplates';

export interface ConditioningLog {
  id: string;
  user_id: string;
  day_index: number;
  conditioning_type: ConditioningType;
  status: 'completed' | 'skipped';
  duration_minutes?: number;
  notes?: string;
  logged_at: string;
  week_start_date: string;
}

export function useConditioningData(trainingDays: number[]) {
  const { user } = useAuth();
  const [swappedTypes, setSwappedTypes] = useState<Record<number, ConditioningType>>({});

  const nonLiftingDays = getNonLiftingDays(trainingDays);

  /**
   * Get the conditioning type for a specific day (with swap override)
   */
  const getConditioningForDay = useCallback((dayIndex: number): ConditioningType | null => {
    if (!nonLiftingDays.includes(dayIndex)) return null;
    
    // Check if user swapped this day
    if (swappedTypes[dayIndex]) {
      return swappedTypes[dayIndex];
    }
    
    return getConditioningTypeForDay(nonLiftingDays, dayIndex);
  }, [nonLiftingDays, swappedTypes]);

  /**
   * Swap the conditioning type for a specific day (local only, doesn't persist)
   */
  const swapConditioningType = useCallback((dayIndex: number, newType: ConditioningType) => {
    setSwappedTypes(prev => ({
      ...prev,
      [dayIndex]: newType
    }));
  }, []);

  /**
   * Check if a day is a conditioning day
   */
  const isConditioningDay = useCallback((dayIndex: number): boolean => {
    return nonLiftingDays.includes(dayIndex);
  }, [nonLiftingDays]);

  /**
   * Get the current week's start date (Monday)
   */
  const getWeekStartDate = useCallback((): string => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return monday.toISOString().split('T')[0];
  }, []);

  /**
   * Log a conditioning mission (complete or skip)
   */
  const logConditioningMission = useCallback(async (
    dayIndex: number,
    conditioningType: ConditioningType,
    status: 'completed' | 'skipped',
    durationMinutes?: number,
    notes?: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!isSupabaseConfigured || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    const weekStartDate = getWeekStartDate();

    // Check for existing log this week for this day
    const { data: existing } = await supabase
      .from('conditioning_logs')
      .select('id')
      .eq('user_id', user.id)
      .eq('day_index', dayIndex)
      .eq('week_start_date', weekStartDate)
      .single();

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from('conditioning_logs')
        .update({
          conditioning_type: conditioningType,
          status,
          duration_minutes: durationMinutes || null,
          notes: notes || null,
          logged_at: new Date().toISOString()
        })
        .eq('id', existing.id);

      if (error) return { success: false, error: error.message };
    } else {
      // Insert new
      const { error } = await supabase
        .from('conditioning_logs')
        .insert({
          user_id: user.id,
          day_index: dayIndex,
          conditioning_type: conditioningType,
          status,
          duration_minutes: durationMinutes || null,
          notes: notes || null,
          week_start_date: weekStartDate
        });

      if (error) return { success: false, error: error.message };
    }

    return { success: true };
  }, [user, getWeekStartDate]);

  /**
   * Get conditioning log for a specific day this week
   */
  const getConditioningLogForDay = useCallback(async (dayIndex: number): Promise<ConditioningLog | null> => {
    if (!isSupabaseConfigured || !user) return null;

    const weekStartDate = getWeekStartDate();

    const { data } = await supabase
      .from('conditioning_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('day_index', dayIndex)
      .eq('week_start_date', weekStartDate)
      .single();

    return data as ConditioningLog | null;
  }, [user, getWeekStartDate]);

  return {
    nonLiftingDays,
    getConditioningForDay,
    swapConditioningType,
    isConditioningDay,
    logConditioningMission,
    getConditioningLogForDay,
    swappedTypes
  };
}
