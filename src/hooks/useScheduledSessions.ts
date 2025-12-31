/**
 * useScheduledSessions Hook
 * Fetches scheduled_sessions for the current week and provides lookup helpers.
 * Used for completion tracking across all modalities.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './useAuth';
import { startOfWeek, endOfWeek, format, parseISO, isEqual } from 'date-fns';

export interface ScheduledSession {
  id: string;
  user_id: string;
  program_instance_id: string;
  session_date: string;
  payload: {
    modality: string;
    session_type?: string;
    day_number?: number;
    week_number?: number;
    [key: string]: any;
  } | null;
  created_at: string;
}

interface UseScheduledSessionsReturn {
  sessions: ScheduledSession[];
  isLoading: boolean;
  
  // Helpers
  getSessionForDate: (date: Date, modality: string) => ScheduledSession | undefined;
  getSessionById: (id: string) => ScheduledSession | undefined;
  getCompletedSessionIds: () => Promise<Set<string>>;
  
  // Refetch
  refetch: () => Promise<void>;
}

export function useScheduledSessions(): UseScheduledSessionsReturn {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ScheduledSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    if (!supabase || !user) {
      setIsLoading(false);
      return;
    }

    try {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 0 });
      const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

      const { data, error } = await supabase
        .from('scheduled_sessions')
        .select('*')
        .eq('user_id', user.id)
        .gte('session_date', format(weekStart, 'yyyy-MM-dd'))
        .lte('session_date', format(weekEnd, 'yyyy-MM-dd'));

      if (error) {
        console.error('Error fetching scheduled_sessions:', error);
      } else {
        setSessions(data || []);
      }
    } catch (err) {
      console.error('Error in fetchSessions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Get session for a specific date and modality
  const getSessionForDate = useCallback((date: Date, modality: string): ScheduledSession | undefined => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return sessions.find(s => 
      s.session_date === dateStr && 
      s.payload?.modality === modality
    );
  }, [sessions]);

  // Get session by ID
  const getSessionById = useCallback((id: string): ScheduledSession | undefined => {
    return sessions.find(s => s.id === id);
  }, [sessions]);

  // Get completed session IDs from all log tables
  const getCompletedSessionIds = useCallback(async (): Promise<Set<string>> => {
    if (!supabase || !user) return new Set();

    const sessionIds = sessions.map(s => s.id);
    if (sessionIds.length === 0) return new Set();

    const completedIds = new Set<string>();

    try {
      // Query all four log tables in parallel
      const [runResult, bikeResult, crossfitResult, conditioningResult] = await Promise.all([
        supabase
          .from('run_logs')
          .select('scheduled_session_id')
          .eq('user_id', user.id)
          .in('scheduled_session_id', sessionIds)
          .not('scheduled_session_id', 'is', null),
        supabase
          .from('bike_logs')
          .select('scheduled_session_id')
          .eq('user_id', user.id)
          .in('scheduled_session_id', sessionIds)
          .not('scheduled_session_id', 'is', null),
        supabase
          .from('crossfit_logs')
          .select('scheduled_session_id')
          .eq('user_id', user.id)
          .in('scheduled_session_id', sessionIds)
          .not('scheduled_session_id', 'is', null),
        supabase
          .from('conditioning_logs')
          .select('scheduled_session_id')
          .eq('user_id', user.id)
          .in('scheduled_session_id', sessionIds)
          .not('scheduled_session_id', 'is', null),
      ]);

      // Collect all completed session IDs
      if (runResult.data) {
        runResult.data.forEach(log => {
          if (log.scheduled_session_id) completedIds.add(log.scheduled_session_id);
        });
      }
      if (bikeResult.data) {
        bikeResult.data.forEach(log => {
          if (log.scheduled_session_id) completedIds.add(log.scheduled_session_id);
        });
      }
      if (crossfitResult.data) {
        crossfitResult.data.forEach(log => {
          if (log.scheduled_session_id) completedIds.add(log.scheduled_session_id);
        });
      }
      if (conditioningResult.data) {
        conditioningResult.data.forEach(log => {
          if (log.scheduled_session_id) completedIds.add(log.scheduled_session_id);
        });
      }
    } catch (err) {
      console.error('Error fetching completed session IDs:', err);
    }

    return completedIds;
  }, [user, sessions]);

  return {
    sessions,
    isLoading,
    getSessionForDate,
    getSessionById,
    getCompletedSessionIds,
    refetch: fetchSessions,
  };
}
