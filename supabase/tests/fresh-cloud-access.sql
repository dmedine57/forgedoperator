-- Run with the read_query tool; each result must be true.
SELECT
  (SELECT count(*) = 37 FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE') AS restored_schema,
  NOT has_table_privilege('authenticated', 'public.subscription_status', 'UPDATE') AS subscriptions_not_self_granted,
  NOT has_column_privilege('authenticated', 'public.subscription_status', 'stripe_customer_id', 'SELECT') AS stripe_ids_private,
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'macro_meals' AND cmd = 'SELECT' AND qual LIKE '%auth.uid%') AS private_meals,
  EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.mission_debriefs'::regclass AND conname = 'mission_debriefs_user_workout_key') AS summaries_can_save,
  EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.review_request_log'::regclass AND conname = 'review_request_log_user_key') AS review_requests_can_save;