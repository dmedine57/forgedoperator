import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLogo from '@/components/AppLogo';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ShieldCheck, LogOut, Loader2, Save, ArrowLeft } from 'lucide-react';

const OWNER_EMAIL = 'dmedine57@gmail.com';

export default function CloudAdmin() {
  const location = useLocation();
  const navigate = useNavigate();
  const recovery = location.pathname === '/reset-password';
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [name, setName] = useState('Doug Medine');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [debugOpen, setDebugOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const { data: { user: current }, error: userError } = await supabase.auth.getUser();
        if (!active) return;
        if (userError && userError.name !== 'AuthSessionMissingError') throw userError;
        setUser(current);
        setAdmin(false);
        if (current) {
          const [roles, profile] = await Promise.all([
            supabase.from('user_roles').select('role').eq('user_id', current.id),
            supabase.from('profiles').select('full_name').eq('id', current.id).maybeSingle(),
          ]);
          if (!active) return;
          if (roles.error) throw roles.error;
          if (profile.error) throw profile.error;
          const allowed = Boolean(current.email_confirmed_at) && Boolean(roles.data?.some(row => row.role === 'admin'));
          setAdmin(allowed);
          setName(profile.data?.full_name || '');
          if (allowed && !recovery) navigate('/admin', { replace: true });
        }
      } catch {
        if (active) setError('Unable to verify admin access. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => { if (active) void refresh(); }, 0);
    });
    void refresh();
    return () => { active = false; subscription.unsubscribe(); };
  }, [navigate, recovery]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if ((mode === 'signup' || recovery) && password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (recovery) {
        if (!user || !admin) throw new Error('Open a valid password reset email for your admin account.');
        const { error: resetError } = await supabase.auth.updateUser({ password });
        if (resetError) throw resetError;
        setPassword('');
        setConfirmation('');
        navigate('/admin', { replace: true });
        setMessage('Password updated.');
      } else if (mode === 'signup') {
        const { error: signupError } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { emailRedirectTo: `${window.location.origin}/admin/login`, data: { full_name: name.trim() } },
        });
        if (signupError) throw signupError;
        setPassword('');
        setConfirmation('');
        setMessage('Check your email to confirm your account, then return to Admin Sign In. Admin access is activated only after email verification.');
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signinError) throw signinError;
        setPassword('');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to complete your request.');
    } finally { setBusy(false); }
  };

  const resetPassword = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setMessage('If an account exists for this email, a password reset link has been sent.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to send the reset email.');
    } finally { setBusy(false); }
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !admin) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { data, error: saveError } = await supabase.from('profiles')
        .update({ full_name: name.trim() }).eq('id', user.id).select('full_name').single();
      if (saveError) throw saveError;
      setName(data.full_name || '');
      setMessage('Profile saved.');
    } catch { setError('Your profile could not be saved. Please try again.'); }
    finally { setBusy(false); }
  };

  const signOut = async () => {
    setBusy(true);
    const { error: signoutError } = await supabase.auth.signOut();
    setBusy(false);
    if (signoutError) { setError('Unable to sign out. Please try again.'); return; }
    setUser(null);
    setAdmin(false);
    setMessage('');
    navigate('/admin/login', { replace: true });
  };

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:py-16">
      <Helmet>
        <title>Admin Access | Forged Operator</title>
        <meta name="description" content="Secure Forged Operator administrator account access." />
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <div className="mx-auto w-full max-w-lg space-y-8">
        <header className="flex items-center justify-between gap-3">
          <DebugLogoTrigger onTrigger={() => setDebugOpen(true)}>
            <AppLogo size="lg" />
            <span className="font-display text-xl text-foreground">FORGED OPERATOR</span>
          </DebugLogoTrigger>
          <ShieldCheck className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
        </header>
        {loading ? <div role="status" className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /><span className="sr-only">Verifying access</span></div> : (
          <>
            <h1 className="text-3xl">{recovery ? 'Reset Admin Password' : admin ? 'Admin Account' : 'Admin Access'}</h1>
            {error && <Alert variant="destructive" role="alert"><AlertDescription>{error}</AlertDescription></Alert>}
            {message && <Alert role="status"><AlertDescription>{message}</AlertDescription></Alert>}
            {recovery ? (
              user && admin ? <Card><CardContent className="pt-6"><form onSubmit={submit} className="space-y-5">
                <div className="space-y-2"><Label htmlFor="new-admin-password">New password</Label><Input id="new-admin-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="confirm-admin-reset">Confirm password</Label><Input id="confirm-admin-reset" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={e => setConfirmation(e.target.value)} /></div>
                <Button type="submit" disabled={busy} className="w-full">Update Password</Button>
              </form></CardContent></Card> : <Alert><AlertDescription>Your reset link is missing, expired, or not for an admin account. Request a new link from Admin Sign In.</AlertDescription></Alert>
            ) : user && admin ? (
              <>
                <div className="flex items-center gap-2 text-sm text-primary"><ShieldCheck className="h-4 w-4" /> Verified administrator</div>
                <Card><CardHeader><CardTitle className="text-xl">Your Profile</CardTitle></CardHeader><CardContent>
                  <form onSubmit={saveProfile} className="space-y-5">
                    <div className="space-y-2"><Label htmlFor="admin-profile-email">Email</Label><Input id="admin-profile-email" value={user.email || ''} readOnly /></div>
                    <div className="space-y-2"><Label htmlFor="admin-display-name">Display name</Label><Input id="admin-display-name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></div>
                    <Button type="submit" disabled={busy}><Save className="mr-2 h-4 w-4" />{busy ? 'Saving…' : 'Save Profile'}</Button>
                  </form>
                </CardContent></Card>
                <Button asChild className="w-full"><Link to="/week">Open Training App</Link></Button>
                <Alert><AlertDescription>This is a fresh Cloud setup. Original meals and training history have not been restored.</AlertDescription></Alert>
                <Button variant="outline" onClick={signOut} disabled={busy}><LogOut className="mr-2 h-4 w-4" /> Sign Out</Button>
              </>
            ) : user ? (
              <><Alert variant="destructive"><AlertDescription>This account does not have admin access.</AlertDescription></Alert><Button onClick={signOut} disabled={busy}>Sign Out</Button></>
            ) : (
              <Card><CardContent className="pt-6">
                <Tabs value={mode} onValueChange={value => { setMode(value); setError(''); setMessage(''); }}>
                  <TabsList className="mb-6 grid w-full grid-cols-2"><TabsTrigger value="signin">Admin Sign In</TabsTrigger><TabsTrigger value="signup">Set Up Account</TabsTrigger></TabsList>
                </Tabs>
                <form onSubmit={submit} className="space-y-5">
                  {mode === 'signup' && <div className="space-y-2"><Label htmlFor="admin-name">Display name</Label><Input id="admin-name" required maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></div>}
                  <div className="space-y-2"><Label htmlFor="admin-email">Email</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
                  <div className="space-y-2"><Label htmlFor="admin-password">Password</Label><Input id="admin-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} /></div>
                  {mode === 'signup' && <div className="space-y-2"><Label htmlFor="admin-confirm-password">Confirm password</Label><Input id="admin-confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={e => setConfirmation(e.target.value)} /></div>}
                  <Button type="submit" className="w-full" disabled={busy}><ShieldCheck className="mr-2 h-4 w-4" />{busy ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Sign In'}</Button>
                  {mode === 'signin' && <Button type="button" variant="ghost" className="w-full" onClick={resetPassword} disabled={busy || !email}>Forgot Password?</Button>}
                </form>
              </CardContent></Card>
            )}
            <Button asChild variant="ghost"><Link to={recovery ? '/admin/login' : '/'}><ArrowLeft className="mr-2 h-4 w-4" />{recovery ? 'Admin Sign In' : 'Back to Website'}</Link></Button>
          </>
        )}
      </div>
      <Dialog open={debugOpen} onOpenChange={setDebugOpen}>
        <DialogContent><DialogHeader><DialogTitle>Operator Debug Panel</DialogTitle></DialogHeader>
          <dl className="grid grid-cols-2 gap-3 text-sm"><dt>Account service</dt><dd>Lovable Cloud</dd><dt>Signed in</dt><dd>{user ? 'Yes' : 'No'}</dd><dt>Verified administrator</dt><dd>{admin ? 'Yes' : 'No'}</dd><dt>Customer migration</dt><dd>Not completed</dd></dl>
        </DialogContent>
      </Dialog>
    </main>
  );
}