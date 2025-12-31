-- Add new columns to subscription_status for full Stripe sync
ALTER TABLE public.subscription_status 
  ADD COLUMN IF NOT EXISTS trial_ends_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS stripe_customer_id text NULL,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text NULL,
  ADD COLUMN IF NOT EXISTS current_period_end timestamptz NULL;

-- Update status column to use new values (INACTIVE, TRIAL, ACTIVE, CANCELED)
-- First ensure the column can hold the new values (it's already text, so we're good)