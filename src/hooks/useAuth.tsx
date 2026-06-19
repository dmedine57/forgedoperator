import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, Profile, AppRole, SubscriptionRecord, SubscriptionState, TRIAL_DURATION_DAYS } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: AppRole | null;
  subscription: SubscriptionRecord | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
  checkStripeSubscription: () => Promise<void>;
  updateOnboardingComplete: (complete: boolean) => Promise<{ error: Error | null }>;
  updateSubscriptionStatus: (status: SubscriptionState, plan?: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    if (!supabase) return;

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profileData) {
      setProfile(profileData);
    }

    // Fetch all roles for the user, prioritize 'admin' if present
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    if (roleData && roleData.length > 0) {
      // Check if user has admin role (prioritize it)
      const hasAdmin = roleData.some(r => r.role === 'admin');
      setRole(hasAdmin ? 'admin' : (roleData[0].role as AppRole));
    }

    // Note: stripe_customer_id and stripe_subscription_id are intentionally excluded;
    // they are not granted to authenticated users at the column level.
    const SUB_COLS = 'user_id,status,plan,updated_at,trial_ends_at,current_period_end,trial_used_at,comp_access,comp_granted_at,comp_granted_by';

    const { data: subscriptionData } = await supabase
      .from('subscription_status')
      .select(SUB_COLS)
      .eq('user_id', userId)
      .maybeSingle();

    if (subscriptionData) {
      // Check if trial has expired (for TRIAL status with trial_ends_at)
      const status = subscriptionData.status;
      if ((status === 'TRIAL' || status === 'trialing') && subscriptionData.trial_ends_at) {
        const trialEndDate = new Date(subscriptionData.trial_ends_at);
        if (new Date() > trialEndDate) {
          // Trial expired - update status
          const { data: updatedSub } = await supabase
            .from('subscription_status')
            .update({ status: 'INACTIVE', updated_at: new Date().toISOString() })
            .eq('user_id', userId)
            .select(SUB_COLS)
            .single();
          setSubscription((updatedSub as SubscriptionRecord) || { ...(subscriptionData as SubscriptionRecord), status: 'INACTIVE' });
          return;
        }
      }
      setSubscription(subscriptionData as SubscriptionRecord);
    } else {
      // Create INACTIVE subscription row for new users (they must go through paywall)
      const { data: newSub, error } = await supabase
        .from('subscription_status')
        .insert({ 
          user_id: userId, 
          status: 'INACTIVE',
        })
        .select(SUB_COLS)
        .single();

      if (!error && newSub) {
        setSubscription(newSub as SubscriptionRecord);
      }
    }
  };

  const refreshProfile = async () => {
    if (user && supabase) {
      await fetchProfile(user.id);
    }
  };

  // Check subscription status from Stripe
  const checkStripeSubscription = async () => {
    if (!supabase || !session) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) {
        console.error('Error checking Stripe subscription:', error);
        return;
      }
      
      // Refresh profile to get updated subscription_status from DB
      if (user) {
        await fetchProfile(user.id);
      }
    } catch (err) {
      console.error('Failed to check Stripe subscription:', err);
    }
  };

  useEffect(() => {
    if (!supabase) {
      console.error(
        'Supabase is not configured. Missing VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY.'
      );
      setLoading(false);
      return;
    }

    let isMounted = true;

    // Listener for ONGOING auth changes (sign in/out after initial load)
    // Does NOT control isLoading — that's handled by initializeAuth below
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        setSession(session);
        setUser(session?.user ?? null);

        if (!session?.user) {
          setProfile(null);
          setRole(null);
          setSubscription(null);
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          // Defer to avoid Supabase deadlock inside the callback
          setTimeout(() => {
            if (isMounted) fetchProfile(session.user.id);
          }, 0);
        }
      }
    );

    // INITIAL load: await all data before clearing the loading state
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!isMounted) return;

        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          await fetchProfile(session.user.id);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      authSubscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) {
      return {
        error: new Error(
          'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in project secrets.'
        ),
      };
    }

    const redirectUrl = `${window.location.origin}/`;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
        },
      },
    });

    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return {
        error: new Error(
          'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in project secrets.'
        ),
      };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error: error as Error | null };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    setRole(null);
    setSubscription(null);
  };

  const resetPassword = async (email: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') };
    }

    const redirectUrl = `${window.location.origin}/auth`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl,
    });

    return { error: error as Error | null };
  };

  const updatePassword = async (newPassword: string) => {
    if (!supabase) {
      return { error: new Error('Supabase not configured') };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    return { error: error as Error | null };
  };

  const updateOnboardingComplete = async (complete: boolean) => {
    if (!supabase || !user) {
      return { error: new Error('Not authenticated') };
    }

    const { error } = await supabase
      .from('profiles')
      .update({ onboarding_complete: complete, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    if (!error) {
      await refreshProfile();
    }

    return { error: error as Error | null };
  };

  const updateSubscriptionStatus = async (status: SubscriptionState, plan?: string) => {
    if (!supabase || !user) {
      return { error: new Error('Not authenticated') };
    }

    const updateData: Record<string, unknown> = { 
      status, 
      updated_at: new Date().toISOString() 
    };
    
    if (plan) {
      updateData.plan = plan;
    }

    // Try update first, then upsert if no row exists
    const { data: existing } = await supabase
      .from('subscription_status')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('subscription_status')
        .update(updateData)
        .eq('user_id', user.id);

      if (!error) {
        await refreshProfile();
      }
      return { error: error as Error | null };
    } else {
      const { error } = await supabase
        .from('subscription_status')
        .insert({ 
          user_id: user.id, 
          status,
          ...updateData 
        });

      if (!error) {
        await refreshProfile();
      }
      return { error: error as Error | null };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        subscription,
        loading,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updatePassword,
        checkStripeSubscription,
        refreshProfile,
        updateOnboardingComplete,
        updateSubscriptionStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
