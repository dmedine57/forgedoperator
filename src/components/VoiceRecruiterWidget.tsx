import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import { Mic, PhoneOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const MARKETING_PATHS = ["/", "/pricing", "/compare", "/glossary", "/tracks"];

function isMarketingPath(pathname: string) {
  return MARKETING_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}


/**
 * Floating voice "recruiter" widget for marketing pages.
 * Users tap the mic to talk to an ElevenLabs Conversational AI agent.
 */
export function VoiceRecruiterWidget() {
  return (
    <ConversationProvider>
      <VoiceRecruiterWidgetInner />
    </ConversationProvider>
  );
}

function VoiceRecruiterWidgetInner() {
  const location = useLocation();
  const [isConnecting, setIsConnecting] = useState(false);

  const visible = isMarketingPath(location.pathname);


  const conversation = useConversation({
    onConnect: () => console.log("[recruiter] connected"),
    onDisconnect: () => console.log("[recruiter] disconnected"),
    onError: (err) => {
      console.error("[recruiter] error", err);
      toast.error("Voice connection lost. Try again.");
    },
  });

  const isConnected = conversation.status === "connected";
  const isSpeaking = conversation.isSpeaking;

  const start = useCallback(async () => {
    setIsConnecting(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anon = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const res = await fetch(
        `${supabaseUrl}/functions/v1/elevenlabs-conversation-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${anon}`,
            apikey: anon,
          },
        },
      );
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(`Token request failed: ${res.status} ${t}`);
      }
      const { token, agentId } = await res.json();
      if (!token || !agentId) throw new Error("Missing token or agentId");

      await conversation.startSession({
        conversationToken: token,
        connectionType: "webrtc",
      });
    } catch (err) {
      console.error("[recruiter] start error", err);
      toast.error(
        err instanceof Error && err.message.includes("Permission")
          ? "Microphone access denied."
          : "Couldn't connect to the recruiter.",
      );
    } finally {
      setIsConnecting(false);
    }
  }, [conversation]);

  const stop = useCallback(async () => {
    try {
      await conversation.endSession();
    } catch (err) {
      console.error("[recruiter] stop error", err);
    }
  }, [conversation]);

  if (!visible && !isConnected) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">

      {isConnected && (
        <div className="rounded-md border border-primary/30 bg-background/95 px-3 py-2 font-mono text-xs uppercase tracking-wider text-primary shadow-lg backdrop-blur">
          {isSpeaking ? "▶ Recruiter speaking…" : "● Listening…"}
        </div>
      )}

      <button
        type="button"
        onClick={isConnected ? stop : start}
        disabled={isConnecting}
        aria-label={isConnected ? "End voice chat" : "Talk to recruiter"}
        className={cn(
          "group relative flex items-center gap-3 rounded-full border-2 border-primary pl-4 pr-5 py-3 shadow-2xl transition-all hover:scale-105",
          !isConnected && !isConnecting && "recruiter-shimmer recruiter-halo text-foreground",
          isConnecting && "bg-background text-foreground",
          isConnected && "border-destructive bg-destructive text-destructive-foreground",
          isSpeaking && "animate-pulse",
        )}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          {isConnecting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isConnected ? (
            <PhoneOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </span>
        <span className="font-mono text-sm font-bold uppercase tracking-wider text-black">
          {isConnected ? "End call" : isConnecting ? "Connecting…" : "Talk to recruiter"}
        </span>
      </button>

    </div>
  );
}
