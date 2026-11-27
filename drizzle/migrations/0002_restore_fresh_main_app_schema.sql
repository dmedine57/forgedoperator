CREATE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
DO $restore$
DECLARE t text; definition text; owner_column text; command text; condition text;
BEGIN
FOR t, definition IN SELECT * FROM (VALUES
('app_changelog','created_at timestamptz NOT NULL DEFAULT now(), description text, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), published boolean NOT NULL DEFAULT false, title text NOT NULL, version text'),
('bike_logs','created_at timestamptz NOT NULL DEFAULT now(), distance_km numeric, distance_mi numeric, duration_min numeric, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, plan_key text, program_instance_id uuid, rpe numeric, scheduled_session_id uuid, session_date date NOT NULL, session_type text NOT NULL, time_seconds numeric, user_id uuid NOT NULL, week_number integer'),
('conditioning_logs','conditioning_type text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), duration_min numeric, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), modality text, notes text, program_instance_id uuid, rpe numeric, scheduled_session_id uuid, session_date date NOT NULL, status text NOT NULL DEFAULT ''completed'', user_id uuid NOT NULL, week_number integer'),
('crossfit_logs','created_at timestamptz DEFAULT now(), day_number integer NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), metcon_name text, metcon_score text, metcon_score_type text, notes text, plan_key text NOT NULL, program_instance_id uuid, rpe numeric, scale_option text, scheduled_session_id uuid, session_date date NOT NULL, strength_exercise text, strength_reps integer, strength_weight_lb numeric, user_id uuid NOT NULL, week_number integer NOT NULL'),
('event_results','bike_time_seconds numeric, completed_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(), event_key text NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, run_time_seconds numeric, swim_time_seconds numeric, total_time_seconds numeric NOT NULL, user_id uuid NOT NULL'),
('exercise_logs','created_at timestamptz NOT NULL DEFAULT now(), exercise_name text NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reps integer, rpe numeric, user_id uuid NOT NULL, weight numeric, workout_log_id uuid NOT NULL'),
('exercise_progress','exercise_name text NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), last_completed_at timestamptz, last_reps integer, last_rpe numeric, last_sets integer, last_weight numeric, streak_success integer NOT NULL DEFAULT 0, suggested_weight numeric, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL'),
('gsc_inspection_runs','coverage_state text, crawled_as text, created_at timestamptz NOT NULL DEFAULT now(), google_canonical text, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), indexing_state text, last_crawl_time text, page_fetch_state text, ran_at timestamptz NOT NULL DEFAULT now(), raw jsonb, robots_txt_state text, url text NOT NULL, user_canonical text, verdict text'),
('gsc_inspection_summaries','change_count integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ran_at timestamptz NOT NULL DEFAULT now(), summary jsonb NOT NULL'),
('hero_wod_results','completed_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, reps integer, rounds integer, scaled text, score_type text NOT NULL, time_seconds numeric, user_id uuid NOT NULL, wod_key text NOT NULL, wod_name text NOT NULL'),
('hyrox_logs','avg_run_pace text, avg_station_time numeric, conditioning_name text, conditioning_score text, conditioning_type text, created_at timestamptz NOT NULL DEFAULT now(), day_number integer NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, plan_key text NOT NULL, program_instance_id uuid, rpe numeric, running_splits jsonb, scale_option text, scheduled_session_id uuid, session_date date NOT NULL, session_type text, station_times jsonb, strength_exercise text, strength_reps integer, strength_weight_lb numeric, total_time_seconds numeric, user_id uuid NOT NULL, week_number integer NOT NULL'),
('macro_addon_status','created_at timestamptz NOT NULL DEFAULT now(), current_period_end timestamptz, status text NOT NULL DEFAULT ''INACTIVE'', updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid PRIMARY KEY'),
('macro_favorite_meals','calories numeric NOT NULL DEFAULT 0, carbs_g numeric NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), description text, fat_g numeric NOT NULL DEFAULT 0, fiber_g numeric NOT NULL DEFAULT 0, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), items jsonb NOT NULL DEFAULT ''[]''::jsonb, last_used_at timestamptz, meal_name text NOT NULL, meal_type text NOT NULL DEFAULT ''snacks'', net_carbs_g numeric NOT NULL DEFAULT 0, protein_g numeric NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now(), use_count integer NOT NULL DEFAULT 0, user_id uuid NOT NULL'),
('macro_meals','calories numeric NOT NULL DEFAULT 0, carbs_g numeric NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), description text, fat_g numeric NOT NULL DEFAULT 0, fiber_g numeric NOT NULL DEFAULT 0, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), is_estimate boolean NOT NULL DEFAULT true, is_planned boolean NOT NULL DEFAULT false, items jsonb NOT NULL DEFAULT ''[]''::jsonb, log_date date NOT NULL DEFAULT current_date, meal_name text NOT NULL, meal_type text NOT NULL DEFAULT ''snacks'', net_carbs_g numeric NOT NULL DEFAULT 0, photo_path text, protein_g numeric NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL'),
('macro_profiles','age integer, calorie_target integer, carb_pref text, created_at timestamptz NOT NULL DEFAULT now(), dietary_restrictions text, fat_pref text, goal_weight_lb numeric, height_in numeric, medical_notes text, primary_goal text, protein_target integer, sex text, timezone text, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid PRIMARY KEY, weekly_training text, weight_lb numeric'),
('mission_debriefs','avg_rpe numeric, created_at timestamptz DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, total_exercises integer NOT NULL DEFAULT 0, total_reps integer NOT NULL DEFAULT 0, total_volume numeric NOT NULL DEFAULT 0, user_id uuid NOT NULL, workout_log_id uuid NOT NULL, workout_title text'),
('program_instances','created_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), settings jsonb, status text NOT NULL DEFAULT ''active'', template_key text, track_id text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL'),
('review_request_log','created_at timestamptz NOT NULL DEFAULT now(), email text NOT NULL, followup_sent_at timestamptz, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), initial_sent_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL'),
('reviews','approved boolean NOT NULL DEFAULT true, body text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), display_name text NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5), title text, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid'),
('run_logs','created_at timestamptz NOT NULL DEFAULT now(), distance_mi numeric, duration_min numeric, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, plan_key text, program_instance_id uuid, rpe numeric, scheduled_session_id uuid, session_date date NOT NULL, session_type text NOT NULL, time_seconds numeric, user_id uuid NOT NULL, week_number integer'),
('scheduled_sessions','created_at timestamptz NOT NULL DEFAULT now(), day_index integer, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), modality text, payload jsonb, program_instance_id uuid NOT NULL, session_date date NOT NULL, title text, user_id uuid NOT NULL'),
('session_completions','completed_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), modality text NOT NULL, scheduled_session_id uuid NOT NULL, session_date date NOT NULL, summary jsonb, user_id uuid NOT NULL'),
('strength_log_exercises','created_at timestamptz NOT NULL DEFAULT now(), exercise_key text, exercise_name text NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_index integer NOT NULL DEFAULT 0, slot_key text, strength_log_id uuid NOT NULL, user_id uuid NOT NULL'),
('strength_log_sets','created_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), is_complete boolean NOT NULL DEFAULT false, reps integer, rpe numeric, set_index integer NOT NULL DEFAULT 0, strength_log_exercise_id uuid NOT NULL, user_id uuid NOT NULL, weight numeric'),
('strength_logs','created_at timestamptz NOT NULL DEFAULT now(), day_index integer, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, program_key text, rpe numeric, session_date date NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL, workout_id uuid'),
('subscription_status','comp_access boolean DEFAULT false, comp_granted_at timestamptz, comp_granted_by uuid, current_period_end timestamptz, plan text, status text NOT NULL DEFAULT ''INACTIVE'', stripe_customer_id text, stripe_subscription_id text, trial_ends_at timestamptz, trial_used_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid PRIMARY KEY'),
('swim_logs','created_at timestamptz NOT NULL DEFAULT now(), distance_m numeric, duration_min numeric, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, plan_key text, program_instance_id uuid, rpe numeric, scheduled_session_id uuid, session_date date NOT NULL, session_type text NOT NULL, time_seconds numeric, user_id uuid NOT NULL, week_number integer'),
('track_settings','days_per_week integer, enabled boolean NOT NULL DEFAULT false, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), modality text NOT NULL CHECK (modality IN (''lift'',''run'',''bike'',''crossfit'',''conditioning'',''swim'',''hyrox'',''rebuild'')), start_date date, template_key text, training_days integer[], updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL'),
('training_blocks','block_sequence integer DEFAULT 1, created_at timestamptz DEFAULT now(), deload_enabled boolean DEFAULT true, deload_week integer DEFAULT 4, end_date date, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), modality text DEFAULT ''lift'', start_date date, status text DEFAULT ''active'', template_key text, title text, training_days integer[], user_id uuid NOT NULL, variant_cycle integer DEFAULT 1, weeks integer DEFAULT 4'),
('user_feedback','admin_notes text, app_version text, created_at timestamptz NOT NULL DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), message text NOT NULL, metadata jsonb, priority text, route text, status text NOT NULL DEFAULT ''new'', type text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid'),
('week_schedules','created_at timestamptz NOT NULL DEFAULT now(), days jsonb NOT NULL, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), updated_at timestamptz NOT NULL DEFAULT now(), user_id uuid NOT NULL, week_start_date date NOT NULL'),
('workout_items','id uuid PRIMARY KEY DEFAULT gen_random_uuid(), intensity text, item_type text, name text, notes text, order_index integer, reps text, rest_seconds integer, sets integer, slot_key text, user_id uuid NOT NULL, workout_id uuid NOT NULL'),
('workout_logs','completed_at timestamptz DEFAULT now(), id uuid PRIMARY KEY DEFAULT gen_random_uuid(), notes text, rpe numeric, user_id uuid NOT NULL, workout_id uuid NOT NULL'),
('workouts','block_id uuid NOT NULL, created_at timestamptz DEFAULT now(), day_index integer, id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text, user_id uuid NOT NULL')
) AS definitions(name, sql) LOOP
EXECUTE format('CREATE TABLE public.%I (%s)', t, definition);
EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
IF t = 'subscription_status' THEN
 EXECUTE 'GRANT SELECT (user_id,status,plan,updated_at,trial_ends_at,current_period_end,trial_used_at,comp_access,comp_granted_at,comp_granted_by) ON public.subscription_status TO authenticated';
ELSIF t IN ('macro_addon_status','review_request_log','gsc_inspection_runs','gsc_inspection_summaries','app_changelog') THEN
 EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
ELSE
 EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON public.%I TO authenticated', t);
END IF;
IF t IN ('reviews','app_changelog') THEN EXECUTE format('GRANT SELECT ON public.%I TO anon', t); END IF;
EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
IF position('user_id uuid' in definition) > 0 THEN
 EXECUTE format('CREATE INDEX %I ON public.%I(user_id)', t || '_user_idx',t);
 condition := 'user_id = (select auth.uid())';
ELSE condition := '(select public.has_role((select auth.uid()), ''admin''))'; END IF;
IF t = 'reviews' THEN
 EXECUTE 'CREATE POLICY reviews_read_public ON public.reviews FOR SELECT TO anon USING (approved)';
 condition := 'approved OR user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), ''admin''))';
ELSIF t = 'app_changelog' THEN
 EXECUTE 'CREATE POLICY changelog_read_public ON public.app_changelog FOR SELECT TO anon USING (published)';
 condition := 'published OR (select public.has_role((select auth.uid()), ''admin''))';
ELSIF t IN ('review_request_log','user_feedback') THEN condition := condition || ' OR (select public.has_role((select auth.uid()), ''admin''))'; END IF;
EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (%s)', t || '_select', t, condition);
IF t NOT IN ('subscription_status','macro_addon_status','review_request_log','gsc_inspection_runs','gsc_inspection_summaries','app_changelog') THEN
 condition := 'user_id = (select auth.uid())';
 FOREACH command IN ARRAY ARRAY['INSERT','UPDATE','DELETE'] LOOP
  IF t = 'reviews' AND command IN ('UPDATE','DELETE') THEN condition := '(select public.has_role((select auth.uid()), ''admin''))'; END IF;
  IF t IN ('macro_profiles','macro_meals','macro_favorite_meals') THEN
    condition := 'user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.macro_addon_status WHERE user_id = (select auth.uid()) AND status = ''ACTIVE'')';
  END IF;
  IF command = 'INSERT' THEN EXECUTE format('CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)',t || '_insert',t,condition);
  ELSIF command = 'UPDATE' THEN EXECUTE format('CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)',t || '_update',t,condition,condition);
  ELSE EXECUTE format('CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING (%s)',t || '_delete',t,condition); END IF;
 END LOOP;
END IF;
IF position('updated_at timestamptz' in definition) > 0 THEN EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()',t || '_updated',t); END IF;
END LOOP;
END;
$restore$;
ALTER TABLE public.profiles
 ADD COLUMN onboarding_complete boolean NOT NULL DEFAULT false,
 ADD COLUMN availability_days_per_week integer,
 ADD COLUMN bike_baselines jsonb,
 ADD COLUMN bike_plan_key text,
 ADD COLUMN crossfit_days integer[],
 ADD COLUMN crossfit_explanation_seen boolean NOT NULL DEFAULT false,
 ADD COLUMN crossfit_plan_enabled boolean NOT NULL DEFAULT false,
 ADD COLUMN crossfit_plan_key text,
 ADD COLUMN crossfit_start_date date,
 ADD COLUMN current_activities text[],
 ADD COLUMN equipment text[],
 ADD COLUMN experience_level text,
 ADD COLUMN focus_mode text,
 ADD COLUMN height_in numeric,
 ADD COLUMN lift_plan_enabled boolean NOT NULL DEFAULT true,
 ADD COLUMN lifting_days_per_week integer,
 ADD COLUMN lifting_template_pref text,
 ADD COLUMN limitations text[],
 ADD COLUMN limitations_other text,
 ADD COLUMN onboarding_answers jsonb,
 ADD COLUMN primary_goals text[],
 ADD COLUMN run_baselines jsonb,
 ADD COLUMN run_plan_key text,
 ADD COLUMN session_length_pref text,
 ADD COLUMN swim_plan_key text,
 ADD COLUMN training_days integer[],
 ADD COLUMN training_focus text,
 ADD COLUMN weight_lb numeric;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;
CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()));
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
ALTER TABLE public.program_instances ADD UNIQUE(user_id,track_id);
ALTER TABLE public.track_settings ADD UNIQUE(user_id,modality);
ALTER TABLE public.exercise_progress ADD UNIQUE(user_id,exercise_name);
ALTER TABLE public.session_completions ADD UNIQUE(user_id,scheduled_session_id);
ALTER TABLE public.scheduled_sessions ADD UNIQUE(user_id,program_instance_id,session_date);
ALTER TABLE public.week_schedules ADD UNIQUE(user_id,week_start_date);
CREATE INDEX macro_meals_user_date_idx ON public.macro_meals(user_id,log_date);
DO $parents$
DECLARE r record;
BEGIN
FOR r IN SELECT * FROM (VALUES
('workouts','block_id','training_blocks'),('workout_items','workout_id','workouts'),('workout_logs','workout_id','workouts'),('exercise_logs','workout_log_id','workout_logs'),('mission_debriefs','workout_log_id','workout_logs'),('strength_log_exercises','strength_log_id','strength_logs'),('strength_log_sets','strength_log_exercise_id','strength_log_exercises'),('scheduled_sessions','program_instance_id','program_instances')
) AS links(child,col,parent) LOOP
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = r.parent || '_id_user_unique') THEN
 EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I UNIQUE (id,user_id)',r.parent,r.parent || '_id_user_unique'); END IF;
 EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I,user_id) REFERENCES public.%I(id,user_id) ON DELETE CASCADE',r.child,r.child || '_' || r.col || '_fkey',r.col,r.parent);
 EXECUTE format('CREATE INDEX %I ON public.%I(%I)',r.child || '_' || r.col || '_idx',r.child,r.col);
END LOOP;
END;
$parents$;
CREATE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role((select auth.uid()),'admin'); $$;
CREATE FUNCTION public.is_feedback_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.has_role((select auth.uid()),'admin'); $$;
REVOKE EXECUTE ON FUNCTION public.is_admin(),public.is_feedback_admin() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_admin(),public.is_feedback_admin() TO authenticated,service_role;
CREATE FUNCTION public.grant_cloud_admin_app_access() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
 IF NEW.role = 'admin' THEN
 INSERT INTO public.subscription_status(user_id,status,comp_access,comp_granted_at) VALUES(NEW.user_id,'ACTIVE',true,now()) ON CONFLICT(user_id) DO UPDATE SET comp_access=true,comp_granted_at=now();
 INSERT INTO public.macro_addon_status(user_id,status) VALUES(NEW.user_id,'ACTIVE') ON CONFLICT(user_id) DO UPDATE SET status='ACTIVE';
 END IF; RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.grant_cloud_admin_app_access() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.grant_cloud_admin_app_access() TO service_role;
CREATE TRIGGER grant_cloud_admin_app_access AFTER INSERT ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.grant_cloud_admin_app_access();
CREATE OR REPLACE FUNCTION public.initialize_cloud_admin_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE claimed_email text;
BEGIN
 IF TG_OP = 'INSERT' THEN
 INSERT INTO public.profiles(id,email,full_name) VALUES(NEW.id,NEW.email,NEW.raw_user_meta_data->>'full_name') ON CONFLICT(id) DO NOTHING;
 INSERT INTO public.subscription_status(user_id,status) VALUES(NEW.id,'INACTIVE') ON CONFLICT(user_id) DO NOTHING;
 END IF;
 IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL THEN
 UPDATE public.admin_bootstrap_invites SET claimed_by=NEW.id,claimed_at=now() WHERE email=lower(NEW.email) AND claimed_by IS NULL RETURNING email INTO claimed_email;
 IF claimed_email IS NOT NULL THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING; END IF;
 END IF; RETURN NEW;
END; $$;
INSERT INTO public.subscription_status(user_id,status,comp_access) SELECT p.id,CASE WHEN r.user_id IS NOT NULL THEN 'ACTIVE' ELSE 'INACTIVE' END,r.user_id IS NOT NULL FROM public.profiles p LEFT JOIN public.user_roles r ON r.user_id=p.id AND r.role='admin' ON CONFLICT(user_id) DO NOTHING;
INSERT INTO public.macro_addon_status(user_id,status) SELECT user_id,'ACTIVE' FROM public.user_roles WHERE role='admin' ON CONFLICT(user_id) DO NOTHING;