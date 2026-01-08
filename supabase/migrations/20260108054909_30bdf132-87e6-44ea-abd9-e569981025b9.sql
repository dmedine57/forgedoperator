-- Insert test changelog entries for email testing
INSERT INTO public.app_changelog (version, title, description, created_at, published)
VALUES 
  ('1.5.0', 'Heavy Partial + Dropset Training', 'Peak D variants now include heavy partial exercises with automatic dropsets for maximum power development. Exercises include Pin Squats, Rack Pulls, Board Press, and more.', now() - interval '1 day', true),
  ('1.4.9', 'CrossFit PR Tracking', 'You can now track your metcon PRs in the Personal Records section. All benchmark workouts are available for manual entry.', now() - interval '2 days', true),
  ('1.4.8', 'Exercise Library Expansion', 'Added Dumbbell Incline Y-Raise and other accessory exercises with full coaching cues and technique guidance.', now() - interval '3 days', true);