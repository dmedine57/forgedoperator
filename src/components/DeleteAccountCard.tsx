import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const CONFIRM_WORD = 'DELETE';

export default function DeleteAccountCard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirmText.trim().toUpperCase() !== CONFIRM_WORD || deleting) return;

    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-account');
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast.success('Account deleted. All of your data has been removed.');
      setOpen(false);
      await signOut();
      navigate('/auth', { replace: true });
    } catch (err) {
      console.error('Account deletion failed', err);
      toast.error('Could not delete your account. Please try again or contact support.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="bg-card/50 border-destructive/40">
      <CardHeader className="pb-3">
        <CardTitle className="font-mono text-sm text-destructive flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          DELETE ACCOUNT
        </CardTitle>
        <CardDescription className="font-mono text-xs">
          Permanently deletes your login, profile, training history, logs, macro data, and any
          reviews or feedback you submitted. Active subscriptions are canceled. This cannot be
          undone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          className="w-full font-mono text-destructive border-destructive/50 hover:bg-destructive/10"
          onClick={() => {
            setConfirmText('');
            setOpen(true);
          }}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          DELETE MY ACCOUNT
        </Button>
      </CardContent>

      <AlertDialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-destructive">
              DELETE ACCOUNT PERMANENTLY?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-xs space-y-2">
              <span className="block">
                This removes your account and every record tied to it — programs, workout logs,
                cardio and Hyrox sessions, PRs, macro logs, and feedback. Nothing can be restored.
              </span>
              <span className="block">
                Any active subscription or add-on will be canceled in Stripe.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2">
            <Label htmlFor="delete-confirm" className="font-mono text-xs">
              Type {CONFIRM_WORD} to confirm
            </Label>
            <Input
              id="delete-confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={CONFIRM_WORD}
              autoComplete="off"
              className="font-mono"
              disabled={deleting}
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono" disabled={deleting}>
              CANCEL
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={deleting || confirmText.trim().toUpperCase() !== CONFIRM_WORD}
              className="font-mono bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  DELETING…
                </>
              ) : (
                'DELETE FOREVER'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
