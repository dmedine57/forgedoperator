-- =============================================
-- STRENGTH LOG TABLES FOR SET-BY-SET TRACKING
-- =============================================

-- Main log table: one row per completed workout session
CREATE TABLE public.strength_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  session_date date NOT NULL,
  program_key text,
  workout_id uuid,
  day_index integer,
  notes text,
  rpe integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Exercise-level data within a strength log
CREATE TABLE public.strength_log_exercises (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  strength_log_id uuid NOT NULL REFERENCES public.strength_logs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  exercise_key text,
  exercise_name text NOT NULL,
  slot_key text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Individual sets within an exercise
CREATE TABLE public.strength_log_sets (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  strength_log_exercise_id uuid NOT NULL REFERENCES public.strength_log_exercises(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  set_index integer NOT NULL DEFAULT 0,
  weight numeric,
  reps integer,
  rpe integer,
  is_complete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_strength_logs_user_date ON public.strength_logs(user_id, session_date);
CREATE INDEX idx_strength_log_exercises_log ON public.strength_log_exercises(strength_log_id);
CREATE INDEX idx_strength_log_sets_exercise ON public.strength_log_sets(strength_log_exercise_id);

-- Enable RLS on all tables
ALTER TABLE public.strength_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strength_log_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strength_log_sets ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES FOR strength_logs
-- =============================================

CREATE POLICY "Users can view own strength logs"
  ON public.strength_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strength logs"
  ON public.strength_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strength logs"
  ON public.strength_logs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strength logs"
  ON public.strength_logs FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES FOR strength_log_exercises
-- =============================================

CREATE POLICY "Users can view own strength log exercises"
  ON public.strength_log_exercises FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strength log exercises"
  ON public.strength_log_exercises FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strength log exercises"
  ON public.strength_log_exercises FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strength log exercises"
  ON public.strength_log_exercises FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES FOR strength_log_sets
-- =============================================

CREATE POLICY "Users can view own strength log sets"
  ON public.strength_log_sets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own strength log sets"
  ON public.strength_log_sets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own strength log sets"
  ON public.strength_log_sets FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own strength log sets"
  ON public.strength_log_sets FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_strength_logs_updated_at
  BEFORE UPDATE ON public.strength_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();