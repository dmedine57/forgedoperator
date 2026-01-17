-- Create hyrox_logs table for HYROX session logging
CREATE TABLE public.hyrox_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_date DATE NOT NULL,
  plan_key TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  week_number INTEGER NOT NULL,
  session_type TEXT,
  -- Strength logging
  strength_exercise TEXT,
  strength_weight_lb NUMERIC,
  strength_reps INTEGER,
  -- Conditioning logging
  conditioning_name TEXT,
  conditioning_score TEXT,
  conditioning_type TEXT,
  scale_option TEXT,
  -- General
  rpe INTEGER,
  notes TEXT,
  program_instance_id UUID,
  scheduled_session_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hyrox_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own hyrox logs"
ON public.hyrox_logs
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own hyrox logs"
ON public.hyrox_logs
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own hyrox logs"
ON public.hyrox_logs
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own hyrox logs"
ON public.hyrox_logs
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_hyrox_logs_user_date ON public.hyrox_logs (user_id, session_date);