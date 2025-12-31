-- Create run_logs table
CREATE TABLE public.run_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  session_date date NOT NULL,
  session_type text NOT NULL,
  duration_min numeric NULL,
  distance_mi numeric NULL,
  time_seconds integer NULL,
  rpe integer NULL,
  notes text NULL,
  week_number integer NULL,
  plan_key text NULL,
  program_instance_id uuid NULL REFERENCES public.program_instances(id) ON DELETE SET NULL,
  scheduled_session_id uuid NULL REFERENCES public.scheduled_sessions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create bike_logs table
CREATE TABLE public.bike_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  session_date date NOT NULL,
  session_type text NOT NULL,
  duration_min numeric NULL,
  distance_mi numeric NULL,
  distance_km numeric NULL,
  time_seconds integer NULL,
  rpe integer NULL,
  notes text NULL,
  week_number integer NULL,
  plan_key text NULL,
  program_instance_id uuid NULL REFERENCES public.program_instances(id) ON DELETE SET NULL,
  scheduled_session_id uuid NULL REFERENCES public.scheduled_sessions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add scheduled_session_id to crossfit_logs
ALTER TABLE public.crossfit_logs
ADD COLUMN IF NOT EXISTS scheduled_session_id uuid NULL REFERENCES public.scheduled_sessions(id) ON DELETE SET NULL;

ALTER TABLE public.crossfit_logs
ADD COLUMN IF NOT EXISTS program_instance_id uuid NULL REFERENCES public.program_instances(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX IF NOT EXISTS run_logs_user_id_idx ON public.run_logs (user_id);
CREATE INDEX IF NOT EXISTS run_logs_session_date_idx ON public.run_logs (session_date);
CREATE INDEX IF NOT EXISTS run_logs_scheduled_session_id_idx ON public.run_logs (scheduled_session_id);

CREATE INDEX IF NOT EXISTS bike_logs_user_id_idx ON public.bike_logs (user_id);
CREATE INDEX IF NOT EXISTS bike_logs_session_date_idx ON public.bike_logs (session_date);
CREATE INDEX IF NOT EXISTS bike_logs_scheduled_session_id_idx ON public.bike_logs (scheduled_session_id);

CREATE INDEX IF NOT EXISTS crossfit_logs_scheduled_session_id_idx ON public.crossfit_logs (scheduled_session_id);

-- Enable RLS on run_logs
ALTER TABLE public.run_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own run logs"
ON public.run_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own run logs"
ON public.run_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own run logs"
ON public.run_logs FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own run logs"
ON public.run_logs FOR DELETE
USING (auth.uid() = user_id);

-- Enable RLS on bike_logs
ALTER TABLE public.bike_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bike logs"
ON public.bike_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bike logs"
ON public.bike_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bike logs"
ON public.bike_logs FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bike logs"
ON public.bike_logs FOR DELETE
USING (auth.uid() = user_id);