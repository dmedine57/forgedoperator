import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AppLogo from '@/components/AppLogo';

export default function PasswordReset() {
  const navigate = useNavigate();
  const [valid, setValid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const recoveryLink = window.location.hash.includes('type=recovery');
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (active && event === 'PASSWORD_RECOVERY') setValid(true);
    });
    void supabase.auth.getUser().then(({ data, error: authError }) => {
      if (active) { setValid(previous => previous || (recoveryLink && Boolean(data.user) && !authError)); setLoading(false); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    if (password !== confirmation) { setError('Passwords do not match.'); return; }
    setBusy(true);
    const { error: resetError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (resetError) { setError(resetError.message); return; }
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  };
  return <main className="min-h-screen bg-background flex items-center justify-center p-4">
    <Helmet><title>Reset Password | Forged Operator</title><meta name="description" content="Reset your Forged Operator account password." /><meta name="robots" content="noindex,nofollow" /></Helmet>
    <div className="w-full max-w-md space-y-6"><div className="flex items-center gap-3"><AppLogo size="lg" /><span className="font-display text-xl">FORGED OPERATOR</span></div>
      <Card><CardHeader><CardTitle>Reset Password</CardTitle></CardHeader><CardContent>
        {loading ? <p role="status">Checking your reset link…</p> : valid ? <form onSubmit={submit} className="space-y-5">
          {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
          <div className="space-y-2"><Label htmlFor="reset-password">New password</Label><Input id="reset-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="reset-confirm">Confirm password</Label><Input id="reset-confirm" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={e => setConfirmation(e.target.value)} /></div>
          <Button type="submit" disabled={busy} className="w-full">{busy ? 'Updating…' : 'Update Password'}</Button>
        </form> : <Alert><AlertDescription>Your password reset link is missing or expired. Request a new one from the sign-in page.</AlertDescription></Alert>}
      </CardContent></Card><Button asChild variant="ghost"><Link to="/login">Back to Sign In</Link></Button>
    </div>
  </main>;
}