-- Create authoritative track settings table (one row per user + modality)
CREATE TABLE IF NOT EXISTS public.track_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  modality TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  template_key TEXT NULL,
  days_per_week INTEGER NULL,
  training_days INTEGER[] NULL,
  start_date DATE NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT track_settings_user_modality_unique UNIQUE (user_id, modality)
);

-- Restrict modality values (static check is OK)
ALTER TABLE public.track_settings
  ADD CONSTRAINT track_settings_modality_check
  CHECK (modality IN ('lift','run','bike','crossfit'));

-- Helpful index for lookups
CREATE INDEX IF NOT EXISTS idx_track_settings_user_id ON public.track_settings (user_id);

-- Enable Row Level Security
ALTER TABLE public.track_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies (owner-only)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'track_settings' AND policyname = 'Users can view own track settings'
  ) THEN
    CREATE POLICY "Users can view own track settings"
    ON public.track_settings
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'track_settings' AND policyname = 'Users can insert own track settings'
  ) THEN
    CREATE POLICY "Users can insert own track settings"
    ON public.track_settings
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'track_settings' AND policyname = 'Users can update own track settings'
  ) THEN
    CREATE POLICY "Users can update own track settings"
    ON public.track_settings
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;
END$$;

-- updated_at trigger helper (idempotent)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_track_settings_updated_at ON public.track_settings;
CREATE TRIGGER update_track_settings_updated_at
BEFORE UPDATE ON public.track_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
