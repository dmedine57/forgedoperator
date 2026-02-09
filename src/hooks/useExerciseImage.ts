import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const imageCache = new Map<string, string>();
const pendingRequests = new Map<string, Promise<string | null>>();

export function useExerciseImage(exerciseKey: string | null) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!exerciseKey) {
      setImageUrl(null);
      return;
    }

    // Check cache first
    const cached = imageCache.get(exerciseKey);
    if (cached) {
      setImageUrl(cached);
      return;
    }

    // Check if image already exists in storage (fast path)
    const checkExisting = async () => {
      const extensions = ['png', 'jpg', 'webp'];
      for (const ext of extensions) {
        const { data } = supabase.storage
          .from('exercise-images')
          .getPublicUrl(`${exerciseKey}.${ext}`);

        try {
          const resp = await fetch(data.publicUrl, { method: 'HEAD' });
          if (resp.ok) {
            imageCache.set(exerciseKey, data.publicUrl);
            setImageUrl(data.publicUrl);
            return true;
          }
        } catch {
          // continue
        }
      }
      return false;
    };

    checkExisting().then((found) => {
      if (!found) {
        setImageUrl(null);
      }
    });
  }, [exerciseKey]);

  const generateImage = async (exerciseName: string) => {
    if (!exerciseKey || isLoading) return;

    // Deduplicate concurrent requests
    const existing = pendingRequests.get(exerciseKey);
    if (existing) {
      const url = await existing;
      if (url) setImageUrl(url);
      return;
    }

    setIsLoading(true);
    setError(null);

    const request = (async () => {
      try {
        const { data, error: fnError } = await supabase.functions.invoke(
          'generate-exercise-image',
          { body: { exerciseKey, exerciseName } }
        );

        if (fnError) throw new Error(fnError.message);
        if (data?.error) throw new Error(data.error);

        const url = data?.imageUrl;
        if (url) {
          imageCache.set(exerciseKey, url);
          setImageUrl(url);
        }
        return url || null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to generate image';
        setError(msg);
        console.error('Exercise image generation error:', msg);
        return null;
      } finally {
        setIsLoading(false);
        pendingRequests.delete(exerciseKey!);
      }
    })();

    pendingRequests.set(exerciseKey, request);
    await request;
  };

  return { imageUrl, isLoading, error, generateImage };
}
