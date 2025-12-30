-- Ensure required profile columns exist (idempotent)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS height_in integer,
  ADD COLUMN IF NOT EXISTS weight_lb integer,
  ADD COLUMN IF NOT EXISTS training_days integer[];

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS experience_level text,
  ADD COLUMN IF NOT EXISTS primary_goals text[],
  ADD COLUMN IF NOT EXISTS focus_mode text,
  ADD COLUMN IF NOT EXISTS equipment text[],
  ADD COLUMN IF NOT EXISTS limitations text[],
  ADD COLUMN IF NOT EXISTS availability_days_per_week integer,
  ADD COLUMN IF NOT EXISTS session_length_pref text,
  ADD COLUMN IF NOT EXISTS onboarding_answers jsonb,
  ADD COLUMN IF NOT EXISTS current_activities text[],
  ADD COLUMN IF NOT EXISTS lifting_template_pref text,
  ADD COLUMN IF NOT EXISTS run_baselines jsonb,
  ADD COLUMN IF NOT EXISTS bike_baselines jsonb,
  ADD COLUMN IF NOT EXISTS limitations_other text;

-- Fix/ensure Profiles UPDATE policy is strict and correct
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Users can update own profile'
  ) THEN
    EXECUTE 'DROP POLICY "Users can update own profile" ON public.profiles';
  END IF;
END $$;

CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Program instances + scheduled sessions (track seeding)
CREATE TABLE IF NOT EXISTS public.program_instances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  track_id text NOT NULL,
  template_key text NULL,
  status text NOT NULL DEFAULT 'active',
  settings jsonb NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id)
);

ALTER TABLE public.program_instances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own program_instances"
ON public.program_instances
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own program_instances"
ON public.program_instances
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own program_instances"
ON public.program_instances
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own program_instances"
ON public.program_instances
FOR DELETE
USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.scheduled_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  program_instance_id uuid NOT NULL,
  session_date date NOT NULL,
  payload jsonb NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, program_instance_id, session_date)
);

ALTER TABLE public.scheduled_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own scheduled_sessions"
ON public.scheduled_sessions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scheduled_sessions"
ON public.scheduled_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scheduled_sessions"
ON public.scheduled_sessions
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own scheduled_sessions"
ON public.scheduled_sessions
FOR DELETE
USING (auth.uid() = user_id);

-- Keep updated_at fresh on program_instances
CREATE OR REPLACE FUNCTION public.update_program_instances_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_program_instances_updated_at ON public.program_instances;
CREATE TRIGGER update_program_instances_updated_at
BEFORE UPDATE ON public.program_instances
FOR EACH ROW
EXECUTE FUNCTION public.update_program_instances_updated_at();
