-- Allow users to fully manage their own CrossFit logs (needed for resets and edits)
-- Use DO block to conditionally create policies only if they don't already exist

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'crossfit_logs' AND policyname = 'Users can update own crossfit logs'
  ) THEN
    CREATE POLICY "Users can update own crossfit logs"
    ON public.crossfit_logs
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'crossfit_logs' AND policyname = 'Users can delete own crossfit logs'
  ) THEN
    CREATE POLICY "Users can delete own crossfit logs"
    ON public.crossfit_logs
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'exercise_logs' AND policyname = 'Users can update own exercise logs'
  ) THEN
    CREATE POLICY "Users can update own exercise logs"
    ON public.exercise_logs
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'exercise_logs' AND policyname = 'Users can delete own exercise logs'
  ) THEN
    CREATE POLICY "Users can delete own exercise logs"
    ON public.exercise_logs
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END $$;