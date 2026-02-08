/**
 * useTrackSettings Hook
 * Authoritative source for track settings (run/bike) from Supabase track_settings table.
 * Replaces localStorage as source of truth for Run/Bike toggles.
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { emitPlanChange, onPlanChange } from '@/lib/planChangeEvent';

export type Modality = 'lift' | 'run' | 'bike' | 'crossfit' | 'hyrox' | 'rebuild' | 'swim';

export interface TrackSetting {
  id: string;
  user_id: string;
  modality: Modality;
  enabled: boolean;
  template_key: string | null;
  days_per_week: number | null;
  training_days: number[] | null;
  start_date: string | null;
  updated_at: string;
}

interface UseTrackSettingsReturn {
  // Run settings
  runEnabled: boolean;
  runTemplateKey: string | null;
  runDays: number[];
  runStartDate: string | null;
  
  // Bike settings
  bikeEnabled: boolean;
  bikeTemplateKey: string | null;
  bikeDays: number[];
  bikeDaysPerWeek: number;
  bikeStartDate: string | null;
  
  // Swim settings
  swimEnabled: boolean;
  swimTemplateKey: string | null;
  swimDays: number[];
  swimStartDate: string | null;
  
  // State
  isLoading: boolean;
  
  // Actions
  setRunEnabled: (enabled: boolean) => Promise<void>;
  setRunTemplateKey: (key: string) => Promise<void>;
  setRunDays: (days: number[]) => Promise<void>;
  
  setBikeEnabled: (enabled: boolean) => Promise<void>;
  setBikeTemplateKey: (key: string) => Promise<void>;
  setBikeDays: (days: number[]) => Promise<void>;
  setBikeDaysPerWeek: (count: number) => Promise<void>;
  
  setSwimEnabled: (enabled: boolean) => Promise<void>;
  setSwimTemplateKey: (key: string) => Promise<void>;
  setSwimDays: (days: number[]) => Promise<void>;
  
  // Full update for complex changes
  updateTrackSetting: (modality: Modality, updates: Partial<Omit<TrackSetting, 'id' | 'user_id' | 'modality' | 'updated_at'>>) => Promise<{ error: Error | null }>;
  
  // Refetch
  refetch: () => Promise<void>;
}

const DEFAULT_RUN_TEMPLATE = 'run_base_3';
const DEFAULT_BIKE_TEMPLATE = 'bike_base_2';
const DEFAULT_SWIM_TEMPLATE = 'swim_1600_2d';

export function useTrackSettings(): UseTrackSettingsReturn {
  const { user } = useAuth();
  const [settings, setSettings] = useState<TrackSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch settings from Supabase
  const fetchSettings = useCallback(async () => {
    if (!supabase || !user) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('track_settings')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching track_settings:', error);
      } else {
        setSettings(data || []);
      }
    } catch (err) {
      console.error('Error in fetchSettings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Initial fetch
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Listen for plan change events
  useEffect(() => {
    const unsubscribe = onPlanChange(() => {
      fetchSettings();
    });
    return unsubscribe;
  }, [fetchSettings]);

  // Helper to get setting for a modality
  const getSetting = useCallback((modality: Modality): TrackSetting | undefined => {
    return settings.find(s => s.modality === modality);
  }, [settings]);

  // Upsert a track setting
  const upsertSetting = useCallback(async (
    modality: Modality,
    updates: Partial<Omit<TrackSetting, 'id' | 'user_id' | 'modality' | 'updated_at'>>
  ): Promise<{ error: Error | null }> => {
    if (!supabase || !user) {
      return { error: new Error('Not authenticated') };
    }

    try {
      const existing = getSetting(modality);
      
      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('track_settings')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
        
        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('track_settings')
          .insert({
            user_id: user.id,
            modality,
            enabled: updates.enabled ?? false,
            template_key: updates.template_key ?? null,
            days_per_week: updates.days_per_week ?? null,
            training_days: updates.training_days ?? null,
            start_date: updates.start_date ?? null,
          });
        
        if (error) throw error;
      }

      // Optimistic update
      setSettings(prev => {
        const idx = prev.findIndex(s => s.modality === modality);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], ...updates, updated_at: new Date().toISOString() };
          return updated;
        }
        return [
          ...prev,
          {
            id: 'temp-' + modality,
            user_id: user.id,
            modality,
            enabled: updates.enabled ?? false,
            template_key: updates.template_key ?? null,
            days_per_week: updates.days_per_week ?? null,
            training_days: updates.training_days ?? null,
            start_date: updates.start_date ?? null,
            updated_at: new Date().toISOString(),
          },
        ];
      });

      emitPlanChange();
      return { error: null };
    } catch (err) {
      console.error('Error upserting track setting:', err);
      return { error: err as Error };
    }
  }, [user, getSetting]);

  // Run getters
  const runSetting = getSetting('run');
  const runEnabled = runSetting?.enabled ?? false;
  const runTemplateKey = runSetting?.template_key ?? DEFAULT_RUN_TEMPLATE;
  const runDays = runSetting?.training_days ?? [];
  const runStartDate = runSetting?.start_date ?? null;

  // Bike getters
  const bikeSetting = getSetting('bike');
  const bikeEnabled = bikeSetting?.enabled ?? false;
  const bikeTemplateKey = bikeSetting?.template_key ?? DEFAULT_BIKE_TEMPLATE;
  const bikeDays = bikeSetting?.training_days ?? [];
  const bikeDaysPerWeek = bikeSetting?.days_per_week ?? 2;
  const bikeStartDate = bikeSetting?.start_date ?? null;

  // Swim getters
  const swimSetting = getSetting('swim');
  const swimEnabled = swimSetting?.enabled ?? false;
  const swimTemplateKey = swimSetting?.template_key ?? DEFAULT_SWIM_TEMPLATE;
  const swimDays = swimSetting?.training_days ?? [];
  const swimStartDate = swimSetting?.start_date ?? null;

  // Run setters
  const setRunEnabled = useCallback(async (enabled: boolean) => {
    await upsertSetting('run', { 
      enabled,
      template_key: runTemplateKey || DEFAULT_RUN_TEMPLATE,
    });
  }, [upsertSetting, runTemplateKey]);

  const setRunTemplateKey = useCallback(async (key: string) => {
    await upsertSetting('run', { 
      template_key: key,
      start_date: new Date().toISOString().split('T')[0],
    });
  }, [upsertSetting]);

  const setRunDays = useCallback(async (days: number[]) => {
    await upsertSetting('run', { 
      training_days: days,
      enabled: days.length === 3 ? true : runEnabled,
    });
  }, [upsertSetting, runEnabled]);

  // Bike setters
  const setBikeEnabled = useCallback(async (enabled: boolean) => {
    await upsertSetting('bike', { 
      enabled,
      template_key: bikeTemplateKey || DEFAULT_BIKE_TEMPLATE,
    });
  }, [upsertSetting, bikeTemplateKey]);

  const setBikeTemplateKey = useCallback(async (key: string) => {
    // Determine default days per week based on plan
    const requiresThreeDays = key !== 'bike_base_2';
    await upsertSetting('bike', { 
      template_key: key,
      days_per_week: requiresThreeDays ? 3 : bikeDaysPerWeek,
      start_date: key !== 'bike_base_2' ? new Date().toISOString().split('T')[0] : null,
    });
  }, [upsertSetting, bikeDaysPerWeek]);

  const setBikeDays = useCallback(async (days: number[]) => {
    const requiredDays = bikeDaysPerWeek;
    await upsertSetting('bike', { 
      training_days: days,
      enabled: days.length === requiredDays ? true : bikeEnabled,
    });
  }, [upsertSetting, bikeDaysPerWeek, bikeEnabled]);

  const setBikeDaysPerWeek = useCallback(async (count: number) => {
    await upsertSetting('bike', { 
      days_per_week: count,
      // Trim days if needed
      training_days: bikeDays.slice(0, count),
    });
  }, [upsertSetting, bikeDays]);

  // Swim setters
  const setSwimEnabled = useCallback(async (enabled: boolean) => {
    await upsertSetting('swim', {
      enabled,
      template_key: swimTemplateKey || DEFAULT_SWIM_TEMPLATE,
    });
  }, [upsertSetting, swimTemplateKey]);

  const setSwimTemplateKey = useCallback(async (key: string) => {
    await upsertSetting('swim', {
      template_key: key,
      start_date: new Date().toISOString().split('T')[0],
    });
  }, [upsertSetting]);

  const setSwimDays = useCallback(async (days: number[]) => {
    await upsertSetting('swim', {
      training_days: days,
      enabled: true,
    });
  }, [upsertSetting]);

  return {
    // Run
    runEnabled,
    runTemplateKey,
    runDays,
    runStartDate,
    
    // Bike
    bikeEnabled,
    bikeTemplateKey,
    bikeDays,
    bikeDaysPerWeek,
    bikeStartDate,

    // Swim
    swimEnabled,
    swimTemplateKey,
    swimDays,
    swimStartDate,
    
    // State
    isLoading,
    
    // Actions
    setRunEnabled,
    setRunTemplateKey,
    setRunDays,
    setBikeEnabled,
    setBikeTemplateKey,
    setBikeDays,
    setBikeDaysPerWeek,
    setSwimEnabled,
    setSwimTemplateKey,
    setSwimDays,
    updateTrackSetting: upsertSetting,
    refetch: fetchSettings,
  };
}
