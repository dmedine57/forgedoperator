-- Schedule weekly app updates email for Sunday 7 AM CST (13:00 UTC)
SELECT cron.schedule(
  'send-app-updates-weekly',
  '0 13 * * 0',
  $$
  SELECT net.http_post(
    url := 'https://gagrfdeyvuuhrmxcnoiy.supabase.co/functions/v1/send-app-updates',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);