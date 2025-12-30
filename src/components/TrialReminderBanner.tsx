import { useAuth } from '@/hooks/useAuth';
import { getTrialDaysRemaining } from '@/lib/supabase';
import { Clock } from 'lucide-react';

export default function TrialReminderBanner() {
  const { subscription } = useAuth();
  
  if (subscription?.status !== 'trialing') return null;
  
  const daysRemaining = getTrialDaysRemaining(subscription);
  
  // Only show reminder when 3 days or less remaining
  if (daysRemaining > 3) return null;
  
  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-center gap-3">
      <Clock className="w-5 h-5 text-amber-500 shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-mono text-foreground">
          {daysRemaining === 0 
            ? 'Your free trial ends today'
            : daysRemaining === 1 
              ? 'Your free trial ends tomorrow'
              : `Your free trial ends in ${daysRemaining} days`
          }
        </p>
        <p className="text-xs font-mono text-muted-foreground">
          Subscribe anytime to keep your progress
        </p>
      </div>
    </div>
  );
}