import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { isNativeApp, openWebsitePage } from '@/lib/platform';

export interface MacroProfile {
  user_id: string;
  age: number | null;
  sex: string | null;
  height_in: number | null;
  weight_lb: number | null;
  goal_weight_lb: number | null;
  primary_goal: string | null;
  weekly_training: string | null;
  calorie_target: number | null;
  protein_target: number | null;
  carb_pref: string | null;
  fat_pref: string | null;
  dietary_restrictions: string | null;
  medical_notes: string | null;
  timezone: string | null;

}

export interface MacroMealItem {
  name: string;
  portion: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fiber_g: number;
  net_carbs_g: number;
  fat_g: number;
}

export interface MacroMeal {
  id: string;
  log_date: string;
  meal_type: string;
  meal_name: string;
  description: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fiber_g: number;
  net_carbs_g: number;
  fat_g: number;
  is_estimate: boolean;
  is_planned: boolean;
  items: MacroMealItem[] | null;
  created_at: string;
}

export interface MacroFavoriteMeal {
  id: string;
  meal_name: string;
  meal_type: string;
  description: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fiber_g: number;
  net_carbs_g: number;
  fat_g: number;
  items: MacroMealItem[] | null;
  use_count: number;
  last_used_at: string | null;
  created_at: string;
}




export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snacks', 'supplements'] as const;

/** Calendar date (YYYY-MM-DD) in the given IANA time zone, defaulting to the
 *  device zone. Must NOT use toISOString(), which is UTC and rolls the day over
 *  in the evening for US timezones. */
export function todayKey(timeZone?: string | null) {
  const d = new Date();
  if (timeZone) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(d);
    } catch {
      /* invalid zone — fall back to device local */
    }
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function deviceTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago';
  } catch {
    return 'America/Chicago';
  }
}

/** Common US + a few global zones for the Macro Tracker selector. */
export const TIME_ZONES: { value: string; label: string }[] = [
  { value: 'America/New_York', label: 'Eastern (New York)' },
  { value: 'America/Chicago', label: 'Central (Chicago)' },
  { value: 'America/Denver', label: 'Mountain (Denver)' },
  { value: 'America/Phoenix', label: 'Arizona (Phoenix)' },
  { value: 'America/Los_Angeles', label: 'Pacific (Los Angeles)' },
  { value: 'America/Anchorage', label: 'Alaska (Anchorage)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii (Honolulu)' },
  { value: 'America/Puerto_Rico', label: 'Atlantic (Puerto Rico)' },
  { value: 'Europe/London', label: 'UK (London)' },
  { value: 'Europe/Berlin', label: 'Central Europe (Berlin)' },
  { value: 'Asia/Tokyo', label: 'Japan (Tokyo)' },
  { value: 'Australia/Sydney', label: 'Australia (Sydney)' },
];


/** Tracks whether the user has the $7/mo Macro Tracker add-on. */
export function useMacroAddon() {
  const { user } = useAuth();
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (syncStripe = false) => {
    if (!user) {
      setActive(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (syncStripe) {
        const { data } = await supabase.functions.invoke('macro-addon-status');
        setActive(!!data?.active);
      } else {
        const { data } = await supabase
          .from('macro_addon_status' as never)
          .select('status')
          .eq('user_id', user.id)
          .maybeSingle();
        const status = (data as { status?: string } | null)?.status;
        if (status === 'ACTIVE') {
          setActive(true);
        } else {
          const { data: synced } = await supabase.functions.invoke('macro-addon-status');
          setActive(!!synced?.active);
        }
      }
    } catch (e) {
      console.error('Macro addon status error', e);
      setActive(false);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const startCheckout = useCallback(async () => {
    if (isNativeApp()) {
      // Native builds sell the add-on on the website, never inside the app.
      await openWebsitePage('/macro-tracker');
      return;
    }
    const { data, error } = await supabase.functions.invoke('macro-checkout');
    if (error) throw error;
    if (!data?.url) throw new Error('No checkout URL received');
    window.location.href = data.url;
  }, []);

  return { active, loading, refresh, startCheckout };
}

/** Nutrition profile + daily meal log. */
export function useMacroTracker(logDate: string) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MacroProfile | null>(null);
  const [meals, setMeals] = useState<MacroMeal[]>([]);
  const [favorites, setFavorites] = useState<MacroFavoriteMeal[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('macro_favorite_meals' as never)
      .select('*')
      .eq('user_id', user.id)
      .order('last_used_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });
    setFavorites((data as unknown as MacroFavoriteMeal[]) ?? []);
  }, [user]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: p }, { data: m }] = await Promise.all([
      supabase.from('macro_profiles' as never).select('*').eq('user_id', user.id).maybeSingle(),
      supabase
        .from('macro_meals' as never)
        .select('*')
        .eq('user_id', user.id)
        .eq('log_date', logDate)
        .order('created_at', { ascending: true }),
      loadFavorites(),
    ]);
    setProfile((p as MacroProfile | null) ?? null);
    setMeals(((m as unknown as MacroMeal[]) ?? []));
    setLoading(false);
  }, [user, logDate, loadFavorites]);

  useEffect(() => {
    load();
  }, [load]);

  const saveProfile = useCallback(
    async (values: Partial<MacroProfile>) => {
      if (!user) return;
      const { error } = await supabase
        .from('macro_profiles' as never)
        .upsert({ user_id: user.id, ...values } as never, { onConflict: 'user_id' });
      if (error) throw error;
      await load();
    },
    [user, load]
  );

  const deleteMeal = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('macro_meals' as never).delete().eq('id', id);
      if (error) throw error;
      setMeals((prev) => prev.filter((meal) => meal.id !== id));
    },
    []
  );

  const markEaten = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('macro_meals' as never)
      .update({ is_planned: false } as never)
      .eq('id', id);
    if (error) throw error;
    setMeals((prev) => prev.map((meal) => (meal.id === id ? { ...meal, is_planned: false } : meal)));
  }, []);

  const updateMeal = useCallback(
    async (id: string, values: Partial<MacroMeal>) => {
      const { error } = await supabase
        .from('macro_meals' as never)
        .update(values as never)
        .eq('id', id);
      if (error) throw error;
      setMeals((prev) => prev.map((meal) => (meal.id === id ? { ...meal, ...values } : meal)));
    },
    []
  );

  /** Replace a meal's ingredient list and roll the meal totals back up from the items. */
  const updateMealItems = useCallback(
    async (id: string, items: MacroMealItem[]) => {
      const round = (n: number) => Math.round(n * 10) / 10;
      const sum = (key: keyof MacroMealItem) =>
        round(items.reduce((acc, it) => acc + Number(it[key] || 0), 0));

      const values = {
        items,
        calories: sum('calories'),
        protein_g: sum('protein_g'),
        carbs_g: sum('carbs_g'),
        fiber_g: sum('fiber_g'),
        net_carbs_g: sum('net_carbs_g'),
        fat_g: sum('fat_g'),
        description: items.map((i) => (i.portion ? `${i.name} (${i.portion})` : i.name)).join(', ').slice(0, 1000),
      };

      const { error } = await supabase
        .from('macro_meals' as never)
        .update(values as never)
        .eq('id', id);
      if (error) throw error;
      setMeals((prev) => prev.map((meal) => (meal.id === id ? { ...meal, ...values } : meal)));
    },
    []
  );


  /** Combine several logged entries into one meal that keeps each entry as an ingredient. */
  const mergeMeals = useCallback(
    async (ids: string[], mealName: string, mealType?: string) => {
      if (!user || ids.length < 2) return;
      const group = meals.filter((m) => ids.includes(m.id));
      if (group.length < 2) return;

      const sum = (key: keyof MacroMealItem) =>
        Math.round(group.reduce((acc, m) => acc + Number((m as never as Record<string, number>)[key] || 0), 0) * 10) / 10;

      const items: MacroMealItem[] = group.flatMap((m) =>
        m.items && m.items.length > 0
          ? m.items
          : [{
              name: m.meal_name,
              portion: m.description,
              calories: Number(m.calories || 0),
              protein_g: Number(m.protein_g || 0),
              carbs_g: Number(m.carbs_g || 0),
              fiber_g: Number(m.fiber_g || 0),
              net_carbs_g: Number(m.net_carbs_g || 0),
              fat_g: Number(m.fat_g || 0),
            }]
      );

      const { data, error } = await supabase
        .from('macro_meals' as never)
        .insert({
          user_id: user.id,
          log_date: logDate,
          meal_type: mealType || group[0].meal_type,
          meal_name: mealName || 'Combined Meal',
          description: items.map((i) => i.name).join(', ').slice(0, 1000),
          calories: sum('calories'),
          protein_g: sum('protein_g'),
          carbs_g: sum('carbs_g'),
          fiber_g: sum('fiber_g'),
          net_carbs_g: sum('net_carbs_g'),
          fat_g: sum('fat_g'),
          is_estimate: group.some((m) => m.is_estimate),
          is_planned: group.every((m) => m.is_planned),
          items,
        } as never)
        .select()
        .maybeSingle();
      if (error) throw error;

      const { error: delError } = await supabase.from('macro_meals' as never).delete().in('id', ids);
      if (delError) throw delError;

      setMeals((prev) => [...prev.filter((m) => !ids.includes(m.id)), ...(data ? [data as unknown as MacroMeal] : [])]);
    },
    [user, meals, logDate]
  );

  /** Save an existing logged meal (or an ad-hoc payload) as a reusable favorite. */
  const saveFavorite = useCallback(
    async (meal: MacroMeal | Omit<MacroFavoriteMeal, 'id' | 'use_count' | 'last_used_at' | 'created_at'>, name?: string) => {
      if (!user) return;
      const { data, error } = await supabase
        .from('macro_favorite_meals' as never)
        .insert({
          user_id: user.id,
          meal_name: (name?.trim() || meal.meal_name || 'Saved meal').slice(0, 160),
          meal_type: meal.meal_type || 'lunch',
          description: meal.description ?? null,
          calories: Number(meal.calories || 0),
          protein_g: Number(meal.protein_g || 0),
          carbs_g: Number(meal.carbs_g || 0),
          fiber_g: Number(meal.fiber_g || 0),
          net_carbs_g: Number(meal.net_carbs_g || 0),
          fat_g: Number(meal.fat_g || 0),
          items: meal.items ?? [],
        } as never)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (data) setFavorites((prev) => [data as unknown as MacroFavoriteMeal, ...prev]);
    },
    [user]
  );

  /** Log a saved favorite into the current day. */
  const logFavorite = useCallback(
    async (favoriteId: string, mealType?: string) => {
      if (!user) return;
      const fav = favorites.find((f) => f.id === favoriteId);
      if (!fav) return;

      const { data, error } = await supabase
        .from('macro_meals' as never)
        .insert({
          user_id: user.id,
          log_date: logDate,
          meal_type: mealType || fav.meal_type,
          meal_name: fav.meal_name,
          description: fav.description,
          calories: Number(fav.calories || 0),
          protein_g: Number(fav.protein_g || 0),
          carbs_g: Number(fav.carbs_g || 0),
          fiber_g: Number(fav.fiber_g || 0),
          net_carbs_g: Number(fav.net_carbs_g || 0),
          fat_g: Number(fav.fat_g || 0),
          is_estimate: true,
          is_planned: false,
          items: fav.items ?? [],
        } as never)
        .select()
        .maybeSingle();
      if (error) throw error;
      if (data) setMeals((prev) => [...prev, data as unknown as MacroMeal]);

      await supabase
        .from('macro_favorite_meals' as never)
        .update({ use_count: Number(fav.use_count || 0) + 1, last_used_at: new Date().toISOString() } as never)
        .eq('id', favoriteId);
      setFavorites((prev) =>
        prev.map((f) =>
          f.id === favoriteId
            ? { ...f, use_count: Number(f.use_count || 0) + 1, last_used_at: new Date().toISOString() }
            : f
        )
      );
    },
    [user, favorites, logDate]
  );

  const deleteFavorite = useCallback(async (id: string) => {
    const { error } = await supabase.from('macro_favorite_meals' as never).delete().eq('id', id);
    if (error) throw error;
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const renameFavorite = useCallback(async (id: string, name: string) => {
    const meal_name = name.trim().slice(0, 160);
    if (!meal_name) return;
    const { error } = await supabase
      .from('macro_favorite_meals' as never)
      .update({ meal_name } as never)
      .eq('id', id);
    if (error) throw error;
    setFavorites((prev) => prev.map((f) => (f.id === id ? { ...f, meal_name } : f)));
  }, []);


  const totals = meals
    .filter((m) => !m.is_planned)
    .reduce(
      (acc, m) => ({
        calories: acc.calories + Number(m.calories || 0),
        protein_g: acc.protein_g + Number(m.protein_g || 0),
        carbs_g: acc.carbs_g + Number(m.carbs_g || 0),
        fiber_g: acc.fiber_g + Number(m.fiber_g || 0),
        net_carbs_g: acc.net_carbs_g + Number(m.net_carbs_g || 0),
        fat_g: acc.fat_g + Number(m.fat_g || 0),
      }),
      { calories: 0, protein_g: 0, carbs_g: 0, fiber_g: 0, net_carbs_g: 0, fat_g: 0 }
    );

  return {
    profile, meals, totals, loading, load, saveProfile, deleteMeal, markEaten, updateMeal,
    updateMealItems, mergeMeals,
    favorites, loadFavorites, saveFavorite, logFavorite, deleteFavorite, renameFavorite,
  };
}
