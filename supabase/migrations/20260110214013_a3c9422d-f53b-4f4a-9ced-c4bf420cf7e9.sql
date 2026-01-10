-- Add column to track if user has ever used their trial
ALTER TABLE public.subscription_status 
ADD COLUMN IF NOT EXISTS trial_used_at timestamptz DEFAULT NULL;

-- Mark users who have already had a trial (status is TRIAL, trialing, or has trial_ends_at set)
UPDATE public.subscription_status 
SET trial_used_at = COALESCE(trial_ends_at, updated_at)
WHERE trial_used_at IS NULL 
  AND (status IN ('TRIAL', 'trialing') OR trial_ends_at IS NOT NULL);

-- Also mark users with past_due or expired subscriptions (they had a trial that ended)
UPDATE public.subscription_status 
SET trial_used_at = COALESCE(trial_ends_at, updated_at)
WHERE trial_used_at IS NULL 
  AND status IN ('expired', 'INACTIVE', 'CANCELED')
  AND stripe_subscription_id IS NOT NULL;