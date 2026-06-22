
CREATE OR REPLACE FUNCTION public.notify_new_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://gagrfdeyvuuhrmxcnoiy.supabase.co/functions/v1/notify-new-review',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY'
    ),
    body := jsonb_build_object(
      'type', 'INSERT',
      'table', 'reviews',
      'record', to_jsonb(NEW)
    )
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
AFTER INSERT ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.notify_new_review();
