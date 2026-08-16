CREATE TABLE public.macro_favorite_meals (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  meal_name text NOT NULL,
  meal_type text NOT NULL DEFAULT 'lunch',
  description text,
  calories numeric NOT NULL DEFAULT 0,
  protein_g numeric NOT NULL DEFAULT 0,
  carbs_g numeric NOT NULL DEFAULT 0,
  fiber_g numeric NOT NULL DEFAULT 0,
  net_carbs_g numeric NOT NULL DEFAULT 0,
  fat_g numeric NOT NULL DEFAULT 0,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  use_count integer NOT NULL DEFAULT 0,
  last_used_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.macro_favorite_meals TO authenticated;
GRANT ALL ON public.macro_favorite_meals TO service_role;

ALTER TABLE public.macro_favorite_meals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own favorite meals"
ON public.macro_favorite_meals
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_macro_favorite_meals_user ON public.macro_favorite_meals (user_id, last_used_at DESC NULLS LAST);

CREATE TRIGGER update_macro_favorite_meals_updated_at
BEFORE UPDATE ON public.macro_favorite_meals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();