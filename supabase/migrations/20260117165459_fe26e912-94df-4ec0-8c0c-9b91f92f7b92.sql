-- Add 'hyrox' to the modality enum in track_settings
-- The modality column likely uses a text check or enum. Let's add hyrox support.

-- First, let's ensure the track_settings table can accept 'hyrox' as a modality value
-- If it's using a CHECK constraint, we need to update it
-- If it's just a text field, no changes needed

-- Check if there's a constraint and update it to include 'hyrox'
DO $$
BEGIN
  -- Drop existing check constraint if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'track_settings_modality_check' 
    AND table_name = 'track_settings'
  ) THEN
    ALTER TABLE public.track_settings DROP CONSTRAINT track_settings_modality_check;
  END IF;
  
  -- Add updated check constraint with hyrox
  ALTER TABLE public.track_settings 
    ADD CONSTRAINT track_settings_modality_check 
    CHECK (modality IN ('lift', 'run', 'bike', 'crossfit', 'hyrox', 'rebuild'));
END $$;