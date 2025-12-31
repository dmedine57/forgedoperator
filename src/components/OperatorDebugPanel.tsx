import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useTrainingData, calculateCurrentWeek } from '@/hooks/useTrainingData';
import { useProgression } from '@/hooks/useProgression';
import { useMissionDebriefs } from '@/hooks/useMissionDebriefs';
import { supabase, configSource } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AlertTriangle, X, Bug, Trash2, TrendingUp, Activity, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface OperatorDebugPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OperatorDebugPanel({ isOpen, onClose }: OperatorDebugPanelProps) {
  const navigate = useNavigate();
  const { user, profile, subscription, updateOnboardingComplete, updateSubscriptionStatus, refreshProfile } = useAuth();
  // Training data hook is now called below with weekOverride
  const { resetProgressionData } = useProgression();
  const { resetMissionHistory } = useMissionDebriefs();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  
  // Local state for deload controls
  const { trainingBlock, resetTrainingData, refetch: refetchTraining, getDeloadInfo, updateDeloadSettings, weekOverride, setTestWeekOverride } = useTrainingData();
  const deloadInfo = getDeloadInfo();
  const [deloadEnabled, setDeloadEnabled] = useState(deloadInfo.deloadEnabled);
  const [deloadWeek, setDeloadWeek] = useState(deloadInfo.deloadWeek.toString());
  const [weekOverrideInput, setWeekOverrideInput] = useState(weekOverride?.toString() ?? '');

  // Sync local state with training block
  useEffect(() => {
    if (trainingBlock) {
      setDeloadEnabled(trainingBlock.deload_enabled);
      setDeloadWeek(trainingBlock.deload_week.toString());
    }
  }, [trainingBlock]);

  // Sync week override input
  useEffect(() => {
    setWeekOverrideInput(weekOverride?.toString() ?? '');
  }, [weekOverride]);

  if (!isOpen) return null;

  const handleSetSubscriptionActive = async () => {
    setIsLoading('sub-active');
    const { error } = await updateSubscriptionStatus('active');
    if (error) {
      setIsLoading(null);
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      await refreshProfile();
      setIsLoading(null);
      toast({ title: 'Success', description: 'Subscription set to active' });
      onClose();
      navigate('/week');
    }
  };

  const handleSetSubscriptionExpired = async () => {
    setIsLoading('sub-expired');
    const { error } = await updateSubscriptionStatus('expired');
    setIsLoading(null);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Success', description: 'Subscription set to expired' });
    }
  };

  const handleSetSubscriptionTrialing = async () => {
    setIsLoading('sub-trial');
    const { error } = await updateSubscriptionStatus('trialing');
    setIsLoading(null);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Success', description: 'Subscription set to trialing' });
    }
  };

  const handleResetOnboarding = async () => {
    setIsLoading('onboarding');
    const { error } = await updateOnboardingComplete(false);
    setIsLoading(null);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Success', description: 'Onboarding reset to false' });
    }
  };

  const handleCreateWeekSchedule = async () => {
    if (!supabase || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Not authenticated' });
      return;
    }

    setIsLoading('schedule');

    // Check if schedule exists
    const { data: existing } = await supabase
      .from('week_schedules')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      toast({ title: 'Info', description: 'Week schedule already exists' });
      setIsLoading(null);
      return;
    }

    // Create placeholder schedule
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    
    const { error } = await supabase
      .from('week_schedules')
      .insert({
        user_id: user.id,
        week_start: weekStart.toISOString().split('T')[0],
        schedule_data: {
          days: [
            { day: 'Sunday', workout: null },
            { day: 'Monday', workout: { type: 'strength', title: 'Upper Body Focus' } },
            { day: 'Tuesday', workout: { type: 'cardio', title: 'HIIT Session' } },
            { day: 'Wednesday', workout: null },
            { day: 'Thursday', workout: { type: 'strength', title: 'Lower Body Focus' } },
            { day: 'Friday', workout: { type: 'hybrid', title: 'Full Body Circuit' } },
            { day: 'Saturday', workout: null },
          ]
        }
      });

    setIsLoading(null);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Success', description: 'Placeholder week schedule created' });
    }
  };

  const handleRefresh = async () => {
    setIsLoading('refresh');
    await refreshProfile();
    setIsLoading(null);
    toast({ title: 'Refreshed', description: 'Profile data refreshed' });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm overflow-auto p-4">
      <Card className="max-w-lg mx-auto bg-yellow-950/90 border-yellow-600/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-2 text-yellow-500 font-mono text-lg">
            <Bug className="w-5 h-5" />
            OPERATOR DEBUG PANEL
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-yellow-500 hover:bg-yellow-900">
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Warning */}
          <div className="flex items-center gap-2 text-yellow-500 text-xs font-mono bg-yellow-900/50 p-2 rounded">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>DEV ONLY - NOT FOR PRODUCTION</span>
          </div>

          {/* Status Display */}
          <div className="space-y-2 font-mono text-sm">
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">Auth Status</span>
              <span className={user ? 'text-green-500' : 'text-red-500'}>
                {user ? 'AUTHENTICATED' : 'NOT AUTHENTICATED'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">User ID</span>
              <span className="text-yellow-200 text-xs truncate max-w-[200px]">
                {user?.id || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">onboarding_complete</span>
              <span className={profile?.onboarding_complete ? 'text-green-500' : 'text-red-500'}>
                {profile?.onboarding_complete?.toString() ?? 'NULL'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">Subscription Status</span>
              <span className={subscription?.status === 'active' || subscription?.status === 'trialing' ? 'text-green-500' : 'text-red-500'}>
                {subscription?.status?.toUpperCase() ?? 'NONE'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">Trial End</span>
              <span className="text-yellow-200 text-xs">
                {subscription?.trial_ends_at ? new Date(subscription.trial_ends_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">Subscription Plan</span>
              <span className="text-yellow-200">
                {subscription?.plan?.toUpperCase() ?? 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-yellow-600/30">
              <span className="text-yellow-600">Config Source</span>
              <span className={configSource === 'env' ? 'text-green-500' : configSource === 'localStorage' ? 'text-yellow-400' : 'text-red-500'}>
                {configSource.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Deload Controls */}
          {trainingBlock && (
            <div className="space-y-3 pt-2 border-t border-yellow-600/30">
              <p className="text-xs font-mono text-yellow-600 uppercase flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                DELOAD SETTINGS
              </p>
              <div className="bg-yellow-900/30 rounded p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-mono text-yellow-400">Deload Enabled</Label>
                  <Switch
                    checked={deloadEnabled}
                    onCheckedChange={async (checked) => {
                      setDeloadEnabled(checked);
                      const { error } = await updateDeloadSettings(checked, parseInt(deloadWeek));
                      if (error) {
                        toast({ variant: 'destructive', title: 'Error', description: error.message });
                      } else {
                        toast({ title: 'Updated', description: `Deload ${checked ? 'enabled' : 'disabled'}` });
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs font-mono text-yellow-400">Deload Week</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={trainingBlock.weeks}
                      value={deloadWeek}
                      onChange={(e) => setDeloadWeek(e.target.value)}
                      className="w-16 h-8 text-xs font-mono bg-yellow-950/50 border-yellow-600/50"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        const week = parseInt(deloadWeek);
                        if (week >= 1 && week <= trainingBlock.weeks) {
                          const { error } = await updateDeloadSettings(deloadEnabled, week);
                          if (error) {
                            toast({ variant: 'destructive', title: 'Error', description: error.message });
                          } else {
                            toast({ title: 'Updated', description: `Deload week set to ${week}` });
                          }
                        }
                      }}
                      className="text-xs font-mono border-yellow-600/50 text-yellow-500 hover:bg-yellow-950 h-8"
                    >
                      SET
                    </Button>
                  </div>
                </div>
                
                {/* Week Override for Testing */}
                <div className="border-t border-yellow-600/20 pt-3 mt-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-xs font-mono text-cyan-400">
                      Test Week Override
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        max={trainingBlock.weeks}
                        value={weekOverrideInput}
                        onChange={(e) => setWeekOverrideInput(e.target.value)}
                        placeholder="—"
                        className="w-16 h-8 text-xs font-mono bg-cyan-950/50 border-cyan-600/50 placeholder:text-cyan-600/50"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const week = parseInt(weekOverrideInput);
                          if (week >= 1 && week <= trainingBlock.weeks) {
                            setTestWeekOverride(week);
                            toast({ title: 'Override Set', description: `Week forced to ${week}` });
                          }
                        }}
                        className="text-xs font-mono border-cyan-600/50 text-cyan-500 hover:bg-cyan-950 h-8"
                      >
                        SET
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setTestWeekOverride(null);
                          setWeekOverrideInput('');
                          toast({ title: 'Override Cleared', description: 'Using real date calculation' });
                        }}
                        disabled={weekOverride === null}
                        className="text-xs font-mono border-red-600/50 text-red-400 hover:bg-red-950 h-8"
                      >
                        CLEAR
                      </Button>
                    </div>
                  </div>
                  <p className="text-[10px] text-cyan-500/70 font-mono mt-1">
                    {weekOverride !== null 
                      ? `⚠️ OVERRIDE ACTIVE: Week ${weekOverride} (real: ${calculateCurrentWeek(trainingBlock.start_date, trainingBlock.weeks)})`
                      : 'No override — using real date calculation'
                    }
                  </p>
                </div>

                <div className="text-[10px] text-yellow-500/70 font-mono">
                  Current Week: {deloadInfo.currentWeek} / {trainingBlock.weeks} • 
                  {deloadInfo.isDeloadWeek ? ' DELOAD ACTIVE' : ' Normal training'}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <p className="text-xs font-mono text-yellow-600 uppercase">Actions</p>
            
            {!user && (
              <p className="text-xs font-mono text-red-400 bg-red-950/50 p-2 rounded">
                Log in to use debug actions
              </p>
            )}
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSetSubscriptionActive}
                disabled={!user || isLoading === 'sub-active'}
                className="text-xs font-mono border-green-600/50 text-green-500 hover:bg-green-950"
              >
                {isLoading === 'sub-active' ? 'SETTING...' : 'SET ACTIVE'}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleSetSubscriptionTrialing}
                disabled={!user || isLoading === 'sub-trial'}
                className="text-xs font-mono border-cyan-600/50 text-cyan-500 hover:bg-cyan-950"
              >
                {isLoading === 'sub-trial' ? 'SETTING...' : 'SET TRIALING'}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleSetSubscriptionExpired}
                disabled={!user || isLoading === 'sub-expired'}
                className="text-xs font-mono border-red-600/50 text-red-500 hover:bg-red-950"
              >
                {isLoading === 'sub-expired' ? 'SETTING...' : 'SET EXPIRED'}
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleResetOnboarding}
              disabled={!user || isLoading === 'onboarding'}
              className="w-full text-xs font-mono border-orange-600/50 text-orange-500 hover:bg-orange-950"
            >
              {isLoading === 'onboarding' ? 'RESETTING...' : 'RESET ONBOARDING'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateWeekSchedule}
              disabled={!user || isLoading === 'schedule'}
              className="w-full text-xs font-mono border-blue-600/50 text-blue-500 hover:bg-blue-950"
            >
              {isLoading === 'schedule' ? 'CREATING...' : 'CREATE PLACEHOLDER WEEK SCHEDULE'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setIsLoading('reset-training');
                const { error } = await resetTrainingData();
                if (error) {
                  toast({ variant: 'destructive', title: 'Error', description: error.message });
                } else {
                  toast({ title: 'Success', description: 'Training data reset. Refresh the page to re-create.' });
                }
                setIsLoading(null);
              }}
              disabled={!user || isLoading === 'reset-training'}
              className="w-full text-xs font-mono border-red-600/50 text-red-500 hover:bg-red-950"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              {isLoading === 'reset-training' ? 'RESETTING...' : 'RESET TRAINING DATA'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setIsLoading('reset-progression');
                const { error } = await resetProgressionData();
                if (error) {
                  toast({ variant: 'destructive', title: 'Error', description: error.message });
                } else {
                  toast({ title: 'Success', description: 'Progression data reset.' });
                }
                setIsLoading(null);
              }}
              disabled={!user || isLoading === 'reset-progression'}
              className="w-full text-xs font-mono border-orange-600/50 text-orange-500 hover:bg-orange-950"
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              {isLoading === 'reset-progression' ? 'RESETTING...' : 'RESET PROGRESSION DATA'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                setIsLoading('reset-mission-history');
                const { error } = await resetMissionHistory();
                if (error) {
                  toast({ variant: 'destructive', title: 'Error', description: error.message });
                } else {
                  toast({ title: 'Success', description: 'Mission history reset.' });
                }
                setIsLoading(null);
              }}
              disabled={!user || isLoading === 'reset-mission-history'}
              className="w-full text-xs font-mono border-purple-600/50 text-purple-500 hover:bg-purple-950"
            >
              <Activity className="w-3 h-3 mr-1" />
              {isLoading === 'reset-mission-history' ? 'RESETTING...' : 'RESET MISSION HISTORY'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading === 'refresh'}
              className="w-full text-xs font-mono border-yellow-600/50 text-yellow-500 hover:bg-yellow-950"
            >
              {isLoading === 'refresh' ? 'REFRESHING...' : 'REFRESH PROFILE DATA'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
