
CREATE TABLE public.review_request_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  initial_sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  followup_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);
GRANT SELECT ON public.review_request_log TO authenticated;
GRANT ALL ON public.review_request_log TO service_role;
ALTER TABLE public.review_request_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view review request log" ON public.review_request_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
