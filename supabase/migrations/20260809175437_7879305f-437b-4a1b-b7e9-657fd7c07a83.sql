CREATE TABLE public.macro_profiles (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  age integer,
  sex text,
  height_in numeric,
  weight_lb numeric,
  goal_weight_lb numeric,
  primary_goal text,
  weekly_training text,
  calorie_target integer,
  protein_target integer,
  carb_pref text,
  fat_pref text,
  dietary_restrictions text,
  medical_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.macro_profiles TO authenticated;
GRANT ALL ON public.macro_profiles TO service_role;

ALTER TABLE public.macro_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own macro profile" ON public.macro_profiles
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_macro_profiles_updated_at
  BEFORE UPDATE ON public.macro_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.macro_meals (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT (now()::date),
  meal_type text NOT NULL DEFAULT 'snacks',
  meal_name text NOT NULL,
  description text,
  calories numeric NOT NULL DEFAULT 0,
  protein_g numeric NOT NULL DEFAULT 0,
  carbs_g numeric NOT NULL DEFAULT 0,
  fiber_g numeric NOT NULL DEFAULT 0,
  net_carbs_g numeric NOT NULL DEFAULT 0,
  fat_g numeric NOT NULL DEFAULT 0,
  is_estimate boolean NOT NULL DEFAULT true,
  is_planned boolean NOT NULL DEFAULT false,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.macro_meals TO authenticated;
GRANT ALL ON public.macro_meals TO service_role;

ALTER TABLE public.macro_meals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own macro meals" ON public.macro_meals
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX macro_meals_user_date_idx ON public.macro_meals (user_id, log_date);

CREATE TRIGGER update_macro_meals_updated_at
  BEFORE UPDATE ON public.macro_meals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.macro_addon_status (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'INACTIVE',
  current_period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.macro_addon_status TO authenticated;
GRANT ALL ON public.macro_addon_status TO service_role;

ALTER TABLE public.macro_addon_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own macro addon status" ON public.macro_addon_status
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TRIGGER update_macro_addon_status_updated_at
  BEFORE UPDATE ON public.macro_addon_status
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();