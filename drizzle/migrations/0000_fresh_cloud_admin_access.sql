CREATE TYPE public.app_role AS ENUM ('admin', 'operator');
CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 email text,
 full_name text,
 avatar_url text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_select_own ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY roles_select_own ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE TABLE public.admin_bootstrap_invites (
 email text PRIMARY KEY,
 claimed_by uuid,
 claimed_at timestamptz
);
GRANT ALL ON public.admin_bootstrap_invites TO service_role;
ALTER TABLE public.admin_bootstrap_invites ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_bootstrap_invites (email) VALUES ('dmedine57@gmail.com');
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE FUNCTION public.initialize_cloud_admin_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE claimed_email text;
BEGIN
 IF TG_OP = 'INSERT' THEN
   INSERT INTO public.profiles (id, email, full_name) VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name') ON CONFLICT (id) DO NOTHING;
 END IF;
 IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL THEN
   UPDATE public.admin_bootstrap_invites SET claimed_by = NEW.id, claimed_at = now()
   WHERE email = lower(NEW.email) AND claimed_by IS NULL RETURNING email INTO claimed_email;
   IF claimed_email IS NOT NULL THEN
     INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT (user_id, role) DO NOTHING;
   END IF;
 END IF;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.initialize_cloud_admin_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.initialize_cloud_admin_user() TO service_role;
CREATE TRIGGER initialize_cloud_admin_on_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.initialize_cloud_admin_user();
CREATE TRIGGER initialize_cloud_admin_on_confirmation AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL) EXECUTE FUNCTION public.initialize_cloud_admin_user();