import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase, isDevToolsEnabled } from '@/lib/supabase';
import { PLAN_DETAILS, TRIAL_DAYS } from '@/lib/stripeConfig';
import { isNativeApp, openWebsitePage } from '@/lib/platform';
import { trackPlanClick } from '@/lib/analytics';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Zap, Clock, Loader2, AlertCircle, Globe } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import KilroyFooter from '@/components/KilroyFooter';
import { toast } from 'sonner';

export default function Paywall() {
  const { user, signOut, refreshProfile, subscription, checkStripeSubscription, loading } = useAuth();
  const [debugOpen, setDebugOpen] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [refreshingAccess, setRefreshingAccess] = useState(false);
  const [restoringAccess, setRestoringAccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nativeApp = isNativeApp();
  
  // Check if user has an expired subscription (had trial or was active before)
  const hasExpiredSubscription = subscription?.status === 'INACTIVE' || 
    subscription?.status === 'CANCELED' ||
    subscription?.status === 'expired';

  // Show loading state while auth is being fetched
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">LOADING...</div>
      </div>
    );
  }

  // Handle checkout canceled
  useEffect(() => {
    if (searchParams.get('checkout') === 'canceled') {
      toast.info('Checkout canceled. You can try again when ready.');
    }
  }, [searchParams]);

  // Ensure subscription_status row exists on load
  useEffect(() => {
    const ensureSubscriptionRow = async () => {
      if (!supabase || !user) return;

      const { data: existing } = await supabase
        .from('subscription_status')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!existing) {
        await supabase
          .from('subscription_status')
          .insert({ 
            user_id: user.id, 
            status: 'INACTIVE',
          });
        await refreshProfile();
      }
    };

    ensureSubscriptionRow();
  }, [user, refreshProfile]);

  // Returning customers are reconnected to the subscription they already pay for.
  const restoreExistingSubscription = async () => {
    if (!supabase) return false;
    const { data, error } = await supabase.functions.invoke('check-subscription');
    if (error || !data?.subscribed) return false;
    await refreshProfile();
    toast.success('Existing subscription found. Access restored.');
    navigate('/week');
    return true;
  };

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setRestoringAccess(true);
    restoreExistingSubscription()
      .catch((err) => console.error('Restore access error:', err))
      .finally(() => {
        if (!cancelled) setRestoringAccess(false);
      });
    return () => {
      cancelled = true;
    };
    // Runs once per signed-in account.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSelectPlan = async (planId: string) => {
    if (!supabase || !user || processingPlan) return;

    const plan = PLAN_DETAILS.find((p) => p.id === planId);
    trackPlanClick(planId, plan?.name ?? planId, 'paywall', plan?.price);

    setProcessingPlan(planId);
    
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId },
      });

      if (error) throw error;

      if (data?.alreadySubscribed) {
        const restored = await restoreExistingSubscription();
        if (!restored) {
          toast.info('You already have a subscription under this email. Tap "Refresh access" to unlock the app.');
        }
        return;
      }

      if (data?.url) {
        // Redirect to Stripe Checkout in same tab
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to start checkout. Please try again.');
    } finally {
      setProcessingPlan(null);
    }
  };


  const handleRefreshAccess = async () => {
    if (!supabase || !user || refreshingAccess) return;

    setRefreshingAccess(true);
    try {
      await checkStripeSubscription?.();
      await refreshProfile();
      toast.success('Subscription synced. Redirecting…');
      navigate('/week');
    } catch (error) {
      console.error('Refresh access error:', error);
      toast.error('Could not refresh subscription status yet. Please try again in a moment.');
    } finally {
      setRefreshingAccess(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

      {/* Debug Panel - only in dev mode */}
      {isDevToolsEnabled && (
        <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />
      )}

      {/* Logo with debug trigger */}
      <DebugLogoTrigger onTrigger={() => setDebugOpen(true)} className="mb-4 z-10">
        <AppLogo size="lg" />
        <div className="text-left">
          <h1 className="text-2xl font-mono font-bold tracking-wider text-foreground">
            {hasExpiredSubscription ? 'SUBSCRIPTION REQUIRED' : 'START YOUR MISSION'}
          </h1>
          <p className="text-xs font-mono text-muted-foreground tracking-[0.2em]">
            {hasExpiredSubscription ? 'SUBSCRIBE TO CONTINUE' : `${TRIAL_DAYS}-DAY FREE TRIAL`}
          </p>
        </div>
      </DebugLogoTrigger>

      {/* Trial Info Badge */}
      {!hasExpiredSubscription && (
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-2 mb-4 z-10">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono text-primary">{TRIAL_DAYS}-Day Free Trial • Card required</span>
        </div>
      )}

      <p className="text-sm font-mono text-muted-foreground mb-2 z-10 text-center max-w-md">
        {hasExpiredSubscription 
          ? 'Your trial or subscription has ended. Subscribe to continue your tactical fitness journey — all your progress is saved.'
          : 'Get full access to personalized training programs. Try free for 10 days, then your plan begins.'
        }
      </p>
      
      {/* Trial terms */}
      {!hasExpiredSubscription && (
        <div className="flex items-start gap-2 bg-muted/30 border border-border/50 rounded px-3 py-2 mb-6 z-10 max-w-md">
          <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs font-mono text-muted-foreground">
            Start a {TRIAL_DAYS}-day free trial. Cancel anytime before day {TRIAL_DAYS} to avoid being charged.
          </p>
        </div>
      )}

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl z-10 mb-6">
        {PLAN_DETAILS.map((plan) => (
          <Card
            key={plan.id}
            className={`bg-card/80 backdrop-blur-sm border-border/50 relative ${
              plan.badge === 'BEST VALUE' ? 'border-primary/50 ring-1 ring-primary/30' : ''
            }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-0.5 rounded font-mono text-xs">
                {plan.badge}
              </div>
            )}
            <CardHeader className="text-center pb-2">
              <CardTitle className="font-mono text-lg">{plan.name.toUpperCase()}</CardTitle>
              <CardDescription className="font-mono">
                <span className="text-2xl font-bold text-foreground">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm font-mono text-muted-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              {!nativeApp && (
                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  className="w-full font-mono"
                  variant={plan.badge === 'BEST VALUE' ? 'default' : 'outline'}
                  disabled={!!processingPlan || restoringAccess}
                >
                  {processingPlan === plan.id ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      LOADING...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      {hasExpiredSubscription ? 'SUBSCRIBE' : 'START FREE TRIAL'}
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {restoringAccess && (
        <p className="flex items-center gap-2 text-xs font-mono text-muted-foreground z-10 mb-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          Checking for an existing subscription…
        </p>
      )}

      {nativeApp && (
        <div className="w-full max-w-md z-10 mb-6 space-y-3 bg-card/80 backdrop-blur-sm border border-primary/40 rounded-lg p-4">
          <p className="text-xs font-mono text-muted-foreground text-center">
            Subscriptions are managed on the Forged Operator website. Open it, start
            your {TRIAL_DAYS}-day free trial, then come back here and tap
            &ldquo;Refresh access&rdquo; to unlock the app.
          </p>
          <Button
            className="w-full font-mono"
            onClick={() => openWebsitePage('/pricing')}
          >
            <Globe className="w-4 h-4 mr-2" />
            SUBSCRIBE ON FORGEDOPERATOR.COM
          </Button>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 z-10">
        <Button
          variant="outline"
          onClick={handleRefreshAccess}
          disabled={refreshingAccess || !!processingPlan}
          className="text-xs font-mono"
        >
          {refreshingAccess ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              REFRESHING…
            </>
          ) : (
            'Already started your trial? Refresh access'
          )}
        </Button>

        <Button 
          variant="ghost" 
          onClick={signOut}
          className="text-xs font-mono text-muted-foreground"
        >
          Sign out
        </Button>
      </div>

      {/* DEV-only debug button */}
      {isDevToolsEnabled && (
        <button
          type="button"
          onClick={() => setDebugOpen(true)}
          className="mt-4 text-[10px] font-mono text-yellow-600/50 hover:text-yellow-600 z-10 underline"
        >
          [DEV] Open Debug Panel
        </button>
      )}

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
