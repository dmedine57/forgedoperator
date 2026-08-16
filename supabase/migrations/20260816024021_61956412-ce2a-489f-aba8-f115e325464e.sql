DROP POLICY "Users can update own event results" ON public.event_results;
CREATE POLICY "Users can update own event results" ON public.event_results
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY "Users can update own workouts" ON public.workouts;
CREATE POLICY "Users can update own workouts" ON public.workouts
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY "Admins can update reviews" ON public.reviews;
CREATE POLICY "Admins can update reviews" ON public.reviews
FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

REVOKE EXECUTE ON FUNCTION public.notify_new_review() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_new_review() FROM anon;
REVOKE EXECUTE ON FUNCTION public.notify_new_review() FROM authenticated;