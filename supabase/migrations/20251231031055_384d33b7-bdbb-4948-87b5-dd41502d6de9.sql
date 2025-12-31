-- Add missing slot_key column for exercise progression tracking
ALTER TABLE public.workout_items 
ADD COLUMN IF NOT EXISTS slot_key text;