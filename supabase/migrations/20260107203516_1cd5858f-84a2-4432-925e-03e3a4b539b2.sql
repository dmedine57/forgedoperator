-- Enable required extensions for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create a cron job to send review request emails daily at 10 AM CST (4 PM UTC)
-- This checks for users who registered exactly 15 days ago
SELECT cron.schedule(
  'send-review-request-daily',
  '0 16 * * *',
  $$
  SELECT net.http_post(
    url := 'https://gagrfdeyvuuhrmxcnoiy.supabase.co/functions/v1/send-review-request',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);