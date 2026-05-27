CREATE TABLE public.hero_wod_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  wod_key TEXT NOT NULL,
  wod_name TEXT NOT NULL,
  completed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  score_type TEXT NOT NULL,
  time_seconds INTEGER,
  rounds INTEGER,
  reps INTEGER,
  scaled TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.hero_wod_results TO authenticated;
GRANT ALL ON public.hero_wod_results TO service_role;

ALTER TABLE public.hero_wod_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own hero wod results"
  ON public.hero_wod_results FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hero wod results"
  ON public.hero_wod_results FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hero wod results"
  ON public.hero_wod_results FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own hero wod results"
  ON public.hero_wod_results FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_hero_wod_results_user_wod ON public.hero_wod_results(user_id, wod_key);