import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase, TrainingFocus, getTrialDaysRemaining } from '@/lib/supabase';
import { canAccessAdminUI } from '@/lib/adminAccess';
import { openExternalUrl } from '@/lib/platform';
import { useTrainingData } from '@/hooks/useTrainingData';
import { useRunningData } from '@/hooks/useRunningData';
import { useCyclingData } from '@/hooks/useCyclingData';
import { useCrossFitData } from '@/hooks/useCrossFitData';
import { useRebuildData } from '@/hooks/useRebuildData';
import { useHyroxData } from '@/hooks/useHyroxData';
import { useSwimmingData } from '@/hooks/useSwimmingData';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  User, 
  Dumbbell, 
  Target,
  LogOut,
  Save,
  Key,
  Ruler,
  Scale,
  RefreshCw,
  Clock,
  CreditCard,
  Inbox,
  ExternalLink,
  Loader2,
  Download,
  Trophy,
  Gift,
  Shield,
  Star,
  Utensils,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import ProgramPicker from '@/components/ProgramPicker';
import TrainingDayPicker from '@/components/TrainingDayPicker';
import RunPlanSettings from '@/components/RunPlanSettings';
import BikePlanSettings from '@/components/BikePlanSettings';
import CrossFitPlanSettings from '@/components/CrossFitPlanSettings';
import RebuildPlanSettings from '@/components/RebuildPlanSettings';
import HyroxPlanSettings from '@/components/HyroxPlanSettings';
import SwimPlanSettings from '@/components/SwimPlanSettings';
import StrengthPlanSettings from '@/components/StrengthPlanSettings';
import FeedbackForm from '@/components/FeedbackForm';
import { EventTestSection } from '@/components/EventTestSection';
import KilroyFooter from '@/components/KilroyFooter';
import DeleteAccountCard from '@/components/DeleteAccountCard';

import { TemplateKey, DEFAULT_TRAINING_DAYS, PROGRAM_TEMPLATES } from '@/lib/programTemplates';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Profile() {
  const navigate = useNavigate();
  const { user, profile, role, subscription, signOut, refreshProfile, updatePassword } = useAuth();
  const { trainingBlock, workouts, switchProgram, updateTrainingDays, updateVariantCycle, getVariantCycle, getDeloadInfo, refetch: refetchTrainingData } = useTrainingData();
  const { 
    runPlanEnabled, 
    runDays, 
    hasSeenExplanation,
    planKey,
    liftPlanEnabled,
    setRunPlanEnabled,
    setRunDays,
    markExplanationSeen,
    setRunPlanKey,
    setLiftPlanEnabled 
  } = useRunningData();
  const {
    bikePlanEnabled,
    bikePlanKey,
    bikeDays,
    daysPerWeek: bikeDaysPerWeek,
    hasSeenExplanation: bikeHasSeenExplanation,
    currentWeekNumber: bikeCurrentWeekNumber,
    setBikePlanEnabled,
    setBikePlanKey,
    setDaysPerWeek: setBikeDaysPerWeek,
    setBikeDays,
    markExplanationSeen: markBikeExplanationSeen,
  } = useCyclingData();
  const {
    crossfitPlanEnabled,
    planKey: crossfitPlanKey,
    crossfitDays,
    hasSeenExplanation: crossfitHasSeenExplanation,
    currentWeekNumber: crossfitCurrentWeekNumber,
    setCrossFitPlanEnabled,
    setCrossFitPlanKey,
    setCrossFitDays,
    markExplanationSeen: markCrossFitExplanationSeen,
  } = useCrossFitData();
  const {
    rebuildPlanEnabled,
    rebuildDays,
    currentWeekNumber: rebuildCurrentWeekNumber,
    hasSeenExplanation: rebuildHasSeenExplanation,
    setRebuildPlanEnabled,
    setRebuildDays,
    markExplanationSeen: markRebuildExplanationSeen,
  } = useRebuildData();
  const {
    hyroxPlanEnabled,
    planKey: hyroxPlanKey,
    hyroxDays,
    hasSeenExplanation: hyroxHasSeenExplanation,
    currentWeekNumber: hyroxCurrentWeekNumber,
    setHyroxPlanEnabled,
    setHyroxPlanKey,
    setHyroxDays,
    markExplanationSeen: markHyroxExplanationSeen,
  } = useHyroxData();
  const {
    swimPlanEnabled,
    swimPlanKey,
    swimDays,
    daysPerWeek: swimDaysPerWeek,
    hasSeenExplanation: swimHasSeenExplanation,
    currentWeekNumber: swimCurrentWeekNumber,
    setSwimPlanEnabled,
    setSwimPlanKey,
    setSwimDays,
    markExplanationSeen: markSwimExplanationSeen,
  } = useSwimmingData();
  const { toast } = useToast();
  
  const [trainingFocus, setTrainingFocus] = useState<TrainingFocus>(profile?.training_focus || 'strength');
  const [heightIn, setHeightIn] = useState<string>(profile?.height_in?.toString() || '');
  const [weightLb, setWeightLb] = useState<string>(profile?.weight_lb?.toString() || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  
  // Program selection state
  const currentTemplateKey = (trainingBlock?.template_key || 'ul_4') as TemplateKey;
  const currentTrainingDays = trainingBlock?.training_days || DEFAULT_TRAINING_DAYS[currentTemplateKey];
  
  const [selectedProgram, setSelectedProgram] = useState<TemplateKey>(currentTemplateKey);
  const [pendingProgram, setPendingProgram] = useState<TemplateKey | null>(null);
  const [pendingDays, setPendingDays] = useState<number[]>([]);
  const [showProgramChangeDialog, setShowProgramChangeDialog] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  useEffect(() => {
    if (profile) {
      setTrainingFocus(profile.training_focus || 'strength');
      setHeightIn(profile.height_in?.toString() || '');
      setWeightLb(profile.weight_lb?.toString() || '');
    }
  }, [profile]);

  useEffect(() => {
    if (trainingBlock) {
      setSelectedProgram((trainingBlock.template_key || 'ul_4') as TemplateKey);
    }
  }, [trainingBlock]);

  useEffect(() => {
    const originalFocus = profile?.training_focus || 'strength';
    const originalHeight = profile?.height_in?.toString() || '';
    const originalWeight = profile?.weight_lb?.toString() || '';
    setHasChanges(
      trainingFocus !== originalFocus ||
      heightIn !== originalHeight ||
      weightLb !== originalWeight
    );
  }, [trainingFocus, heightIn, weightLb, profile]);

  const handleProgramChange = (newProgram: TemplateKey) => {
    if (newProgram !== currentTemplateKey) {
      // Show confirmation dialog with day picker
      setPendingProgram(newProgram);
      setPendingDays(DEFAULT_TRAINING_DAYS[newProgram]);
      setShowProgramChangeDialog(true);
    }
  };

  const confirmProgramChange = async () => {
    if (!pendingProgram) return;
    
    setIsSwitching(true);
    const { error } = await switchProgram(pendingProgram, pendingDays);
    
    if (error) {
      setIsSwitching(false);
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      // Refetch training data to update UI without page refresh
      await refetchTrainingData();
      setIsSwitching(false);
      toast({ 
        title: 'Program Changed', 
        description: `Switched to ${PROGRAM_TEMPLATES[pendingProgram].shortTitle}. New block starts next Monday.` 
      });
      setSelectedProgram(pendingProgram);
    }
    
    setShowProgramChangeDialog(false);
    setPendingProgram(null);
  };

  const handleDaysChange = async (days: number[]) => {
    const { error } = await updateTrainingDays(days);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      // Refetch training data to update UI without page refresh
      await refetchTrainingData();
      toast({ title: 'Training Days Updated', description: 'Your schedule has been updated.' });
    }
  };

  const handleSave = async () => {
    if (!supabase || !user) return;
    
    setIsSaving(true);
    const heightValue = heightIn ? parseInt(heightIn) : null;
    const weightValue = weightLb ? parseFloat(weightLb) : null;

    const { error } = await supabase
      .from('profiles')
      .update({
        training_focus: trainingFocus,
        height_in: heightValue,
        weight_lb: weightValue,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);
    
    setIsSaving(false);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Preferences Saved', description: 'Your training preferences have been updated.' });
      await refreshProfile();
      setHasChanges(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const handleManageSubscription = async () => {
    if (!supabase) return;
    
    setIsOpeningPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      
      if (error) throw error;
      
      if (data?.url) {
        await openExternalUrl(data.url);
      } else {
        throw new Error('No portal URL received');
      }
    } catch (err) {
      console.error('Portal error:', err);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not open subscription portal. Please try again.' });
    } finally {
      setIsOpeningPortal(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    
    setIsChangingPassword(true);
    const { error } = await updatePassword(newPassword);
    setIsChangingPassword(false);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Password Updated', description: 'Your password has been changed successfully.' });
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/week')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">OPERATOR PROFILE</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 space-y-6 pb-32">
        {/* User Info Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <User className="w-5 h-5 text-primary" />
              OPERATOR INFO
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground font-mono">NAME</Label>
              <p className="font-mono">{profile?.full_name || 'Operator'}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground font-mono">EMAIL</Label>
              <p className="font-mono text-sm">{user?.email || '-'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Change Password Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Key className="w-5 h-5 text-primary" />
              CHANGE PASSWORD
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Update your account password
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-mono">NEW PASSWORD</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-background/50 font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-mono">CONFIRM PASSWORD</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-background/50 font-mono"
              />
            </div>
            {passwordError && (
              <p className="text-xs text-destructive font-mono">{passwordError}</p>
            )}
            <Button
              className="w-full font-mono"
              onClick={handleChangePassword}
              disabled={isChangingPassword || !newPassword || !confirmPassword}
            >
              {isChangingPassword ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  UPDATING...
                </>
              ) : (
                <>
                  <Key className="w-4 h-4 mr-2" />
                  UPDATE PASSWORD
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <CreditCard className="w-5 h-5 text-primary" />
              SUBSCRIPTION
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(subscription?.status === 'TRIAL' || subscription?.status === 'trialing') ? (
              <div className="flex items-center gap-3 bg-primary/10 border border-primary/30 rounded p-3">
                <Clock className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <p className="font-mono text-sm text-foreground">
                    Trialing — {subscription?.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : 'Monthly'} (Day {10 - getTrialDaysRemaining(subscription)} of 10)
                  </p>
                  <p className="text-xs font-mono text-muted-foreground">
                    Trial ends: {subscription?.trial_ends_at ? new Date(subscription.trial_ends_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            ) : (subscription?.status === 'ACTIVE' || subscription?.status === 'active') ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 rounded p-3">
                  <CreditCard className="w-5 h-5 text-green-500 shrink-0" />
                  <div>
                    <p className="font-mono text-sm text-foreground">Active Subscription</p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {subscription?.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : 'Standard'} plan
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full font-mono text-sm"
                  onClick={handleManageSubscription}
                  disabled={isOpeningPortal}
                >
                  {isOpeningPortal ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <ExternalLink className="w-4 h-4 mr-2" />
                  )}
                  MANAGE SUBSCRIPTION
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-destructive/10 border border-destructive/30 rounded p-3">
                <Clock className="w-5 h-5 text-destructive shrink-0" />
                <div>
                  <p className="font-mono text-sm text-foreground">Subscription Expired</p>
                  <p className="text-xs font-mono text-muted-foreground">
                    Your trial has ended
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Strength Plan Settings with Variant Selector */}
        <StrengthPlanSettings
          enabled={liftPlanEnabled}
          currentVariant={getVariantCycle()}
          currentWeekNumber={getDeloadInfo().currentWeek}
          blockSequence={trainingBlock?.block_sequence || 1}
          templateKey={currentTemplateKey}
          templateTitle={PROGRAM_TEMPLATES[currentTemplateKey]?.shortTitle || '4-Day Upper/Lower'}
          onEnabledChange={setLiftPlanEnabled}
          onVariantChange={async (variant) => {
            const { error } = await updateVariantCycle(variant);
            if (error) {
              toast({ variant: 'destructive', title: 'Error', description: error.message });
            } else {
              await refetchTrainingData();
              toast({ title: 'Variant Updated', description: `Switched to Variant ${String.fromCharCode(65 + variant)}` });
            }
          }}
        />

        {/* Program Selection - only show if lifting enabled */}
        {liftPlanEnabled && (
          <ProgramPicker
            selectedProgram={selectedProgram}
            onProgramChange={handleProgramChange}
          />
        )}

        {/* Training Days - only show if lifting enabled */}
        {liftPlanEnabled && (
          <TrainingDayPicker
            selectedDays={currentTrainingDays}
            onDaysChange={handleDaysChange}
            templateKey={currentTemplateKey}
            workoutLabelsOverride={
              workouts && workouts.length
                ? [...workouts].sort((a, b) => (a.day_index ?? 0) - (b.day_index ?? 0)).map((w) => w.title)
                : undefined
            }
          />
        )}

        {/* Run Plan Settings */}
        <RunPlanSettings
          enabled={runPlanEnabled}
          runDays={runDays}
          hasSeenExplanation={hasSeenExplanation}
          planKey={planKey}
          onEnabledChange={setRunPlanEnabled}
          onRunDaysChange={setRunDays}
          onExplanationSeen={markExplanationSeen}
          onPlanKeyChange={setRunPlanKey}
        />

        {/* Bike Plan Settings */}
        <BikePlanSettings
          enabled={bikePlanEnabled}
          planKey={bikePlanKey}
          bikeDays={bikeDays}
          daysPerWeek={bikeDaysPerWeek}
          hasSeenExplanation={bikeHasSeenExplanation}
          currentWeekNumber={bikeCurrentWeekNumber}
          onEnabledChange={setBikePlanEnabled}
          onPlanKeyChange={setBikePlanKey}
          onDaysPerWeekChange={setBikeDaysPerWeek}
          onBikeDaysChange={setBikeDays}
          onExplanationSeen={markBikeExplanationSeen}
        />


        {/* CrossFit Plan Settings */}
        <CrossFitPlanSettings
          enabled={crossfitPlanEnabled}
          planKey={crossfitPlanKey}
          crossfitDays={crossfitDays}
          hasSeenExplanation={crossfitHasSeenExplanation}
          currentWeekNumber={crossfitCurrentWeekNumber}
          onEnabledChange={setCrossFitPlanEnabled}
          onPlanKeyChange={setCrossFitPlanKey}
          onCrossFitDaysChange={setCrossFitDays}
          onExplanationSeen={markCrossFitExplanationSeen}
        />

        {/* Rebuild Plan Settings */}
        <RebuildPlanSettings
          enabled={rebuildPlanEnabled}
          rebuildDays={rebuildDays}
          hasSeenExplanation={rebuildHasSeenExplanation}
          currentWeekNumber={rebuildCurrentWeekNumber}
          onEnabledChange={setRebuildPlanEnabled}
          onRebuildDaysChange={setRebuildDays}
          onExplanationSeen={markRebuildExplanationSeen}
        />

        {/* HYROX Plan Settings */}
        <HyroxPlanSettings
          enabled={hyroxPlanEnabled}
          planKey={hyroxPlanKey}
          hyroxDays={hyroxDays}
          hasSeenExplanation={hyroxHasSeenExplanation}
          currentWeekNumber={hyroxCurrentWeekNumber}
          onEnabledChange={setHyroxPlanEnabled}
          onPlanKeyChange={setHyroxPlanKey}
          onHyroxDaysChange={setHyroxDays}
          onExplanationSeen={markHyroxExplanationSeen}
        />

        {/* Swim Plan Settings */}
        <SwimPlanSettings
          enabled={swimPlanEnabled}
          planKey={swimPlanKey}
          swimDays={swimDays}
          daysPerWeek={swimDaysPerWeek}
          hasSeenExplanation={swimHasSeenExplanation}
          currentWeekNumber={swimCurrentWeekNumber}
          onEnabledChange={setSwimPlanEnabled}
          onPlanKeyChange={setSwimPlanKey}
          onSwimDaysChange={setSwimDays}
          onExplanationSeen={markSwimExplanationSeen}
        />

        {/* Body Stats Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Scale className="w-5 h-5 text-primary" />
              BODY STATS
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Optional - helps with bodyweight exercise tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Height */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Ruler className="w-4 h-4 text-primary" />
                HEIGHT (inches)
              </Label>
              <Input
                type="number"
                min={48}
                max={84}
                placeholder="e.g., 70"
                value={heightIn}
                onChange={(e) => setHeightIn(e.target.value)}
                className="bg-background/50 font-mono"
              />
              <p className="text-[10px] text-muted-foreground font-mono">
                Range: 48-84 inches (4'0" - 7'0")
              </p>
            </div>

            {/* Weight */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm font-mono">
                <Scale className="w-4 h-4 text-primary" />
                WEIGHT (lb)
              </Label>
              <Input
                type="number"
                min={80}
                max={400}
                placeholder="e.g., 180"
                value={weightLb}
                onChange={(e) => setWeightLb(e.target.value)}
                className="bg-background/50 font-mono"
              />
              <p className="text-[10px] text-muted-foreground font-mono">
                Range: 80-400 lb
              </p>
            </div>

            {(!heightIn || !weightLb) && (
              <div className="bg-primary/5 border border-primary/20 rounded p-2">
                <p className="text-xs text-muted-foreground font-mono">
                  Add height and weight to improve bodyweight exercise tracking.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Training Focus Card */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono text-lg">
              <Target className="w-5 h-5 text-primary" />
              TRAINING FOCUS
            </CardTitle>
            <CardDescription className="font-mono text-xs">
              Your primary training goal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={trainingFocus}
              onValueChange={(val) => setTrainingFocus(val as TrainingFocus)}
            >
              <SelectTrigger className="bg-background/50 font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strength" className="font-mono">Strength</SelectItem>
                <SelectItem value="hypertrophy" className="font-mono">Hypertrophy</SelectItem>
                <SelectItem value="general" className="font-mono">General Fitness</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Event Testing Section */}
        <EventTestSection />

        {/* Macro Tracker (add-on) */}
        <Card className="bg-card/50 border-primary/40">
          <CardContent className="py-4 space-y-3">
            <div className="space-y-1">
              <h3 className="font-mono font-bold text-sm">FORGED OPERATOR MACRO TRACKER</h3>
              <p className="text-xs text-muted-foreground">
                Snap a photo or type your meal — Forged Fuel returns calories, protein, carbs,
                fiber, net carbs and fat, plus guidance for the rest of your day. $7/mo add-on.
              </p>
            </div>
            <Button
              className="w-full font-mono"
              onClick={() => navigate('/macro-tracker')}
            >
              <Utensils className="w-4 h-4 mr-2" />
              OPEN MACRO TRACKER
            </Button>
          </CardContent>
        </Card>

        {/* Hero WODs */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-4">
            <Button
              variant="outline"
              className="w-full border-primary/50 text-primary hover:bg-primary/10"
              onClick={() => navigate('/hero-wods')}
            >
              <Shield className="w-4 h-4 mr-2" />
              HERO WODs
            </Button>
          </CardContent>
        </Card>



        {/* Personal Records & Exercise Library Links */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-4 space-y-3">
            <Button 
              variant="outline" 
              className="w-full border-primary/50 text-primary hover:bg-primary/10"
              onClick={() => navigate('/personal-records')}
            >
              <Trophy className="w-4 h-4 mr-2" />
              PERSONAL RECORDS
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/exercise-library')}
            >
              <Dumbbell className="w-4 h-4 mr-2" />
              EXERCISE LIBRARY
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/install')}
            >
              <Download className="w-4 h-4 mr-2" />
              INSTALL APP
            </Button>
          </CardContent>
        </Card>

        {/* Admin Tools - Only visible to admin */}
        {canAccessAdminUI(user?.id, role) && (
          <Card className="bg-card/50 border-border/50">
            <CardContent className="py-4 space-y-2">
              <Button 
                variant="outline" 
                className="w-full border-primary/50 text-primary hover:bg-primary/10"
                onClick={() => navigate('/admin/feedback')}
              >
                <Inbox className="w-4 h-4 mr-2" />
                FEEDBACK INBOX (ADMIN)
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-primary/50 text-primary hover:bg-primary/10"
                onClick={() => navigate('/admin/comp-access')}
              >
                <Gift className="w-4 h-4 mr-2" />
                COMP ACCESS (ADMIN)
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Feedback Form */}
        <FeedbackForm />

        {/* Leave a Review */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-4 space-y-3">
            <div className="space-y-1">
              <h3 className="font-mono font-bold text-sm flex items-center gap-2">
                <Star className="w-4 h-4 fill-primary text-primary" />
                LEAVE A REVIEW
              </h3>
              <p className="text-xs text-muted-foreground">
                Enjoying Forged Operator? Post a review that shows up on the homepage.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full font-mono"
              onClick={() => navigate('/review')}
            >
              <Star className="w-4 h-4 mr-2 fill-primary text-primary" />
              LEAVE A REVIEW
            </Button>
          </CardContent>
        </Card>

        {/* Sign Out */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-4">
            <Button 
              variant="outline" 
              className="w-full text-destructive border-destructive/50 hover:bg-destructive/10"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              SIGN OUT
            </Button>
          </CardContent>
        </Card>

        {/* Delete Account */}
        <DeleteAccountCard />
      </main>


      {/* Save Button - Floating when changes detected */}
      {hasChanges && (
        <div className="fixed bottom-20 left-0 right-0 px-4">
          <Card className="bg-primary/10 border-primary/50 max-w-md mx-auto">
            <CardContent className="py-3">
              <Button 
                className="w-full font-mono" 
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Kilroy Footer */}
      <KilroyFooter />

      {/* Program Change Confirmation Dialog */}
      <AlertDialog open={showProgramChangeDialog} onOpenChange={setShowProgramChangeDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono">SWITCH PROGRAM?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>
                Switching to <strong>{pendingProgram && PROGRAM_TEMPLATES[pendingProgram].shortTitle}</strong> will 
                complete your current block and start a new {pendingProgram && PROGRAM_TEMPLATES[pendingProgram].days}-day 
                block next Monday.
              </p>
              
              {pendingProgram && (
                <div className="mt-4">
                  <TrainingDayPicker
                    selectedDays={pendingDays}
                    onDaysChange={setPendingDays}
                    templateKey={pendingProgram}
                  />
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono">CANCEL</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmProgramChange} 
              disabled={isSwitching || pendingDays.length !== (pendingProgram ? PROGRAM_TEMPLATES[pendingProgram].days : 0)}
              className="font-mono"
            >
              {isSwitching ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  SWITCHING...
                </>
              ) : (
                'CONFIRM SWITCH'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
