-- Create conditioning_logs table
CREATE TABLE public.conditioning_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  session_date date NOT NULL,
  conditioning_type text NOT NULL,
  status text NOT NULL DEFAULT 'completed',
  duration_min numeric NULL,
  modality text NULL,
  rpe integer NULL,
  notes text NULL,
  week_number integer NULL,
  program_instance_id uuid NULL REFERENCES public.program_instances(id) ON DELETE SET NULL,
  scheduled_session_id uuid NULL REFERENCES public.scheduled_sessions(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create indexes
CREATE INDEX conditioning_logs_user_id_idx ON public.conditioning_logs (user_id);
CREATE INDEX conditioning_logs_session_date_idx ON public.conditioning_logs (session_date);
CREATE INDEX conditioning_logs_scheduled_session_id_idx ON public.conditioning_logs (scheduled_session_id);

-- Enable RLS
ALTER TABLE public.conditioning_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own conditioning logs"
ON public.conditioning_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own conditioning logs"
ON public.conditioning_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own conditioning logs"
ON public.conditioning_logs
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own conditioning logs"
ON public.conditioning_logs
FOR DELETE
USING (auth.uid() = user_id);