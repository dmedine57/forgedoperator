-- Enable the required extensions for HTTP calls
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create trigger function to notify on new user registration
CREATE OR REPLACE FUNCTION public.notify_new_registration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Call the edge function asynchronously
  PERFORM net.http_post(
    url := 'https://gagrfdeyvuuhrmxcnoiy.supabase.co/functions/v1/notify-new-registration',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY'
    ),
    body := jsonb_build_object(
      'type', 'INSERT',
      'table', 'profiles',
      'schema', 'public',
      'record', jsonb_build_object(
        'id', NEW.id,
        'email', NEW.email,
        'full_name', NEW.full_name,
        'created_at', NEW.created_at
      )
    )
  );
  
  RETURN NEW;
END;
$$;

-- Create the trigger on profiles table
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_registration();