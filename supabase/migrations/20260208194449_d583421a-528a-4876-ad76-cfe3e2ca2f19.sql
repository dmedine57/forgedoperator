
-- Create swim_logs table (mirrors run_logs/bike_logs pattern)
CREATE TABLE public.swim_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_date DATE NOT NULL,
  session_type TEXT NOT NULL,
  duration_min NUMERIC NULL,
  distance_m INTEGER NULL,
  time_seconds INTEGER NULL,
  rpe INTEGER NULL,
  notes TEXT NULL,
  week_number INTEGER NULL,
  plan_key TEXT NULL,
  scheduled_session_id UUID NULL,
  program_instance_id UUID NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.swim_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own swim logs"
  ON public.swim_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own swim logs"
  ON public.swim_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own swim logs"
  ON public.swim_logs FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own swim logs"
  ON public.swim_logs FOR DELETE
  USING (auth.uid() = user_id);

-- Add swim_plan_key to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS swim_plan_key TEXT NULL DEFAULT 'swim_1600_2d';
