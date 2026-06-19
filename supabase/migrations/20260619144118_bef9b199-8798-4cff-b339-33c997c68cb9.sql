-- Restrict client-side read access to sensitive Stripe identifiers on subscription_status.
-- Service role (edge functions / webhook) retains full access.
REVOKE SELECT (stripe_customer_id, stripe_subscription_id)
  ON public.subscription_status
  FROM PUBLIC, anon, authenticated;