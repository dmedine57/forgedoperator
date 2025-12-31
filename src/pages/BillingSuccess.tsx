import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Shield, Crosshair, CheckCircle, Loader2 } from 'lucide-react';
import { hasAppAccess } from '@/lib/supabase';

const POLL_INTERVAL_MS = 2000; // Check every 2 seconds
const MAX_POLL_DURATION_MS = 30000; // Stop after 30 seconds

export default function BillingSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshProfile, subscription, checkStripeSubscription } = useAuth();
  const [status, setStatus] = useState<'polling' | 'success' | 'timeout'>('polling');
  const [secondsRemaining, setSecondsRemaining] = useState(Math.ceil(MAX_POLL_DURATION_MS / 1000));
  const pollStartRef = useRef<number>(Date.now());

  const pollSubscription = useCallback(async (): Promise<boolean> => {
    try {
      await checkStripeSubscription?.();
      await refreshProfile();
      return hasAppAccess(subscription);
    } catch (error) {
      console.error('Polling error:', error);
      return false;
    }
  }, [checkStripeSubscription, refreshProfile, subscription]);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) {
      navigate('/paywall', { replace: true });
      return;
    }

    let intervalId: NodeJS.Timeout;
    let countdownId: NodeJS.Timeout;

    const startPolling = async () => {
      pollStartRef.current = Date.now();

      // Countdown timer for UI
      countdownId = setInterval(() => {
        const elapsed = Date.now() - pollStartRef.current;
        const remaining = Math.max(0, Math.ceil((MAX_POLL_DURATION_MS - elapsed) / 1000));
        setSecondsRemaining(remaining);
      }, 1000);

      // Initial check after short delay for webhook
      await new Promise(resolve => setTimeout(resolve, 2000));
      const initialSuccess = await pollSubscription();
      if (initialSuccess) {
        setStatus('success');
        clearInterval(countdownId);
        setTimeout(() => navigate('/week', { replace: true }), 1500);
        return;
      }

      // Continue polling
      intervalId = setInterval(async () => {
        const elapsed = Date.now() - pollStartRef.current;

        if (elapsed >= MAX_POLL_DURATION_MS) {
          clearInterval(intervalId);
          clearInterval(countdownId);
          setStatus('timeout');
          return;
        }

        const success = await pollSubscription();
        if (success) {
          clearInterval(intervalId);
          clearInterval(countdownId);
          setStatus('success');
          setTimeout(() => navigate('/week', { replace: true }), 1500);
        }
      }, POLL_INTERVAL_MS);
    };

    startPolling();

    return () => {
      clearInterval(intervalId);
      clearInterval(countdownId);
    };
  }, [searchParams, pollSubscription, navigate]);

  // Also re-check when subscription updates from context
  useEffect(() => {
    if (status === 'polling' && hasAppAccess(subscription)) {
      setStatus('success');
      setTimeout(() => navigate('/week', { replace: true }), 1500);
    }
  }, [subscription, status, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="relative">
          <Shield className="w-10 h-10 text-primary" />
          <Crosshair className="w-5 h-5 text-accent absolute -bottom-1 -right-1" />
        </div>
        <div className="text-left">
          <h1 className="text-2xl font-mono font-bold tracking-wider text-foreground">
            FORGED
          </h1>
          <p className="text-xs font-mono text-muted-foreground tracking-[0.2em]">
            TACTICAL FITNESS
          </p>
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-card/80 border border-primary/30 rounded-lg p-8 text-center max-w-md">
        {status === 'polling' && (
          <>
            <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-mono font-bold text-foreground mb-2">
              SYNCING SUBSCRIPTION...
            </h2>
            <p className="text-sm font-mono text-muted-foreground mb-2">
              Waiting for payment confirmation
            </p>
            <p className="text-xs font-mono text-primary">
              Checking... ({secondsRemaining}s remaining)
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-xl font-mono font-bold text-foreground mb-2">
              MISSION ACTIVATED
            </h2>
            <p className="text-sm font-mono text-muted-foreground mb-4">
              Your 10-day free trial has started. You'll only be charged after the trial ends.
            </p>
            <p className="text-xs font-mono text-primary">
              Redirecting to your training...
            </p>
          </>
        )}

        {status === 'timeout' && (
          <>
            <Loader2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-mono font-bold text-foreground mb-2">
              STILL PROCESSING
            </h2>
            <p className="text-sm font-mono text-muted-foreground mb-4">
              Your payment was received but sync is taking longer than expected. 
              Try refreshing in a moment.
            </p>
            <button
              onClick={() => {
                setStatus('polling');
                setSecondsRemaining(Math.ceil(MAX_POLL_DURATION_MS / 1000));
                pollStartRef.current = Date.now();
              }}
              className="text-sm font-mono text-primary underline hover:text-primary/80"
            >
              Retry sync
            </button>
          </>
        )}
      </div>
    </div>
  );
}
