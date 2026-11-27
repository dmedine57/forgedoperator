-- Run with the read_query tool; every result must be true.
SELECT
  EXISTS (SELECT 1 FROM public.admin_bootstrap_invites WHERE email = 'dmedine57@gmail.com') AS requested_admin_invited,
  NOT has_table_privilege('anon', 'public.profiles', 'SELECT') AS anonymous_profiles_denied,
  NOT has_table_privilege('authenticated', 'public.user_roles', 'INSERT') AS self_promotion_denied,
  NOT has_table_privilege('authenticated', 'public.admin_bootstrap_invites', 'UPDATE') AS invitation_tampering_denied,
  EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND cmd = 'UPDATE' AND with_check LIKE '%auth.uid%') AS profile_owner_changes_denied,
  has_column_privilege('authenticated', 'public.profiles', 'full_name', 'UPDATE') AS display_name_edits_allowed,
  NOT has_function_privilege('anon', 'public.initialize_cloud_admin_user()', 'EXECUTE') AS anonymous_bootstrap_denied;