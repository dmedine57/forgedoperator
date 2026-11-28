import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import { supabase } from '@/integrations/supabase/client';
import {
  useMacroAddon, useMacroTracker, todayKey, MEAL_TYPES, deviceTimeZone, TIME_ZONES,
  type MacroMealItem,
} from '@/hooks/useMacroTracker';
import { Button } from '@/components/ui/button';
import { isNativeApp } from '@/lib/platform';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  ArrowLeft, Camera, Send, Loader2, Trash2, Utensils, Flame, Check, Settings, Zap,
  ChevronDown, ChevronRight, Layers, Plus, X, ChefHat, Pencil, Star, Globe,
} from 'lucide-react';
import { toast } from 'sonner';

type ChatMsg = { role: 'user' | 'assistant'; content: string };

export default function MacroTracker() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { active, loading: addonLoading, refresh, startCheckout } = useMacroAddon();
  const [logDate, setLogDate] = useState(todayKey(deviceTimeZone()));
  const {
    profile, meals, totals, loading, load, saveProfile, deleteMeal, markEaten,
    updateMeal, updateMealItems, mergeMeals,
    favorites, saveFavorite, logFavorite, deleteFavorite, renameFavorite,
  } = useMacroTracker(logDate);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Meal log UI state
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [combineName, setCombineName] = useState('');
  const [combining, setCombining] = useState(false);

  // Meal builder state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderName, setBuilderName] = useState('');
  const [builderType, setBuilderType] = useState<string>('lunch');
  const [ingredients, setIngredients] = useState<string[]>(['', '']);

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleSelected = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleCombine = async () => {
    if (selected.length < 2) return;
    setCombining(true);
    try {
      await mergeMeals(selected, combineName.trim() || 'Combined Meal');
      toast.success('Combined into one meal.');
      setSelected([]);
      setCombineName('');
    } catch (e) {
      console.error(e);
      toast.error('Could not combine those entries.');
    } finally {
      setCombining(false);
    }
  };

  const handleRename = async (id: string, current: string) => {
    const next = window.prompt('Meal name', current);
    if (!next || next.trim() === current) return;
    try {
      await updateMeal(id, { meal_name: next.trim().slice(0, 160) });
    } catch (e) {
      console.error(e);
      toast.error('Could not rename meal.');
    }
  };

  // ---- Favorites ----
  const [favBusy, setFavBusy] = useState<string | null>(null);
  const [favsOpen, setFavsOpen] = useState(false);

  const handleSaveFavorite = async (mealId: string) => {
    const meal = meals.find((m) => m.id === mealId);
    if (!meal) return;
    setFavBusy(mealId);
    try {
      await saveFavorite(meal);
      toast.success(`"${meal.meal_name}" saved to favorites.`);
      setFavsOpen(true);
    } catch (e) {
      console.error(e);
      toast.error('Could not save favorite.');
    } finally {
      setFavBusy(null);
    }
  };

  const handleLogFavorite = async (favId: string, mealType: string) => {
    setFavBusy(favId);
    try {
      await logFavorite(favId, mealType);
      toast.success('Logged from favorites.');
    } catch (e) {
      console.error(e);
      toast.error('Could not log that favorite.');
    } finally {
      setFavBusy(null);
    }
  };

  const handleRenameFavorite = async (id: string, current: string) => {
    const next = window.prompt('Favorite name', current);
    if (!next || next.trim() === current) return;
    try {
      await renameFavorite(id, next);
    } catch (e) {
      console.error(e);
      toast.error('Could not rename favorite.');
    }
  };


  // ---- Ingredient editor ----
  const [editing, setEditing] = useState<Record<string, MacroMealItem[]>>({});
  const [savingItems, setSavingItems] = useState<string | null>(null);

  const startEditItems = (mealId: string, items: MacroMealItem[]) => {
    setExpanded((prev) => ({ ...prev, [mealId]: true }));
    setEditing((prev) => ({ ...prev, [mealId]: items.map((it) => ({ ...it })) }));
  };

  const cancelEditItems = (mealId: string) =>
    setEditing((prev) => {
      const next = { ...prev };
      delete next[mealId];
      return next;
    });

  const patchItem = (mealId: string, index: number, patch: Partial<MacroMealItem>) =>
    setEditing((prev) => ({
      ...prev,
      [mealId]: (prev[mealId] ?? []).map((it, i) => (i === index ? { ...it, ...patch } : it)),
    }));

  /** Scale one ingredient's macros by a factor (e.g. 1.5 servings instead of 1). */
  const scaleItem = (mealId: string, index: number, factor: number) => {
    if (!Number.isFinite(factor) || factor <= 0) return;
    const round = (n: number) => Math.round(n * 10) / 10;
    setEditing((prev) => ({
      ...prev,
      [mealId]: (prev[mealId] ?? []).map((it, i) =>
        i === index
          ? {
              ...it,
              calories: round(Number(it.calories || 0) * factor),
              protein_g: round(Number(it.protein_g || 0) * factor),
              carbs_g: round(Number(it.carbs_g || 0) * factor),
              fiber_g: round(Number(it.fiber_g || 0) * factor),
              net_carbs_g: round(Number(it.net_carbs_g || 0) * factor),
              fat_g: round(Number(it.fat_g || 0) * factor),
            }
          : it
      ),
    }));
  };

  const removeItem = (mealId: string, index: number) =>
    setEditing((prev) => ({
      ...prev,
      [mealId]: (prev[mealId] ?? []).filter((_, i) => i !== index),
    }));

  const addItem = (mealId: string) =>
    setEditing((prev) => ({
      ...prev,
      [mealId]: [
        ...(prev[mealId] ?? []),
        { name: '', portion: '', calories: 0, protein_g: 0, carbs_g: 0, fiber_g: 0, net_carbs_g: 0, fat_g: 0 },
      ],
    }));

  const saveItems = async (mealId: string) => {
    const draft = (editing[mealId] ?? [])
      .filter((it) => it.name.trim())
      .map((it) => ({
        ...it,
        name: it.name.trim().slice(0, 120),
        portion: it.portion?.trim() ? it.portion.trim().slice(0, 80) : null,
      }));
    if (draft.length === 0) {
      toast.error('A meal needs at least one ingredient.');
      return;
    }
    setSavingItems(mealId);
    try {
      await updateMealItems(mealId, draft);
      toast.success('Ingredients updated.');
      cancelEditItems(mealId);
    } catch (e) {
      console.error(e);
      toast.error('Could not save ingredients.');
    } finally {
      setSavingItems(null);
    }
  };

  const editorTotals = (items: MacroMealItem[]) =>
    items.reduce(
      (acc, it) => ({
        calories: acc.calories + Number(it.calories || 0),
        protein_g: acc.protein_g + Number(it.protein_g || 0),
        carbs_g: acc.carbs_g + Number(it.carbs_g || 0),
        fat_g: acc.fat_g + Number(it.fat_g || 0),
      }),
      { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
    );


  const handleBuildMeal = () => {
    const lines = ingredients.map((i) => i.trim()).filter(Boolean);
    if (lines.length === 0) {
      toast.error('Add at least one ingredient.');
      return;
    }
    const name = builderName.trim();
    const text = [
      `Log this as ONE single meal (not separate entries) for ${builderType}.`,
      name ? `Meal name: ${name}` : 'Pick a natural name for the combined dish.',
      'Ingredients:',
      ...lines.map((l) => `- ${l}`),
      'Return one meal entry with each ingredient listed in items.',
    ].join('\n');
    sendToCoach(text);
    setBuilderOpen(false);
    setBuilderName('');
    setIngredients(['', '']);
  };


  useEffect(() => {
    if (searchParams.get('checkout') === 'success') {
      toast.success('Macro Tracker unlocked. Syncing access…');
      refresh(true);
    } else if (searchParams.get('checkout') === 'canceled') {
      toast.info('Checkout canceled.');
    }
  }, [searchParams, refresh]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  // Nutrition profile form state
  const [form, setForm] = useState({
    age: '', sex: 'male', height_in: '', weight_lb: '', goal_weight_lb: '',
    primary_goal: 'fat_loss', weekly_training: '', calorie_target: '', protein_target: '',
    dietary_restrictions: '', medical_notes: '', timezone: deviceTimeZone(),
  });


  useEffect(() => {
    if (!profile) return;
    setForm({
      age: profile.age?.toString() ?? '',
      sex: profile.sex ?? 'male',
      height_in: profile.height_in?.toString() ?? '',
      weight_lb: profile.weight_lb?.toString() ?? '',
      goal_weight_lb: profile.goal_weight_lb?.toString() ?? '',
      primary_goal: profile.primary_goal ?? 'fat_loss',
      weekly_training: profile.weekly_training ?? '',
      calorie_target: profile.calorie_target?.toString() ?? '',
      protein_target: profile.protein_target?.toString() ?? '',
      dietary_restrictions: profile.dietary_restrictions ?? '',
      medical_notes: profile.medical_notes ?? '',
      timezone: profile.timezone || deviceTimeZone(),
    });
    // Keep the day's log aligned with the user's chosen zone.
    setLogDate(todayKey(profile.timezone || deviceTimeZone()));
  }, [profile]);


  const handleUnlock = async () => {
    setCheckingOut(true);
    try {
      await startCheckout();
    } catch (e) {
      console.error(e);
      toast.error('Could not start checkout. Please try again.');
      setCheckingOut(false);
    }
  };

  const sendToCoach = async (text: string, imageDataUrl?: string) => {
    if (sending) return;
    setSending(true);
    const history = messages.slice(-12);
    setMessages((prev) => [...prev, { role: 'user', content: text || '[photo]' }]);
    setInput('');
    try {
      const { data, error } = await supabase.functions.invoke('macro-coach', {
        body: { message: text, imageDataUrl, history, logDate },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || '' }]);
      if (data.meals?.length) await load();
    } catch (e) {
      console.error('Macro coach error', e);
      toast.error(e instanceof Error ? e.message : 'Forged Fuel could not respond.');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Something went wrong reaching Forged Fuel. Try again.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Photo must be under 8MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      sendToCoach(input.trim() || 'Analyze this food photo and log it.', reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    try {
      await saveProfile({
        age: form.age ? Number(form.age) : null,
        sex: form.sex,
        height_in: form.height_in ? Number(form.height_in) : null,
        weight_lb: form.weight_lb ? Number(form.weight_lb) : null,
        goal_weight_lb: form.goal_weight_lb ? Number(form.goal_weight_lb) : null,
        primary_goal: form.primary_goal,
        weekly_training: form.weekly_training || null,
        calorie_target: form.calorie_target ? Number(form.calorie_target) : null,
        protein_target: form.protein_target ? Number(form.protein_target) : null,
        dietary_restrictions: form.dietary_restrictions || null,
        medical_notes: form.medical_notes || null,
        timezone: form.timezone || deviceTimeZone(),
      });
      setLogDate(todayKey(form.timezone || deviceTimeZone()));
      toast.success('Nutrition profile saved.');
      setShowSetup(false);

    } catch (e) {
      console.error(e);
      toast.error('Could not save profile.');
    }
  };

  if (addonLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">LOADING...</div>
      </div>
    );
  }

  // ---- Upsell state ----
  if (!active) {
    return (
      <div className="min-h-screen bg-background p-4">
        <Helmet>
          <title>Forged Operator Macro Tracker | Forged Fuel</title>
          <meta
            name="description"
            content="AI macro tracking for Forged Operator: snap a photo or type your meal and get calories, protein, carbs, fiber, net carbs and fat with coaching."
          />
        </Helmet>
        <Button variant="ghost" className="font-mono mb-4" onClick={() => navigate('/profile')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> BACK
        </Button>
        <div className="max-w-lg mx-auto space-y-4">
          <Card className="border-primary/40 bg-card/70">
            <CardHeader>
              <CardTitle className="font-mono text-xl">FORGED OPERATOR MACRO TRACKER</CardTitle>
              <CardDescription className="font-mono text-xs">
                POWERED BY FORGED FUEL · $7/MONTH ADD-ON
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground font-mono">
                {[
                  'Snap a photo of your food or nutrition label',
                  'Or type the meal — instant calories and macros',
                  'Total carbs, fiber and net carbs tracked separately',
                  'Running daily totals vs your calorie and protein targets',
                  'Meal guidance for the rest of your training day',
                ].map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button className="w-full font-mono" onClick={handleUnlock} disabled={checkingOut}>
                {checkingOut ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> LOADING...</>
                ) : isNativeApp() ? (
                  <><Globe className="w-4 h-4 mr-2" /> OPEN THE WEBSITE TO UNLOCK</>
                ) : (
                  <><Zap className="w-4 h-4 mr-2" /> UNLOCK FOR $7/MO</>
                )}
              </Button>
              <Button
                variant="ghost"
                className="w-full font-mono text-xs text-muted-foreground"
                onClick={() => refresh(true)}
              >
                Already subscribed? Refresh access
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const calRemaining = profile?.calorie_target ? profile.calorie_target - totals.calories : null;
  const proRemaining = profile?.protein_target ? profile.protein_target - totals.protein_g : null;
  const r = (n: number) => Math.round(n);

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <Helmet>
        <title>Macro Tracker | Forged Operator</title>
        <meta name="description" content="Log meals by photo or text and track macros with Forged Fuel." />
      </Helmet>

      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" className="font-mono" onClick={() => navigate('/profile')}>
            <ArrowLeft className="w-4 h-4 mr-2" /> BACK
          </Button>
          <Button variant="ghost" size="icon" aria-label="Nutrition settings" onClick={() => setShowSetup((s) => !s)}>
            <Settings className="w-4 h-4" />
          </Button>
        </div>

        <div>
          <h1 className="font-mono text-xl font-bold tracking-wider">MACRO TRACKER</h1>
          <p className="text-xs font-mono text-muted-foreground tracking-[0.2em]">FORGED FUEL · {logDate}</p>
        </div>

        {/* Setup / targets */}
        {(showSetup || !profile) && (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">NUTRITION PROFILE</CardTitle>
              <CardDescription className="text-xs">
                Forged Fuel uses this so it never has to re-ask.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Age</Label>
                  <Input value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Sex</Label>
                  <Select value={form.sex} onValueChange={(v) => setForm({ ...form, sex: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Height (in)</Label>
                  <Input value={form.height_in} onChange={(e) => setForm({ ...form, height_in: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Weight (lb)</Label>
                  <Input value={form.weight_lb} onChange={(e) => setForm({ ...form, weight_lb: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Goal weight (lb)</Label>
                  <Input value={form.goal_weight_lb} onChange={(e) => setForm({ ...form, goal_weight_lb: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Primary goal</Label>
                  <Select value={form.primary_goal} onValueChange={(v) => setForm({ ...form, primary_goal: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fat_loss">Fat loss</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="muscle_gain">Muscle gain</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Calorie target</Label>
                  <Input value={form.calorie_target} onChange={(e) => setForm({ ...form, calorie_target: e.target.value })} inputMode="numeric" />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Protein target (g)</Label>
                  <Input value={form.protein_target} onChange={(e) => setForm({ ...form, protein_target: e.target.value })} inputMode="numeric" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs">Typical weekly training</Label>
                <Input
                  value={form.weekly_training}
                  onChange={(e) => setForm({ ...form, weekly_training: e.target.value })}
                  placeholder="4 lifts, 3 runs, 1 ruck"
                />
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs">Dietary restrictions</Label>
                <Input
                  value={form.dietary_restrictions}
                  onChange={(e) => setForm({ ...form, dietary_restrictions: e.target.value })}
                  placeholder="None"
                />
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs">Medical considerations</Label>
                <Input
                  value={form.medical_notes}
                  onChange={(e) => setForm({ ...form, medical_notes: e.target.value })}
                  placeholder="None"
                />
              </div>
              <div className="space-y-1">
                <Label className="font-mono text-xs">Time zone</Label>
                <Select value={form.timezone} onValueChange={(v) => setForm({ ...form, timezone: v })}>
                  <SelectTrigger><SelectValue placeholder="Select time zone" /></SelectTrigger>
                  <SelectContent>
                    {TIME_ZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                    ))}
                    {!TIME_ZONES.some((tz) => tz.value === form.timezone) && form.timezone && (
                      <SelectItem value={form.timezone}>{form.timezone}</SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">
                  Your daily log resets at midnight in this zone. Currently showing {todayKey(form.timezone)}.
                </p>
              </div>
              <Button className="w-full font-mono" onClick={handleSaveProfile}>SAVE PROFILE</Button>

            </CardContent>
          </Card>
        )}

        {/* Daily totals */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Flame className="w-4 h-4 text-primary" /> TODAY'S TOTALS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 font-mono text-center">
              {[
                ['CAL', r(totals.calories)],
                ['PROTEIN', `${r(totals.protein_g)}g`],
                ['FAT', `${r(totals.fat_g)}g`],
                ['CARBS', `${r(totals.carbs_g)}g`],
                ['FIBER', `${r(totals.fiber_g)}g`],
                ['NET CARBS', `${r(totals.net_carbs_g)}g`],
              ].map(([label, val]) => (
                <div key={label as string} className="bg-background/50 rounded p-2">
                  <div className="text-[10px] text-muted-foreground">{label}</div>
                  <div className="text-base font-bold">{val}</div>
                </div>
              ))}
            </div>
            {(calRemaining !== null || proRemaining !== null) && (
              <div className="mt-3 flex gap-3 font-mono text-xs text-muted-foreground">
                {calRemaining !== null && <span>{r(calRemaining)} cal remaining</span>}
                {proRemaining !== null && <span>{r(proRemaining)}g protein remaining</span>}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Favorite meals */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" /> FAVORITE MEALS
                  <span className="text-[10px] text-muted-foreground">{favorites.length}</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Save any logged meal with the star, then re-log it in one tap.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="font-mono text-xs"
                onClick={() => setFavsOpen((o) => !o)}
              >
                {favsOpen ? 'CLOSE' : 'OPEN'}
              </Button>
            </div>
          </CardHeader>
          {favsOpen && (
            <CardContent className="space-y-2">
              {favorites.length === 0 && (
                <p className="font-mono text-xs text-muted-foreground">
                  No favorites yet. Tap the star on a logged meal to save it here.
                </p>
              )}
              {favorites.map((f) => (
                <div key={f.id} className="bg-background/50 rounded p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-sm truncate">{f.meal_name}</div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {r(f.calories)} cal · {r(f.protein_g)}P · {r(f.carbs_g)}C · {r(f.fat_g)}Fat
                        {f.items && f.items.length > 0 && <span> · {f.items.length} items</span>}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Rename favorite ${f.meal_name}`}
                      onClick={() => handleRenameFavorite(f.id, f.meal_name)}
                    >
                      <Pencil className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove favorite ${f.meal_name}`}
                      onClick={() => deleteFavorite(f.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {MEAL_TYPES.map((t) => (
                      <Button
                        key={t}
                        size="sm"
                        variant={t === f.meal_type ? 'default' : 'outline'}
                        className="font-mono text-[10px] capitalize"
                        disabled={favBusy === f.id}
                        onClick={() => handleLogFavorite(f.id, t)}
                      >
                        {favBusy === f.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Plus className="w-3 h-3 mr-1" />{t}</>}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          )}
        </Card>


        {/* Meal builder */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="font-mono text-sm flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-primary" /> BUILD A MEAL
                </CardTitle>
                <CardDescription className="text-xs">
                  Multiple ingredients, logged as one meal.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="font-mono text-xs"
                onClick={() => setBuilderOpen((o) => !o)}
              >
                {builderOpen ? 'CLOSE' : 'OPEN'}
              </Button>
            </div>
          </CardHeader>
          {builderOpen && (
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Meal name</Label>
                  <Input
                    value={builderName}
                    onChange={(e) => setBuilderName(e.target.value)}
                    placeholder="Post-lift plate"
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="font-mono text-xs">Meal</Label>
                  <Select value={builderType} onValueChange={setBuilderType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MEAL_TYPES.map((t) => (
                        <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-mono text-xs">Ingredients</Label>
                {ingredients.map((ing, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      value={ing}
                      onChange={(e) =>
                        setIngredients((prev) => prev.map((x, idx) => (idx === i ? e.target.value : x)))
                      }
                      placeholder={i === 0 ? '8oz grilled chicken breast' : '1 cup jasmine rice'}
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ingredient ${i + 1}`}
                      onClick={() =>
                        setIngredients((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev))
                      }
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="font-mono text-xs"
                  onClick={() => setIngredients((prev) => [...prev, ''])}
                >
                  <Plus className="w-3 h-3 mr-1" /> ADD INGREDIENT
                </Button>
              </div>
              <Button className="w-full font-mono" onClick={handleBuildMeal} disabled={sending}>
                {sending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> LOGGING...</>
                ) : (
                  <><Utensils className="w-4 h-4 mr-2" /> LOG AS ONE MEAL</>
                )}
              </Button>
            </CardContent>
          )}
        </Card>

        {/* Meal log */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Utensils className="w-4 h-4 text-primary" /> MEAL LOG
            </CardTitle>
            <CardDescription className="text-xs">
              Tap a meal to see its ingredients. Check two or more to combine them into one meal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && <p className="font-mono text-xs text-muted-foreground">Loading…</p>}
            {!loading && meals.length === 0 && (
              <p className="font-mono text-xs text-muted-foreground">
                Nothing logged yet. Build a meal, snap a photo, or describe it below.
              </p>
            )}

            {selected.length >= 2 && (
              <div className="rounded border border-primary/40 bg-primary/5 p-3 space-y-2">
                <div className="font-mono text-xs flex items-center gap-2">
                  <Layers className="w-3 h-3 text-primary" /> COMBINE {selected.length} ENTRIES
                </div>
                <Input
                  value={combineName}
                  onChange={(e) => setCombineName(e.target.value)}
                  placeholder="Meal name (e.g. Chicken and rice plate)"
                  className="font-mono text-sm"
                />
                <div className="flex gap-2">
                  <Button className="flex-1 font-mono text-xs" onClick={handleCombine} disabled={combining}>
                    {combining ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Layers className="w-3 h-3 mr-1" />}
                    COMBINE
                  </Button>
                  <Button variant="ghost" className="font-mono text-xs" onClick={() => setSelected([])}>
                    CANCEL
                  </Button>
                </div>
              </div>
            )}

            {MEAL_TYPES.map((type) => {
              const group = meals.filter((m) => m.meal_type === type);
              if (group.length === 0) return null;
              return (
                <div key={type} className="space-y-2">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    {type}
                  </div>
                  {group.map((m) => {
                    const items = m.items ?? [];
                    const draft = editing[m.id];
                    const isOpen = !!expanded[m.id];
                    return (
                      <div key={m.id} className="bg-background/50 rounded p-3 space-y-2">
                        <div className="flex items-start gap-2">
                          <Checkbox
                            checked={selected.includes(m.id)}
                            onCheckedChange={() => toggleSelected(m.id)}
                            aria-label={`Select ${m.meal_name} to combine`}
                            className="mt-1"
                          />
                          <button
                            type="button"
                            className="flex-1 min-w-0 text-left"
                            onClick={() => items.length > 0 && toggleExpanded(m.id)}
                          >
                            <div className="font-mono text-sm flex items-center gap-1">
                              {items.length > 0 && (isOpen
                                ? <ChevronDown className="w-3 h-3 text-muted-foreground shrink-0" />
                                : <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />)}
                              <span className="truncate">{m.meal_name}</span>
                              {items.length > 0 && (
                                <span className="text-[10px] text-muted-foreground shrink-0">
                                  {items.length} ITEMS
                                </span>
                              )}
                              {m.is_planned && <span className="text-[10px] text-yellow-500 shrink-0">PLANNED</span>}
                              {m.is_estimate && <span className="text-[10px] text-muted-foreground shrink-0">EST</span>}
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {r(m.calories)} cal · {r(m.protein_g)}P · {r(m.carbs_g)}C ({r(m.fiber_g)}F / {r(m.net_carbs_g)}net) · {r(m.fat_g)}Fat
                            </div>
                          </button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Save ${m.meal_name} as a favorite meal`}
                            disabled={favBusy === m.id}
                            onClick={() => handleSaveFavorite(m.id)}
                          >
                            {favBusy === m.id
                              ? <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                              : <Star className="w-4 h-4 text-muted-foreground" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ingredients for ${m.meal_name}`}
                            onClick={() =>
                              startEditItems(
                                m.id,
                                items.length > 0
                                  ? items
                                  : [{
                                      name: m.meal_name,
                                      portion: m.description ?? '',
                                      calories: Number(m.calories || 0),
                                      protein_g: Number(m.protein_g || 0),
                                      carbs_g: Number(m.carbs_g || 0),
                                      fiber_g: Number(m.fiber_g || 0),
                                      net_carbs_g: Number(m.net_carbs_g || 0),
                                      fat_g: Number(m.fat_g || 0),
                                    }]
                              )
                            }
                          >
                            <Utensils className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Rename ${m.meal_name}`}
                            onClick={() => handleRename(m.id, m.meal_name)}
                          >
                            <Pencil className="w-4 h-4 text-muted-foreground" />
                          </Button>

                          {m.is_planned && (
                            <Button variant="ghost" size="icon" aria-label="Mark eaten" onClick={() => markEaten(m.id)}>
                              <Check className="w-4 h-4 text-primary" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${m.meal_name}`}
                            onClick={() => deleteMeal(m.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>

                        {/* Ingredient editor */}
                        {draft && (
                          <div className="pl-2 space-y-3 border-l border-primary/40">
                            {draft.map((it, i) => (
                              <div key={`${m.id}-edit-${i}`} className="space-y-2 rounded bg-background/60 p-2">
                                <div className="flex gap-2">
                                  <Input
                                    value={it.name}
                                    onChange={(e) => patchItem(m.id, i, { name: e.target.value })}
                                    placeholder="Ingredient"
                                    className="font-mono text-xs h-8"
                                    aria-label={`Ingredient ${i + 1} name`}
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 shrink-0"
                                    aria-label={`Remove ingredient ${i + 1}`}
                                    onClick={() => removeItem(m.id, i)}
                                  >
                                    <X className="w-3 h-3 text-muted-foreground" />
                                  </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Input
                                    value={it.portion ?? ''}
                                    onChange={(e) => patchItem(m.id, i, { portion: e.target.value })}
                                    placeholder="Amount / serving (e.g. 6 oz, 1.5 cups)"
                                    className="font-mono text-xs h-8"
                                    aria-label={`Ingredient ${i + 1} amount`}
                                  />
                                  <div className="flex items-center gap-1 shrink-0">
                                    {[0.5, 1.5, 2].map((f) => (
                                      <Button
                                        key={f}
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-2 font-mono text-[10px]"
                                        aria-label={`Scale ingredient ${i + 1} macros by ${f}`}
                                        onClick={() => scaleItem(m.id, i, f)}
                                      >
                                        ×{f}
                                      </Button>
                                    ))}
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                  {([
                                    ['calories', 'Cal'],
                                    ['protein_g', 'Protein'],
                                    ['carbs_g', 'Carbs'],
                                    ['fiber_g', 'Fiber'],
                                    ['net_carbs_g', 'Net C'],
                                    ['fat_g', 'Fat'],
                                  ] as Array<[keyof MacroMealItem, string]>).map(([key, label]) => (
                                    <div key={key} className="space-y-0.5">
                                      <Label className="font-mono text-[10px] text-muted-foreground">{label}</Label>
                                      <Input
                                        value={String(it[key] ?? 0)}
                                        onChange={(e) =>
                                          patchItem(m.id, i, { [key]: Number(e.target.value) || 0 } as Partial<MacroMealItem>)
                                        }
                                        inputMode="decimal"
                                        className="font-mono text-xs h-8"
                                        aria-label={`Ingredient ${i + 1} ${label}`}
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}

                            <div className="font-mono text-[10px] text-muted-foreground">
                              NEW MEAL TOTAL: {r(editorTotals(draft).calories)} cal · {r(editorTotals(draft).protein_g)}P ·{' '}
                              {r(editorTotals(draft).carbs_g)}C · {r(editorTotals(draft).fat_g)}Fat
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="font-mono text-xs"
                                onClick={() => addItem(m.id)}
                              >
                                <Plus className="w-3 h-3 mr-1" /> ADD INGREDIENT
                              </Button>
                              <Button
                                size="sm"
                                className="font-mono text-xs"
                                onClick={() => saveItems(m.id)}
                                disabled={savingItems === m.id}
                              >
                                {savingItems === m.id ? (
                                  <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> SAVING</>
                                ) : (
                                  <><Check className="w-3 h-3 mr-1" /> SAVE</>
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="font-mono text-xs"
                                onClick={() => cancelEditItems(m.id)}
                              >
                                CANCEL
                              </Button>
                            </div>
                          </div>
                        )}

                        {!draft && isOpen && items.length > 0 && (
                          <div className="pl-6 space-y-1 border-l border-border/50">
                            {items.map((it, i) => (
                              <div key={`${m.id}-${i}`} className="font-mono text-xs">
                                <div className="text-foreground/90">
                                  {it.name}
                                  {it.portion && <span className="text-muted-foreground"> · {it.portion}</span>}
                                </div>
                                <div className="text-muted-foreground">
                                  {r(it.calories)} cal · {r(it.protein_g)}P · {r(it.carbs_g)}C · {r(it.fat_g)}Fat
                                </div>
                              </div>
                            ))}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="font-mono text-[10px] h-7 px-1"
                              onClick={() => startEditItems(m.id, items)}
                            >
                              <Pencil className="w-3 h-3 mr-1" /> EDIT INGREDIENTS
                            </Button>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              );
            })}
          </CardContent>
        </Card>


        {/* Forged Fuel chat */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm">FORGED FUEL</CardTitle>
            <CardDescription className="text-xs">
              Photo or text. Ask for guidance on the rest of the day any time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-3 max-h-[45vh] overflow-y-auto">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded p-3 text-sm ${
                    m.role === 'user'
                      ? 'bg-primary/10 border border-primary/30 ml-6'
                      : 'bg-background/50 mr-6'
                  }`}
                >
                  <div className="prose prose-sm prose-invert max-w-none font-mono">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <Loader2 className="w-3 h-3 animate-spin" /> Analyzing…
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="8oz grilled chicken, 1 cup jasmine rice, 1 tbsp olive oil"
              className="font-mono text-sm"
              rows={3}
            />
            <div className="flex gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhoto}
              />
              <Button
                variant="outline"
                className="font-mono"
                onClick={() => fileRef.current?.click()}
                disabled={sending}
              >
                <Camera className="w-4 h-4 mr-2" /> PHOTO
              </Button>
              <Button
                className="flex-1 font-mono"
                onClick={() => input.trim() && sendToCoach(input.trim())}
                disabled={sending || !input.trim()}
              >
                <Send className="w-4 h-4 mr-2" /> SEND
              </Button>
            </div>
            <Button
              variant="ghost"
              className="w-full font-mono text-xs text-muted-foreground"
              disabled={sending}
              onClick={() => sendToCoach('Give me guidance for the rest of my meals today.')}
            >
              Plan the rest of my day
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
