import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Shield, Crosshair, CheckCircle, Loader2 } from 'lucide-react';

export default function BillingSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshProfile } = useAuth();
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const processCheckout = async () => {
      const sessionId = searchParams.get('session_id');
      
      if (sessionId) {
        // Give webhook time to process
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Refresh profile to get updated subscription status
        await refreshProfile();
      }
      
      setIsProcessing(false);
      
      // Redirect to week after a brief delay
      setTimeout(() => {
        navigate('/week', { replace: true });
      }, 2000);
    };

    processCheckout();
  }, [searchParams, refreshProfile, navigate]);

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

      {/* Success Card */}
      <div className="bg-card/80 border border-primary/30 rounded-lg p-8 text-center max-w-md">
        {isProcessing ? (
          <>
            <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-mono font-bold text-foreground mb-2">
              PROCESSING...
            </h2>
            <p className="text-sm font-mono text-muted-foreground">
              Setting up your subscription
            </p>
          </>
        ) : (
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
      </div>
    </div>
  );
}
