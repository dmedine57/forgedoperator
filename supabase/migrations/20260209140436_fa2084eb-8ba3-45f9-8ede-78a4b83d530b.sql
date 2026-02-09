
-- Create event_results table for tracking race/event performance
CREATE TABLE public.event_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_key TEXT NOT NULL,
  total_time_seconds INTEGER NOT NULL,
  swim_time_seconds INTEGER,
  bike_time_seconds INTEGER,
  run_time_seconds INTEGER,
  notes TEXT,
  completed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.event_results ENABLE ROW LEVEL SECURITY;

-- Users can only see their own results
CREATE POLICY "Users can view own event results"
  ON public.event_results FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own event results"
  ON public.event_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own event results"
  ON public.event_results FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own event results"
  ON public.event_results FOR DELETE
  USING (auth.uid() = user_id);

-- Index for efficient queries
CREATE INDEX idx_event_results_user_event ON public.event_results (user_id, event_key, completed_at DESC);
