import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isSupabaseConfigured, configSource, isDevToolsEnabled, isProductionMisconfigured } from '@/lib/supabase';
import DevSupabaseConfig from '@/components/DevSupabaseConfig';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, AlertCircle, Lock } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import KilroyFooter from '@/components/KilroyFooter';
import SEOHead from '@/components/SEOHead';
import { z } from 'zod';

const authSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Name must be at least 2 characters').optional()
});

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    signIn,
    signUp,
    resetPassword,
    updatePassword,
    loading
  } = useAuth();
  const { toast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  // Check for recovery mode synchronously on initial render (before any redirects)
  const [isRecoveryMode, setIsRecoveryMode] = useState(() => {
    const hash = window.location.hash;
    return hash.includes('type=recovery');
  });

  // Debug panel state
  const [debugPanelOpen, setDebugPanelOpen] = useState(false);

  // Check for ?tab=signup to default to registration tab
  const searchParams = new URLSearchParams(location.search);
  const defaultTab = searchParams.get('tab') === 'signup' ? 'signup' : 'signin';

  // Only redirect if user is logged in AND not in recovery mode
  useEffect(() => {
    if (user && !loading && !isRecoveryMode) {
      navigate('/');
    }
  }, [user, loading, navigate, isRecoveryMode]);
  const validateForm = (isSignUp: boolean) => {
    try {
      authSchema.parse({
        email,
        password,
        fullName: isSignUp ? fullName : undefined
      });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(false)) return;
    setIsSubmitting(true);
    const {
      error
    } = await signIn(email, password);
    setIsSubmitting(false);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: error.message === 'Invalid login credentials' ? 'Invalid email or password. Please try again.' : error.message
      });
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !z.string().email().safeParse(email).success) {
      setErrors({ email: 'Please enter a valid email address' });
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    const { error } = await resetPassword(email);
    setIsSubmitting(false);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Reset Failed',
        description: error.message
      });
    } else {
      toast({
        title: 'Reset Email Sent',
        description: 'Check your email for a password reset link.'
      });
      setShowForgotPassword(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' });
      return;
    }
    if (password !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    const { error } = await updatePassword(password);
    setIsSubmitting(false);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message
      });
    } else {
      toast({
        title: 'Password Updated',
        description: 'Your password has been changed successfully.'
      });
      setIsRecoveryMode(false);
      navigate('/');
    }
  };
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(true)) return;
    setIsSubmitting(true);
    const {
      error
    } = await signUp(email, password, fullName);
    setIsSubmitting(false);
    if (error) {
      let message = error.message;
      if (error.message.includes('already registered')) {
        message = 'This email is already registered. Please sign in instead.';
      }
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: message
      });
    } else {
      toast({
        title: 'Registration Successful',
        description: 'Check your email to confirm your account. If you don\'t see it, check your spam or junk folder.'
      });
    }
  };

  // Production misconfiguration error screen
  if (isProductionMisconfigured) {
    return <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card border-destructive/50">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <AlertCircle className="w-16 h-16 text-destructive" />
            </div>
            <CardTitle className="text-xl font-mono text-destructive">
              Configuration Error
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              App misconfigured. Please contact support.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>;
  }
  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">
          <AppLogo size="xl" className="animate-spin" />
        </div>
      </div>;
  }
  return <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <SEOHead 
        title="Log In"
        description="Sign in to Forged Operator to access your structured training programs. Track your lifting, running, cycling, and CrossFit progress."
        path="/login"
      />
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
      
      {/* Tactical corner accents */}
      <div className="absolute top-4 left-4 w-16 h-16 border-l-2 border-t-2 border-primary/30" />
      <div className="absolute top-4 right-4 w-16 h-16 border-r-2 border-t-2 border-primary/30" />
      <div className="absolute bottom-4 left-4 w-16 h-16 border-l-2 border-b-2 border-primary/30" />
      <div className="absolute bottom-4 right-4 w-16 h-16 border-r-2 border-b-2 border-primary/30" />

      {/* Logo and Title - Uses DebugLogoTrigger only in dev mode */}
      {isDevToolsEnabled ? <DebugLogoTrigger onTrigger={() => setDebugPanelOpen(true)} className="mb-8 z-10">
          <AppLogo size="xl" />
          <div className="text-left">
            <p className="text-3xl font-mono font-bold tracking-wider text-foreground" aria-hidden="true">
              FORGED OPERATOR
            </p>
            <p className="text-xs font-mono text-muted-foreground tracking-[0.3em]">TACTICAL TRAINING PLATFORM</p>
          </div>
        </DebugLogoTrigger> : <div className="flex items-center gap-3 mb-8 z-10">
          <AppLogo size="xl" />
          <div>
            <p className="text-3xl font-mono font-bold tracking-wider text-foreground" aria-hidden="true">
              FORGED OPERATOR
            </p>
            <p className="text-xs font-mono text-muted-foreground tracking-[0.3em]">
              TACTICAL OPERATIONS PLATFORM
            </p>
          </div>
        </div>}

      <h1 className="sr-only">Log In or Sign Up — Forged Operator</h1>

      {/* Recovery Mode: Set New Password */}
      {isRecoveryMode ? (
        <Card className="w-full max-w-md z-10 bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="space-y-1">
            <div className="mx-auto mb-2">
              <Lock className="w-10 h-10 text-primary" />
            </div>
            <CardTitle className="text-xl font-mono text-center">SET NEW PASSWORD</CardTitle>
            <CardDescription className="text-center font-mono text-xs">
              ENTER YOUR NEW PASSWORD BELOW
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password" className="font-mono text-xs">
                  NEW PASSWORD
                </Label>
                <Input 
                  id="new-password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="font-mono bg-background/50" 
                />
                {errors.password && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {errors.password}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="font-mono text-xs">
                  CONFIRM PASSWORD
                </Label>
                <Input 
                  id="confirm-password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  className="font-mono bg-background/50" 
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full font-mono" disabled={isSubmitting}>
                {isSubmitting ? 'UPDATING...' : 'UPDATE PASSWORD'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-md z-10 bg-card/80 backdrop-blur-sm border-border/50">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-mono text-center">SECURE ACCESS</CardTitle>
            <CardDescription className="text-center font-mono text-xs">
              AUTHENTICATE TO ACCESS OPERATIONS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={defaultTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="signin" className="font-mono text-xs">
                  SIGN IN
                </TabsTrigger>
                <TabsTrigger value="signup" className="font-mono text-xs">
                  REGISTER
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                {showForgotPassword ? (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reset-email" className="font-mono text-xs">
                        EMAIL
                      </Label>
                      <Input id="reset-email" type="email" placeholder="operator@example.com" value={email} onChange={e => setEmail(e.target.value)} className="font-mono bg-background/50" />
                      {errors.email && <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {errors.email}
                        </p>}
                    </div>
                    <Button type="submit" className="w-full font-mono" disabled={isSubmitting}>
                      {isSubmitting ? 'SENDING...' : 'SEND RESET LINK'}
                    </Button>
                    <Button type="button" variant="ghost" className="w-full font-mono text-xs text-muted-foreground" onClick={() => setShowForgotPassword(false)}>
                      BACK TO SIGN IN
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email" className="font-mono text-xs">
                        EMAIL
                      </Label>
                      <Input id="signin-email" type="email" placeholder="operator@example.com" value={email} onChange={e => setEmail(e.target.value)} className="font-mono bg-background/50" />
                      {errors.email && <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {errors.email}
                        </p>}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="signin-password" className="font-mono text-xs">
                          PASSWORD
                        </Label>
                        <button type="button" className="font-mono text-xs text-primary hover:underline" onClick={() => setShowForgotPassword(true)}>
                          FORGOT PASSWORD?
                        </button>
                      </div>
                      <Input id="signin-password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="font-mono bg-background/50" />
                      {errors.password && <p className="text-xs text-destructive flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {errors.password}
                        </p>}
                    </div>
                    <Button type="submit" className="w-full font-mono" disabled={isSubmitting}>
                      {isSubmitting ? 'AUTHENTICATING...' : 'ACCESS SYSTEM'}
                    </Button>
                  </form>
                )}
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name" className="font-mono text-xs">
                      FULL NAME
                    </Label>
                    <Input id="signup-name" type="text" placeholder="John Operator" value={fullName} onChange={e => setFullName(e.target.value)} className="font-mono bg-background/50" />
                    {errors.fullName && <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {errors.fullName}
                      </p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="font-mono text-xs">
                      EMAIL
                    </Label>
                    <Input id="signup-email" type="email" placeholder="operator@example.com" value={email} onChange={e => setEmail(e.target.value)} className="font-mono bg-background/50" />
                    {errors.email && <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {errors.email}
                      </p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="font-mono text-xs">
                      PASSWORD
                    </Label>
                    <Input id="signup-password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="font-mono bg-background/50" />
                    {errors.password && <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        {errors.password}
                      </p>}
                  </div>
                  <Button type="submit" className="w-full font-mono" disabled={isSubmitting}>
                    {isSubmitting ? 'REGISTERING...' : 'CREATE ACCOUNT'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <p className="mt-6 text-xs font-mono text-muted-foreground z-10">
        ENCRYPTED • SECURE • OPERATIONAL
      </p>

      {/* DEV-only: Debug info panel - hide in recovery mode */}
      {isDevToolsEnabled && !isRecoveryMode && (
        <div className="fixed bottom-36 left-4 right-4 z-50 bg-card/90 backdrop-blur-sm border border-border rounded-lg p-3 font-mono text-xs text-muted-foreground">
          <p>Supabase configured: <span className={isSupabaseConfigured ? 'text-green-500' : 'text-red-500'}>{String(isSupabaseConfigured)}</span></p>
          <p>Config source: <span className={configSource === 'env' ? 'text-green-500' : configSource === 'localStorage' ? 'text-yellow-500' : 'text-red-500'}>{configSource}</span></p>
        </div>
      )}

      {/* DEV-only: Supabase Config Panel - hide in recovery mode */}
      {isDevToolsEnabled && !isRecoveryMode && <DevSupabaseConfig />}

      {/* DEV-only: Operator Debug Panel - hide in recovery mode */}
      {isDevToolsEnabled && !isRecoveryMode && <OperatorDebugPanel isOpen={debugPanelOpen} onClose={() => setDebugPanelOpen(false)} />}

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>;
}