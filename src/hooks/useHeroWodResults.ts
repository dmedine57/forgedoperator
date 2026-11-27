import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

export interface HeroWodResult {
  id: string;
  user_id: string;
  wod_key: string;
  wod_name: string;
  completed_at: string;
  score_type: string;
  time_seconds: number | null;
  rounds: number | null;
  reps: number | null;
  scaled: string | null;
  notes: string | null;
  created_at: string;
}

export function useHeroWodResults() {
  const { user } = useAuth();
  const [results, setResults] = useState<HeroWodResult[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    if (!user || !supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('hero_wod_results')
      .select('*')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });
    if (!error && data) setResults(data as HeroWodResult[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const addResult = async (input: Omit<HeroWodResult, 'id' | 'user_id' | 'created_at'>) => {
    if (!user || !supabase) return false;
    const { error } = await supabase.from('hero_wod_results').insert({
      ...input,
      user_id: user.id,
    });
    if (error) return false;
    await fetchResults();
    return true;
  };

  const deleteResult = async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('hero_wod_results').delete().eq('id', id);
    if (error) return false;
    await fetchResults();
    return true;
  };

  const getResultsForWod = (key: string) =>
    results.filter((r) => r.wod_key === key);

  const getBestForWod = (key: string): HeroWodResult | null => {
    const list = getResultsForWod(key);
    if (list.length === 0) return null;
    const scoreType = list[0].score_type;
    if (scoreType === 'time') {
      return list.reduce((best, r) => {
        if (r.time_seconds == null) return best;
        if (!best || (best.time_seconds ?? Infinity) > r.time_seconds) return r;
        return best;
      }, null as HeroWodResult | null);
    }
    // rounds_reps or reps: higher is better
    return list.reduce((best, r) => {
      const score = (r.rounds ?? 0) * 1000 + (r.reps ?? 0);
      const bestScore = best ? (best.rounds ?? 0) * 1000 + (best.reps ?? 0) : -1;
      return score > bestScore ? r : best;
    }, null as HeroWodResult | null);
  };

  return { results, loading, addResult, deleteResult, getResultsForWod, getBestForWod };
}
