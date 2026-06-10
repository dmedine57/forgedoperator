import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import AppLogo from "@/components/AppLogo";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

/**
 * Client-side email confirmation handler.
 *
 * Email links point here with ?token_hash=...&type=...&next=...
 * We call verifyOtp() from the browser so that email-security prefetchers
 * (which don't run JS) can't consume the one-time token before the user clicks.
 */
export default function AuthConfirm() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "error">("verifying");
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const tokenHash = params.get("token_hash");
    const type = params.get("type") as
      | "signup"
      | "magiclink"
      | "recovery"
      | "invite"
      | "email"
      | "email_change"
      | null;
    const next = params.get("next") || "/";

    if (!supabase) {
      setStatus("error");
      setError("App not configured.");
      return;
    }

    if (!tokenHash || !type) {
      setStatus("error");
      setError("This confirmation link is missing required information.");
      return;
    }

    (async () => {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as any,
      });

      if (error) {
        setStatus("error");
        setError(
          error.message?.includes("expired") || error.message?.includes("invalid")
            ? "This confirmation link has expired or already been used. Please request a new one."
            : error.message
        );
        return;
      }

      // For password recovery, send them to /login so the recovery form renders.
      if (type === "recovery") {
        window.location.replace(next.startsWith("http") ? next : `${window.location.origin}${next}`);
        return;
      }

      // Successful email confirmation — AuthProvider will pick up the new session
      // and AppRouter will route them to onboarding / paywall as appropriate.
      navigate(next, { replace: true });
    })();
  }, [params, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <AppLogo size="xl" className={status === "verifying" ? "animate-pulse" : ""} />
      <div className="mt-6 text-center max-w-md">
        {status === "verifying" && (
          <>
            <h1 className="text-xl font-mono tracking-wider text-foreground mb-2">
              CONFIRMING ACCOUNT
            </h1>
            <p className="text-sm font-mono text-muted-foreground">
              Verifying your email...
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <div className="flex items-center justify-center mb-3 text-destructive">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-mono tracking-wider text-foreground mb-2">
              CONFIRMATION FAILED
            </h1>
            <p className="text-sm font-mono text-muted-foreground mb-4">
              {error}
            </p>
            <Button
              variant="outline"
              className="font-mono"
              onClick={() => navigate("/login", { replace: true })}
            >
              BACK TO SIGN IN
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
