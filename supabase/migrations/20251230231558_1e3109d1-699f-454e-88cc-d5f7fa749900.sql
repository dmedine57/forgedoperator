-- Add onboarding fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS experience_level text NULL,
ADD COLUMN IF NOT EXISTS primary_goals text[] NULL,
ADD COLUMN IF NOT EXISTS focus_mode text NULL,
ADD COLUMN IF NOT EXISTS equipment text[] NULL,
ADD COLUMN IF NOT EXISTS limitations text[] NULL,
ADD COLUMN IF NOT EXISTS availability_days_per_week integer NULL,
ADD COLUMN IF NOT EXISTS session_length_pref text NULL,
ADD COLUMN IF NOT EXISTS onboarding_answers jsonb NULL,
ADD COLUMN IF NOT EXISTS current_activities text[] NULL,
ADD COLUMN IF NOT EXISTS lifting_template_pref text NULL,
ADD COLUMN IF NOT EXISTS run_baselines jsonb NULL,
ADD COLUMN IF NOT EXISTS bike_baselines jsonb NULL,
ADD COLUMN IF NOT EXISTS limitations_other text NULL;

-- Add check constraints
ALTER TABLE public.profiles
ADD CONSTRAINT profiles_experience_level_check 
CHECK (experience_level IS NULL OR experience_level IN ('beginner', 'intermediate', 'advanced'));

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_focus_mode_check 
CHECK (focus_mode IS NULL OR focus_mode IN ('strength', 'hybrid', 'endurance', 'crossfit', 'general'));

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_session_length_pref_check 
CHECK (session_length_pref IS NULL OR session_length_pref IN ('30_45', '45_60', '60_75'));

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_lifting_template_pref_check 
CHECK (lifting_template_pref IS NULL OR lifting_template_pref IN ('recommend', 'fb_3', 'ul_4', 'mg_5'));