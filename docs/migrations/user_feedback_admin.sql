-- User Feedback Table with Admin-Only Access
-- Run this migration in your Supabase SQL Editor

-- 1. Create the user_feedback table
CREATE TABLE IF NOT EXISTS public.user_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (type IN ('bug', 'feature', 'other')),
    message TEXT NOT NULL,
    route TEXT,
    app_version TEXT,
    metadata JSONB,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'triaged', 'in_progress', 'done')),
    priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_feedback_created_at ON public.user_feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_feedback_status ON public.user_feedback(status);
CREATE INDEX IF NOT EXISTS idx_user_feedback_user_id ON public.user_feedback(user_id);

-- 3. Enable Row Level Security
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

-- 4. Create admin check function (specific to your admin user ID)
-- IMPORTANT: This uses your specific admin user ID for maximum security
CREATE OR REPLACE FUNCTION public.is_feedback_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    auth.uid() = '4c93842a-9779-4432-bb7c-146d28bec5d5'::uuid
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
$$;

-- 5. RLS Policy: Any authenticated user can INSERT their own feedback
CREATE POLICY "Users can insert own feedback"
ON public.user_feedback
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid() OR user_id IS NULL
);

-- 6. RLS Policy: Users can SELECT only their own feedback
CREATE POLICY "Users can view own feedback"
ON public.user_feedback
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
);

-- 7. RLS Policy: Admin can SELECT all feedback
CREATE POLICY "Admin can view all feedback"
ON public.user_feedback
FOR SELECT
TO authenticated
USING (
    public.is_feedback_admin()
);

-- 8. RLS Policy: Admin can UPDATE feedback (status, priority, admin_notes)
CREATE POLICY "Admin can update feedback"
ON public.user_feedback
FOR UPDATE
TO authenticated
USING (
    public.is_feedback_admin()
)
WITH CHECK (
    public.is_feedback_admin()
);

-- 9. Grant the admin role to your user (if not already done)
-- Uncomment and run this if you don't have the admin role yet:
-- INSERT INTO public.user_roles (user_id, role)
-- VALUES ('4c93842a-9779-4432-bb7c-146d28bec5d5', 'admin')
-- ON CONFLICT (user_id, role) DO NOTHING;

-- 10. Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_feedback_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_feedback_updated_at
    BEFORE UPDATE ON public.user_feedback
    FOR EACH ROW
    EXECUTE FUNCTION public.update_feedback_updated_at();
