-- Create a table to store app changelog entries
CREATE TABLE public.app_changelog (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  version VARCHAR(20),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  published BOOLEAN NOT NULL DEFAULT true
);

-- Enable RLS
ALTER TABLE public.app_changelog ENABLE ROW LEVEL SECURITY;

-- Public read policy (anyone can view published changelogs)
CREATE POLICY "Anyone can view published changelog entries" 
ON public.app_changelog 
FOR SELECT 
USING (published = true);

-- Admin-only write policy (has_role takes user_id first, then role)
CREATE POLICY "Admins can insert changelog entries" 
ON public.app_changelog 
FOR INSERT 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update changelog entries" 
ON public.app_changelog 
FOR UPDATE 
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete changelog entries" 
ON public.app_changelog 
FOR DELETE 
USING (public.has_role(auth.uid(), 'admin'));

-- Create index for faster date-range queries
CREATE INDEX idx_app_changelog_created_at ON public.app_changelog(created_at DESC);