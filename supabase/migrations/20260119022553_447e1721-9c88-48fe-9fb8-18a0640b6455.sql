-- Add comp_access column to subscription_status table
ALTER TABLE public.subscription_status 
ADD COLUMN IF NOT EXISTS comp_access boolean DEFAULT false;

-- Add comp_granted_at timestamp for audit trail
ALTER TABLE public.subscription_status 
ADD COLUMN IF NOT EXISTS comp_granted_at timestamp with time zone;

-- Add comp_granted_by to track who granted access
ALTER TABLE public.subscription_status 
ADD COLUMN IF NOT EXISTS comp_granted_by uuid REFERENCES auth.users(id);

-- Add comment for documentation
COMMENT ON COLUMN public.subscription_status.comp_access IS 'When true, user has complimentary/free access regardless of subscription status';
COMMENT ON COLUMN public.subscription_status.comp_granted_at IS 'Timestamp when comp access was granted';
COMMENT ON COLUMN public.subscription_status.comp_granted_by IS 'Admin user ID who granted comp access';

-- Create function for admins to check comp access (used by RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    auth.uid() = '4c93842a-9779-4432-bb7c-146d28bec5d5'::uuid
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
$$;

-- Allow admins to update any subscription_status row for comp access management
CREATE POLICY "Admins can update subscription status for comp access"
ON public.subscription_status
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());