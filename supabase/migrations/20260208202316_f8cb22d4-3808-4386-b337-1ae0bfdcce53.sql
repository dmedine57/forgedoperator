-- Drop the existing check constraint and recreate with 'swim' included
ALTER TABLE public.track_settings DROP CONSTRAINT track_settings_modality_check;

ALTER TABLE public.track_settings ADD CONSTRAINT track_settings_modality_check 
  CHECK (modality IN ('lift', 'run', 'bike', 'crossfit', 'hyrox', 'rebuild', 'swim'));