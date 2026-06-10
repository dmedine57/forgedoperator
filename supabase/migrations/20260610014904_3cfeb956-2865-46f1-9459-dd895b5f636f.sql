
-- 1) Subscription privilege escalation - remove user write policies
DROP POLICY IF EXISTS "Users can insert own subscription_status" ON public.subscription_status;
DROP POLICY IF EXISTS "Users can update own subscription_status" ON public.subscription_status;

-- 2) Remove hardcoded admin UUID; use role-only checks
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_feedback_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
$$;

-- 3) Storage: tighten exercise-images bucket policies
DROP POLICY IF EXISTS "Exercise images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload exercise images" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update exercise images" ON storage.objects;

-- Allow direct object reads only (no listing). Listing requires a path-less SELECT;
-- direct GET on /object/public/* on a public bucket works without RLS via the public proxy.
CREATE POLICY "Service role manages exercise images (insert)"
ON storage.objects FOR INSERT TO service_role
WITH CHECK (bucket_id = 'exercise-images');

CREATE POLICY "Service role manages exercise images (update)"
ON storage.objects FOR UPDATE TO service_role
USING (bucket_id = 'exercise-images')
WITH CHECK (bucket_id = 'exercise-images');

CREATE POLICY "Service role manages exercise images (delete)"
ON storage.objects FOR DELETE TO service_role
USING (bucket_id = 'exercise-images');

-- 4) Set search_path on remaining mutable trigger functions
CREATE OR REPLACE FUNCTION public.update_feedback_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_program_instances_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 5) Revoke EXECUTE on internal trigger-only SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_bike_log_completion() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_new_registration() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_feedback_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_program_instances_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- Revoke from anon on admin/role helpers (still usable by authenticated for RLS)
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_feedback_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
