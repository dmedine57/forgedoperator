/**
 * Rebuild Data Hook
 * Manages Foundational Rebuild plan state using track_settings
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/lib/supabase';
import { emitPlanChange } from '@/lib/planChangeEvent';
import { DEFAULT_REBUILD_DAYS } from '@/lib/programTemplates';

export interface UseRebuildDataResult {
  // State
  rebuildPlanEnabled: boolean;
  rebuildDays: number[];
  currentWeekNumber: number;
  loading: boolean;
  hasSeenExplanation: boolean;
  
  // Day helpers
  isRebuildDay: (dayIndex: number) => boolean;
  
  // Actions
  setRebuildPlanEnabled: (enabled: boolean) => Promise<void>;
  setRebuildDays: (days: number[]) => Promise<void>;
  markExplanationSeen: () => Promise<void>;
}

export function useRebuildData(): UseRebuildDataResult {
  const { user } = useAuth();
  
  const [rebuildPlanEnabled, setRebuildPlanEnabledState] = useState<boolean>(false);
  const [rebuildDays, setRebuildDaysState] = useState<number[]>(DEFAULT_REBUILD_DAYS);
  const [hasSeenExplanation, setHasSeenExplanationState] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Calculate current week
  const currentWeekNumber = useMemo(() => {
    if (!startDate) return 1;
    const start = new Date(startDate);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  }, [startDate]);
  
  // Load from track_settings
  useEffect(() => {
    const loadSettings = async () => {
      if (!supabase || !user) {
        setLoading(false);
        return;
      }
      
      const { data } = await supabase
        .from('track_settings')
        .select('*')
        .eq('user_id', user.id)
        .eq('modality', 'rebuild')
        .maybeSingle();
      
      if (data) {
        setRebuildPlanEnabledState(data.enabled);
        setRebuildDaysState(data.training_days || DEFAULT_REBUILD_DAYS);
        setStartDate(data.start_date);
        // Check localStorage for explanation seen (not stored in DB)
        setHasSeenExplanationState(localStorage.getItem(`rebuild_explanation_seen_${user.id}`) === 'true');
      }
      
      setLoading(false);
    };
    
    loadSettings();
  }, [user]);
  
  // Check if a day is a Rebuild day
  const isRebuildDay = useCallback((dayIndex: number): boolean => {
    return rebuildPlanEnabled && rebuildDays.includes(dayIndex);
  }, [rebuildPlanEnabled, rebuildDays]);
  
  // Upsert track_settings helper
  const upsertTrackSettings = async (updates: Partial<{
    enabled: boolean;
    training_days: number[];
    start_date: string;
    template_key: string;
  }>) => {
    if (!supabase || !user) return { error: new Error('Not authenticated') };
    
    const { error } = await supabase
      .from('track_settings')
      .upsert({
        user_id: user.id,
        modality: 'rebuild',
        ...updates,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,modality',
      });
    
    return { error: error ? new Error(error.message) : null };
  };
  
  // Enable/disable Rebuild plan
  const setRebuildPlanEnabled = useCallback(async (enabled: boolean) => {
    setRebuildPlanEnabledState(enabled);
    
    const updates: Record<string, any> = { 
      enabled,
      template_key: 'rebuild_4',
    };
    
    // If enabling for the first time, set start date
    if (enabled && !startDate) {
      const newStartDate = new Date().toISOString().split('T')[0];
      updates.start_date = newStartDate;
      setStartDate(newStartDate);
    }
    
    await upsertTrackSettings(updates);
    emitPlanChange();
  }, [user, startDate]);
  
  // Change training days
  const setRebuildDays = useCallback(async (days: number[]) => {
    // Validate: must be exactly 4 days for Rebuild
    if (days.length !== 4) return;
    
    setRebuildDaysState(days);
    await upsertTrackSettings({ training_days: days });
    emitPlanChange();
  }, [user]);
  
  // Mark explanation as seen (stored in localStorage)
  const markExplanationSeen = useCallback(async () => {
    setHasSeenExplanationState(true);
    if (user) {
      localStorage.setItem(`rebuild_explanation_seen_${user.id}`, 'true');
    }
  }, [user]);
  
  return {
    rebuildPlanEnabled,
    rebuildDays,
    currentWeekNumber,
    loading,
    hasSeenExplanation,
    isRebuildDay,
    setRebuildPlanEnabled,
    setRebuildDays,
    markExplanationSeen,
  };
}
