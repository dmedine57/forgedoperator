-- Create storage bucket for exercise illustrations
INSERT INTO storage.buckets (id, name, public)
VALUES ('exercise-images', 'exercise-images', true);

-- Allow anyone to view exercise images (public bucket)
CREATE POLICY "Exercise images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'exercise-images');

-- Allow service role to upload (edge function uses service role)
CREATE POLICY "Service role can upload exercise images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'exercise-images');

CREATE POLICY "Service role can update exercise images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'exercise-images');
