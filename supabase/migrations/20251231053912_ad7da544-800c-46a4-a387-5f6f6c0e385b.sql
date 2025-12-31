-- Create session_completions table for unified completion tracking
CREATE TABLE public.session_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  scheduled_session_id uuid NOT NULL REFERENCES public.scheduled_sessions(id) ON DELETE CASCADE,
  session_date date NOT NULL,
  modality text NOT NULL CHECK (modality IN ('lift', 'run', 'bike', 'crossfit', 'conditioning')),
  summary jsonb NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_user_scheduled_session UNIQUE (user_id, scheduled_session_id)
);

-- Create index for efficient queries
CREATE INDEX idx_session_completions_user_date ON public.session_completions(user_id, session_date);
CREATE INDEX idx_session_completions_scheduled_session ON public.session_completions(scheduled_session_id);

-- Enable RLS
ALTER TABLE public.session_completions ENABLE ROW LEVEL SECURITY;

-- RLS policies for owner-only access
CREATE POLICY "Users can view own session completions"
ON public.session_completions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own session completions"
ON public.session_completions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own session completions"
ON public.session_completions FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own session completions"
ON public.session_completions FOR DELETE
USING (auth.uid() = user_id);