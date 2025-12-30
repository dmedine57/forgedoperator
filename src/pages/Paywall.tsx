import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase, getTrialDaysRemaining } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, Check, Zap, Clock } from 'lucide-react';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import type { SubscriptionPlan } from '@/lib/supabase';

const PLANS = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$9',
    period: '/month',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking'],
  },
  {
    id: 'quarterly',
    name: '3 Months',
    price: '$23',
    period: '/3 months',
    badge: 'SAVE 15%',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking', 'Priority support'],
  },
  {
    id: 'yearly',
    name: 'Annual',
    price: '$89',
    period: '/year',
    badge: 'BEST VALUE',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking', 'Priority support', 'Exclusive content'],
  },
];

export default function Paywall() {
  const { user, signOut, refreshProfile, subscription } = useAuth();
  const [debugOpen, setDebugOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();
  
  const trialDaysRemaining = getTrialDaysRemaining(subscription);
  const isTrialExpired = subscription?.status === 'expired' || 
    (subscription?.status === 'trialing' && trialDaysRemaining === 0);

  // Ensure subscription_status row exists on load
  useEffect(() => {
    const ensureSubscriptionRow = async () => {
      if (!supabase || !user) return;

      const { data: existing } = await supabase
        .from('subscription_status')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!existing) {
        const trialStartAt = new Date().toISOString();
        const trialEndAt = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
        
        await supabase
          .from('subscription_status')
          .insert({ 
            user_id: user.id, 
            status: 'trialing',
            trial_start_at: trialStartAt,
            trial_end_at: trialEndAt
          });
        await refreshProfile();
      }
    };

    ensureSubscriptionRow();
  }, [user, refreshProfile]);

  const handleSelectPlan = async (planId: string) => {
    if (!supabase || !user || isProcessing) return;
    
    setIsProcessing(true);
    
    // DEV behavior: upsert subscription_status with active status and selected plan
    const plan = planId as SubscriptionPlan;
    
    const { error } = await supabase
      .from('subscription_status')
      .upsert({
        user_id: user.id,
        status: 'active',
        plan: plan,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('Failed to activate subscription:', error);
      setIsProcessing(false);
      return;
    }

    await refreshProfile();
    navigate('/week');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

      {/* Debug Panel */}
      <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Logo with debug trigger */}
      <DebugLogoTrigger onTrigger={() => setDebugOpen(true)} className="mb-4 z-10">
        <div className="relative">
          <Shield className="w-10 h-10 text-primary" />
          <Crosshair className="w-5 h-5 text-accent absolute -bottom-1 -right-1" />
        </div>
        <div className="text-left">
          <h1 className="text-2xl font-mono font-bold tracking-wider text-foreground">
            {isTrialExpired ? 'TRIAL ENDED' : 'START YOUR MISSION'}
          </h1>
          <p className="text-xs font-mono text-muted-foreground tracking-[0.2em]">
            {isTrialExpired ? 'SUBSCRIBE TO CONTINUE' : '10-DAY FREE TRIAL'}
          </p>
        </div>
      </DebugLogoTrigger>

      {/* Trial Badge */}
      {!isTrialExpired && (
        <div className="flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-2 mb-4 z-10">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono text-primary">10-Day Free Trial • No card required</span>
        </div>
      )}

      <p className="text-sm font-mono text-muted-foreground mb-6 z-10 text-center max-w-md">
        {isTrialExpired 
          ? 'Your free trial has ended. Subscribe to continue your tactical fitness journey — all your progress is saved.'
          : 'Get full access to personalized training programs. Try free for 10 days, then choose a plan that works for you.'
        }
      </p>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl z-10 mb-6">
        {PLANS.map((plan) => (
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
              <Button
                onClick={() => handleSelectPlan(plan.id)}
                className="w-full font-mono"
                variant={plan.badge === 'BEST VALUE' ? 'default' : 'outline'}
                disabled={isProcessing}
              >
                <Zap className="w-4 h-4 mr-2" />
                {isProcessing ? 'PROCESSING...' : 'SELECT'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button 
        variant="ghost" 
        onClick={signOut}
        className="text-xs font-mono text-muted-foreground z-10"
      >
        Sign out
      </Button>

      {/* DEV-only debug button */}
      <button
        type="button"
        onClick={() => setDebugOpen(true)}
        className="mt-4 text-[10px] font-mono text-yellow-600/50 hover:text-yellow-600 z-10 underline"
      >
        [DEV] Open Debug Panel
      </button>
    </div>
  );
}
