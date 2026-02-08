/**
 * useSessionCompletions Hook
 * Unified completion tracking for all modalities (run/bike/crossfit/conditioning).
 * Queries individual log tables to determine which sessions are completed for the week.
 * Returns completion status keyed by "modality|yyyy-MM-dd" for Week view indicators.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { startOfWeek, endOfWeek, format } from 'date-fns';

export type CompletionModality = 'lift' | 'run' | 'bike' | 'crossfit' | 'conditioning' | 'rebuild' | 'hyrox' | 'swim';

export interface CompletionInfo {
  modality: CompletionModality;
  session_date: string;
  summary?: Record<string, any>;
}

interface UseSessionCompletionsReturn {
  completions: CompletionInfo[];
  completedSessionIds: Set<string>; // For backward compatibility (now keyed by modality|date)
  isLoading: boolean;
  
  // Helpers
  isDateCompleted: (date: Date, modality: CompletionModality) => boolean;
  getCompletionForDate: (date: Date, modality: CompletionModality) => CompletionInfo | undefined;
  
  // Legacy helpers (for backward compatibility)
  getCompletionForSession: (scheduledSessionId: string) => CompletionInfo | undefined;
  isSessionCompleted: (scheduledSessionId: string) => boolean;
  
  // Refetch
  refetch: () => Promise<void>;
}

export function useSessionCompletions(): UseSessionCompletionsReturn {
  const { user } = useAuth();
  const [completions, setCompletions] = useState<CompletionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCompletions = useCallback(async () => {
    if (!supabase || !user) {
      // Important: clear prior user's state to avoid cross-account bleed in the UI.
      setCompletions([]);
      setIsLoading(false);
      return;
    }

    try {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(today, { weekStartsOn: 0 });
      const startStr = format(weekStart, 'yyyy-MM-dd');
      const endStr = format(weekEnd, 'yyyy-MM-dd');

      // Query all log tables in parallel for this week
      const [runResult, bikeResult, crossfitResult, conditioningResult, rebuildResult, hyroxResult, swimResult] = await Promise.all([
        supabase
          .from('run_logs')
          .select('session_date, session_type, duration_min, distance_mi, rpe, notes')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        supabase
          .from('bike_logs')
          .select('session_date, session_type, duration_min, distance_mi, rpe, notes')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        supabase
          .from('crossfit_logs')
          .select('session_date, day_number, week_number, scale_option, metcon_score, rpe, notes')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        supabase
          .from('conditioning_logs')
          .select('session_date, conditioning_type, duration_min, rpe, notes, status')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        // Rebuild uses strength_logs with program_key = 'rebuild_4'
        supabase
          .from('strength_logs')
          .select('session_date, day_index, rpe, notes')
          .eq('user_id', user.id)
          .eq('program_key', 'rebuild_4')
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        // HYROX logs
        supabase
          .from('hyrox_logs')
          .select('session_date, day_number, week_number, scale_option, conditioning_score, rpe, notes')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
        // Swim logs
        supabase
          .from('swim_logs')
          .select('session_date, session_type, duration_min, distance_m, rpe, notes')
          .eq('user_id', user.id)
          .gte('session_date', startStr)
          .lte('session_date', endStr),
      ]);

      const allCompletions: CompletionInfo[] = [];

      // Process run logs
      if (runResult.data) {
        // Group by date - only need one completion per date
        const runDates = new Set<string>();
        runResult.data.forEach(log => {
          if (!runDates.has(log.session_date)) {
            runDates.add(log.session_date);
            allCompletions.push({
              modality: 'run',
              session_date: log.session_date,
              summary: {
                session_type: log.session_type,
                duration_min: log.duration_min,
                distance_mi: log.distance_mi,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      // Process bike logs
      if (bikeResult.data) {
        const bikeDates = new Set<string>();
        bikeResult.data.forEach(log => {
          if (!bikeDates.has(log.session_date)) {
            bikeDates.add(log.session_date);
            allCompletions.push({
              modality: 'bike',
              session_date: log.session_date,
              summary: {
                session_type: log.session_type,
                duration_min: log.duration_min,
                distance_mi: log.distance_mi,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      // Process crossfit logs
      if (crossfitResult.data) {
        const crossfitDates = new Set<string>();
        crossfitResult.data.forEach(log => {
          if (!crossfitDates.has(log.session_date)) {
            crossfitDates.add(log.session_date);
            allCompletions.push({
              modality: 'crossfit',
              session_date: log.session_date,
              summary: {
                day_number: log.day_number,
                week_number: log.week_number,
                scale_option: log.scale_option,
                metcon_score: log.metcon_score,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      // Process conditioning logs
      if (conditioningResult.data) {
        const conditioningDates = new Set<string>();
        conditioningResult.data.forEach(log => {
          if (!conditioningDates.has(log.session_date)) {
            conditioningDates.add(log.session_date);
            allCompletions.push({
              modality: 'conditioning',
              session_date: log.session_date,
              summary: {
                conditioning_type: log.conditioning_type,
                duration_min: log.duration_min,
                rpe: log.rpe,
                notes: log.notes,
                status: log.status,
              },
            });
          }
        });
      }

      // Process rebuild logs (from strength_logs with program_key = 'rebuild_4')
      if (rebuildResult.data) {
        const rebuildDates = new Set<string>();
        rebuildResult.data.forEach(log => {
          if (!rebuildDates.has(log.session_date)) {
            rebuildDates.add(log.session_date);
            allCompletions.push({
              modality: 'rebuild',
              session_date: log.session_date,
              summary: {
                day_index: log.day_index,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      // Process hyrox logs
      if (hyroxResult.data) {
        const hyroxDates = new Set<string>();
        hyroxResult.data.forEach(log => {
          if (!hyroxDates.has(log.session_date)) {
            hyroxDates.add(log.session_date);
            allCompletions.push({
              modality: 'hyrox',
              session_date: log.session_date,
              summary: {
                day_number: log.day_number,
                week_number: log.week_number,
                scale_option: log.scale_option,
                conditioning_score: log.conditioning_score,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      // Process swim logs
      if (swimResult.data) {
        const swimDates = new Set<string>();
        swimResult.data.forEach(log => {
          if (!swimDates.has(log.session_date)) {
            swimDates.add(log.session_date);
            allCompletions.push({
              modality: 'swim',
              session_date: log.session_date,
              summary: {
                session_type: log.session_type,
                duration_min: log.duration_min,
                distance_m: log.distance_m,
                rpe: log.rpe,
                notes: log.notes,
              },
            });
          }
        });
      }

      setCompletions(allCompletions);
    } catch (err) {
      console.error('Error in fetchCompletions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCompletions();
  }, [fetchCompletions]);

  // Build set of completed keys (modality|date)
  const completedSessionIds = useMemo(() => {
    return new Set(completions.map(c => `${c.modality}|${c.session_date}`));
  }, [completions]);

  // Check if a date+modality combo is completed
  const isDateCompleted = useCallback((date: Date, modality: CompletionModality): boolean => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return completedSessionIds.has(`${modality}|${dateStr}`);
  }, [completedSessionIds]);

  // Get completion info for a date+modality combo
  const getCompletionForDate = useCallback((date: Date, modality: CompletionModality): CompletionInfo | undefined => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return completions.find(c => c.modality === modality && c.session_date === dateStr);
  }, [completions]);

  // Legacy helpers (for backward compat - these now use date-based lookup)
  const getCompletionForSession = useCallback((scheduledSessionId: string): CompletionInfo | undefined => {
    // This is now a stub - scheduled_session_id is no longer primary
    return undefined;
  }, []);

  const isSessionCompleted = useCallback((scheduledSessionId: string): boolean => {
    // This is now a stub
    return false;
  }, []);

  return {
    completions,
    completedSessionIds,
    isLoading,
    isDateCompleted,
    getCompletionForDate,
    getCompletionForSession,
    isSessionCompleted,
    refetch: fetchCompletions,
  };
}
