-- Cleanup duplicate active training blocks: keep only newest per user
WITH ranked AS (
  SELECT id, user_id,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM public.training_blocks
  WHERE status = 'active'
)
UPDATE public.training_blocks
SET status = 'completed'
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);