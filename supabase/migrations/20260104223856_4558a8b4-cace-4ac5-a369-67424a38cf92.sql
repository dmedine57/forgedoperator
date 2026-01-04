-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- Grant usage to postgres role
GRANT USAGE ON SCHEMA cron TO postgres;

-- Schedule weekly summary for Saturday 6pm CST (midnight UTC Sunday = 0 0 * * 0)
-- CST is UTC-6, so 6pm CST = midnight UTC (next day)
SELECT cron.schedule(
  'weekly-summary-email',
  '0 0 * * 0', -- Every Sunday at midnight UTC = Saturday 6pm CST
  $$
  SELECT net.http_post(
    url := 'https://gagrfdeyvuuhrmxcnoiy.supabase.co/functions/v1/send-weekly-summary',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);