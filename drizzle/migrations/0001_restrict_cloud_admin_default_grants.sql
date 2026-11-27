REVOKE ALL ON public.profiles, public.user_roles, public.admin_bootstrap_invites FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.profiles, public.user_roles, public.admin_bootstrap_invites TO service_role;