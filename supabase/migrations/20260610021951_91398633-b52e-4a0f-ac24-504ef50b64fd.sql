CREATE TABLE IF NOT EXISTS public.gsc_inspection_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT now(),
  url text NOT NULL,
  verdict text,
  coverage_state text,
  indexing_state text,
  crawled_as text,
  last_crawl_time text,
  page_fetch_state text,
  robots_txt_state text,
  google_canonical text,
  user_canonical text,
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gsc_inspection_runs_url_ran_at_idx ON public.gsc_inspection_runs (url, ran_at DESC);
GRANT SELECT ON public.gsc_inspection_runs TO authenticated;
GRANT ALL ON public.gsc_inspection_runs TO service_role;
ALTER TABLE public.gsc_inspection_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read inspection runs" ON public.gsc_inspection_runs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.gsc_inspection_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT now(),
  change_count int NOT NULL DEFAULT 0,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gsc_inspection_summaries_ran_at_idx ON public.gsc_inspection_summaries (ran_at DESC);
GRANT SELECT ON public.gsc_inspection_summaries TO authenticated;
GRANT ALL ON public.gsc_inspection_summaries TO service_role;
ALTER TABLE public.gsc_inspection_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read inspection summaries" ON public.gsc_inspection_summaries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));