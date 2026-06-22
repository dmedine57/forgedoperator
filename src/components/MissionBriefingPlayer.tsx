import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Volume2, Pause, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MissionBriefingPlayerProps {
  title: string;
  items: Array<{ name?: string | null; sets?: number | null; reps?: string | null; intensity?: string | null }>;
  isDeloadWeek?: boolean;
}

function buildBriefingScript(title: string, items: MissionBriefingPlayerProps['items'], isDeloadWeek?: boolean): string {
  const tasks = items
    .filter((i) => i?.name)
    .map((i, idx) => {
      const parts: string[] = [`Task ${idx + 1}: ${i.name}`];
      if (i.sets && i.reps) parts.push(`${i.sets} sets of ${i.reps}`);
      if (i.intensity) parts.push(`at ${i.intensity}`);
      return parts.join(', ') + '.';
    })
    .join(' ');

  const intro = `Operator. Today's mission: ${title}.`;
  const deload = isDeloadWeek ? ' This is a deload week. Reduce volume and load as prescribed.' : '';
  const outro = ' Execute with precision. Mission begins on your command.';

  return `${intro}${deload} ${tasks}${outro}`;
}

export function MissionBriefingPlayer({ title, items, isDeloadWeek }: MissionBriefingPlayerProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const handlePlay = useCallback(async () => {
    // Toggle pause/play if already loaded
    if (audioRef.current && urlRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setPlaying(true);
        } catch (err) {
          console.error('Playback failed:', err);
        }
      }
      return;
    }

    setLoading(true);
    try {
      const text = buildBriefingScript(title, items, isDeloadWeek);
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      const projectUrl = (import.meta as any).env.VITE_SUPABASE_URL as string;
      const anonKey = (import.meta as any).env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

      const res = await fetch(`${projectUrl}/functions/v1/mission-briefing-tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${accessToken ?? anonKey}`,
        },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`TTS failed: ${res.status} ${errText}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setPlaying(false);
      audio.onpause = () => setPlaying(false);
      audio.onplay = () => setPlaying(true);

      await audio.play();
    } catch (err) {
      console.error('Briefing generation failed:', err);
      toast({
        variant: 'destructive',
        title: 'Briefing unavailable',
        description: 'Could not generate the audio briefing. Try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [title, items, isDeloadWeek, playing, toast]);

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handlePlay}
      disabled={loading}
      className="font-mono text-xs gap-2 border-primary/40 text-primary hover:bg-primary/10"
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          GENERATING...
        </>
      ) : playing ? (
        <>
          <Pause className="w-3.5 h-3.5" />
          PAUSE BRIEFING
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" />
          PLAY BRIEFING
        </>
      )}
    </Button>
  );
}

export default MissionBriefingPlayer;
