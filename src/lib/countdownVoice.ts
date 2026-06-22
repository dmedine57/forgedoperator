// Caches short ElevenLabs voice clips for the rest-timer countdown so
// "Three / Two / One / Go" plays instantly without per-tick network calls.

import { supabase } from '@/integrations/supabase/client';

type ClipKey = 'three' | 'two' | 'one' | 'go';

const CLIP_TEXT: Record<ClipKey, string> = {
  three: 'Three.',
  two: 'Two.',
  one: 'One.',
  go: 'Go!',
};

const cache: Partial<Record<ClipKey, string>> = {};
let preloadPromise: Promise<void> | null = null;

async function fetchClip(text: string): Promise<string> {
  const projectUrl = (import.meta as any).env.VITE_SUPABASE_URL as string;
  const anonKey = (import.meta as any).env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token ?? anonKey;

  const res = await fetch(`${projectUrl}/functions/v1/mission-briefing-tts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Countdown clip failed: ${res.status}`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export function preloadCountdownVoice(): Promise<void> {
  if (preloadPromise) return preloadPromise;
  preloadPromise = (async () => {
    // Sequential fetch to stay under ElevenLabs' 3-concurrent-request limit.
    const keys = Object.keys(CLIP_TEXT) as ClipKey[];
    for (const k of keys) {
      if (cache[k]) continue;
      try {
        cache[k] = await fetchClip(CLIP_TEXT[k]);
      } catch (err) {
        console.error('Countdown preload failed:', k, err);
      }
    }
  })();
  return preloadPromise;
}

export function playCountdownClip(key: ClipKey): void {
  const url = cache[key];
  if (!url) return; // not loaded yet — silently skip
  try {
    const audio = new Audio(url);
    audio.volume = 1;
    void audio.play().catch(() => {});
  } catch {
    // ignore
  }
}
