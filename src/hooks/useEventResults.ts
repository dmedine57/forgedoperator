import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface EventResult {
  id: string;
  event_key: string;
  total_time_seconds: number;
  swim_time_seconds: number | null;
  bike_time_seconds: number | null;
  run_time_seconds: number | null;
  notes: string | null;
  completed_at: string;
  created_at: string;
}

export function useEventResults() {
  const { user } = useAuth();
  const [results, setResults] = useState<EventResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('event_results')
      .select('*')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });
    
    if (!error && data) {
      setResults(data as unknown as EventResult[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const addResult = useCallback(async (params: {
    event_key: string;
    total_time_seconds: number;
    swim_time_seconds?: number | null;
    bike_time_seconds?: number | null;
    run_time_seconds?: number | null;
    notes?: string;
    completed_at: string;
  }) => {
    if (!supabase || !user) return false;
    const { error } = await supabase
      .from('event_results')
      .insert({
        user_id: user.id,
        event_key: params.event_key,
        total_time_seconds: params.total_time_seconds,
        swim_time_seconds: params.swim_time_seconds ?? null,
        bike_time_seconds: params.bike_time_seconds ?? null,
        run_time_seconds: params.run_time_seconds ?? null,
        notes: params.notes || null,
        completed_at: params.completed_at,
      } as any);
    
    if (!error) {
      await fetchResults();
      return true;
    }
    return false;
  }, [user, fetchResults]);

  const deleteResult = useCallback(async (id: string) => {
    if (!supabase || !user) return false;
    const { error } = await supabase
      .from('event_results')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (!error) {
      await fetchResults();
      return true;
    }
    return false;
  }, [user, fetchResults]);

  /** Get the best (fastest) result for a given event_key */
  const getBestResult = useCallback((eventKey: string): EventResult | null => {
    const eventResults = results.filter(r => r.event_key === eventKey);
    if (eventResults.length === 0) return null;
    return eventResults.reduce((best, r) => r.total_time_seconds < best.total_time_seconds ? r : best);
  }, [results]);

  /** Get all results for a given event_key, sorted by date descending */
  const getResultsForEvent = useCallback((eventKey: string): EventResult[] => {
    return results.filter(r => r.event_key === eventKey);
  }, [results]);

  return { results, loading, addResult, deleteResult, getBestResult, getResultsForEvent, fetchResults };
}
