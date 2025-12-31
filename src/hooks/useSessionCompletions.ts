/**
 * useSessionCompletions Hook
 * Unified completion tracking for all modalities (lift/run/bike/crossfit/conditioning).
 * Writes to session_completions table for consistent Week view completion indicators.
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { startOfWeek, endOfWeek, format } from 'date-fns';

export type CompletionModality = 'lift' | 'run' | 'bike' | 'crossfit' | 'conditioning';

export interface SessionCompletion {
  id: string;
  user_id: string;
  scheduled_session_id: string;
  session_date: string;
  modality: CompletionModality;
  summary: Record<string, any> | null;
  completed_at: string;
}

interface UseSessionCompletionsReturn {
  completions: SessionCompletion[];
  completedSessionIds: Set<string>;
  isLoading: boolean;
  
  // Helpers
  getCompletionForSession: (scheduledSessionId: string) => SessionCompletion | undefined;
  isSessionCompleted: (scheduledSessionId: string) => boolean;
  
  // Actions
  upsertCompletion: (params: {
    scheduledSessionId: string;
    sessionDate: string;
    modality: CompletionModality;
    summary?: Record<string, any>;
  }) => Promise<{ success: boolean; error?: string }>;
  
  // Refetch
  refetch: () => Promise<void>;
}

export function useSessionCompletions(): UseSessionCompletionsReturn {
  const { user } = useAuth();
  const [completions, setCompletions] = useState<SessionCompletion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCompletions = useCallback(async () => {
    if (!supabase || !user) {
      setIsLoading(false);
      return;
    }

    try {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

      const { data, error } = await supabase
        .from('session_completions')
        .select('*')
        .eq('user_id', user.id)
        .gte('session_date', format(weekStart, 'yyyy-MM-dd'))
        .lte('session_date', format(weekEnd, 'yyyy-MM-dd'));

      if (error) {
        console.error('Error fetching session_completions:', error);
      } else {
        setCompletions(data || []);
      }
    } catch (err) {
      console.error('Error in fetchCompletions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCompletions();
  }, [fetchCompletions]);

  // Build set of completed session IDs
  const completedSessionIds = new Set(completions.map(c => c.scheduled_session_id));

  // Get completion for a specific session
  const getCompletionForSession = useCallback((scheduledSessionId: string): SessionCompletion | undefined => {
    return completions.find(c => c.scheduled_session_id === scheduledSessionId);
  }, [completions]);

  // Check if a session is completed
  const isSessionCompleted = useCallback((scheduledSessionId: string): boolean => {
    return completedSessionIds.has(scheduledSessionId);
  }, [completedSessionIds]);

  // Upsert completion record
  const upsertCompletion = useCallback(async (params: {
    scheduledSessionId: string;
    sessionDate: string;
    modality: CompletionModality;
    summary?: Record<string, any>;
  }): Promise<{ success: boolean; error?: string }> => {
    if (!supabase || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const { error } = await supabase
        .from('session_completions')
        .upsert({
          user_id: user.id,
          scheduled_session_id: params.scheduledSessionId,
          session_date: params.sessionDate,
          modality: params.modality,
          summary: params.summary || null,
          completed_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,scheduled_session_id',
        });

      if (error) {
        console.error('Error upserting session completion:', error);
        return { success: false, error: error.message };
      }

      // Refetch to update local state
      await fetchCompletions();
      return { success: true };
    } catch (err) {
      console.error('Error in upsertCompletion:', err);
      return { success: false, error: 'Failed to save completion' };
    }
  }, [user, fetchCompletions]);

  return {
    completions,
    completedSessionIds,
    isLoading,
    getCompletionForSession,
    isSessionCompleted,
    upsertCompletion,
    refetch: fetchCompletions,
  };
}
