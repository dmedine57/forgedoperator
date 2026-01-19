-- Allow admins to SELECT all subscription_status rows for comp access management
CREATE POLICY "Admins can view all subscription status"
ON public.subscription_status
FOR SELECT
TO authenticated
USING (public.is_admin() OR auth.uid() = user_id);