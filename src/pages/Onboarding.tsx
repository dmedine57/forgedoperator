import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { useToast } from '@/hooks/use-toast';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import OnboardingStep1 from '@/components/onboarding/OnboardingStep1';
import OnboardingStep2 from '@/components/onboarding/OnboardingStep2';
import OnboardingStep3 from '@/components/onboarding/OnboardingStep3';
import OnboardingStep4, { generateTrackRecommendations, getDefaultEnabledTracks } from '@/components/onboarding/OnboardingStep4';
import OnboardingComplete from '@/components/onboarding/OnboardingComplete';
import { supabase } from '@/lib/supabase';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import KilroyFooter from '@/components/KilroyFooter';

const STEPS = [
  { id: 1, title: 'MISSION OBJECTIVE', description: 'Define your primary training objective' },
  { id: 2, title: 'OPERATOR PROFILE', description: 'Establish your training background' },
  { id: 3, title: 'OPERATIONAL CONSTRAINTS', description: 'Define your available training window' },
  { id: 4, title: 'TRACK ASSIGNMENT', description: 'Review recommended training tracks' },
];

interface RunBaselines {
  threeMileTime?: string;
  fiveKTime?: string;
  tenKTime?: string;
  weeklyMiles?: string;
}

interface BikeBaselines {
  weeklyHours?: string;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { refreshProfile, user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [debugOpen, setDebugOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);

  // Step 1 state
  const [objectives, setObjectives] = useState<string[]>([]);
  const [focusMode, setFocusMode] = useState<string>('strength');

  // Step 2 state
  const [experienceLevel, setExperienceLevel] = useState<string>('intermediate');
  const [currentActivities, setCurrentActivities] = useState<string[]>(['lifting']);
  const [liftingTemplatePref, setLiftingTemplatePref] = useState<string>('recommend');
  const [runBaselines, setRunBaselines] = useState<RunBaselines>({});
  const [bikeBaselines, setBikeBaselines] = useState<BikeBaselines>({});

  // Step 3 state
  const [trainingDays, setTrainingDays] = useState<number[]>([1, 2, 4, 5]);
  const [sessionLength, setSessionLength] = useState<string>('45_60');
  const [equipment, setEquipment] = useState<string[]>(['full_gym']);
  const [limitations, setLimitations] = useState<string[]>(['none']);
  const [limitationsOther, setLimitationsOther] = useState<string>('');
  const [heightIn, setHeightIn] = useState<string>('');
  const [weightLb, setWeightLb] = useState<string>('');
  const [runDays, setRunDays] = useState<number[]>([1, 3, 6]); // Default Mon, Wed, Sat
  const [bikeDays, setBikeDays] = useState<number[]>([2, 5]); // Default Tue, Fri
  const [crossfitDays, setCrossfitDays] = useState<number[]>([1, 2, 4, 5]); // Default Mon, Tue, Thu, Fri
  
  // Compute daysPerWeek based on template
  const daysPerWeek = useMemo(() => {
    switch (liftingTemplatePref) {
      case 'fb_3': return 3;
      case 'mg_5': return 5;
      case 'af_4': return 5;
      case 'f5_5': return 5;
      case 'ul_4':
      case 'recommend':
      default:
        return 4;
    }
  }, [liftingTemplatePref]);

  // Auto-adjust trainingDays when template changes
  useEffect(() => {
    if (trainingDays.length > daysPerWeek) {
      setTrainingDays(trainingDays.slice(0, daysPerWeek));
    }
  }, [daysPerWeek, trainingDays]);

  // Step 4 state
  const trackRecommendations = useMemo(
    () => generateTrackRecommendations(focusMode, currentActivities, limitations, equipment),
    [focusMode, currentActivities, limitations, equipment]
  );
  const [enabledTracks, setEnabledTracks] = useState<string[]>(() =>
    getDefaultEnabledTracks(trackRecommendations)
  );

  // Update enabled tracks when recommendations change
  const handleStep4Entry = () => {
    const newRecommendations = generateTrackRecommendations(focusMode, currentActivities, limitations, equipment);
    setEnabledTracks(getDefaultEnabledTracks(newRecommendations));
  };

  const handleToggleTrack = (trackId: string) => {
    setEnabledTracks((prev) =>
      prev.includes(trackId) ? prev.filter((t) => t !== trackId) : [...prev, trackId]
    );
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      if (currentStep === 3) {
        handleStep4Entry();
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return objectives.length > 0 && focusMode;
      case 2:
        return experienceLevel && currentActivities.length > 0;
      case 3: {
        const hasLifting = currentActivities.includes('lifting');
        const hasCrossfit = currentActivities.includes('crossfit');
        const liftingValid = !hasLifting || trainingDays.length === daysPerWeek;
        const crossfitValid = !hasCrossfit || crossfitDays.length === 4;
        return liftingValid && crossfitValid && sessionLength && equipment.length > 0;
      }
      case 4:
        return enabledTracks.length > 0;
      default:
        return true;
    }
  };

  const determineLiftingTemplate = (): string => {
    if (liftingTemplatePref !== 'recommend') {
      return liftingTemplatePref;
    }
    
    // Auto-recommend Athletic Foundation for specific signals
    const afObjectives = ['athletic_strength', 'longevity', 'general_fitness'];
    const afLimitations = ['surgery', 'chronic_pain'];
    const hasAfObjective = objectives.some(o => afObjectives.includes(o));
    const hasAfLimitation = limitations.some(l => afLimitations.includes(l));
    const isBalancedFocus = focusMode === 'general' || focusMode === 'hybrid';
    
    // Recommend AF if user signals athletic/longevity goals, burnout/joint issues, or balanced training
    if (hasAfObjective || hasAfLimitation || (isBalancedFocus && !objectives.includes('strength_muscle'))) {
      return 'af_4';
    }
    
    // Default deterministic recommendation based on days
    if (daysPerWeek <= 3) return 'fb_3';
    if (daysPerWeek === 4) return 'ul_4';
    return 'mg_5';
  };

  const handleConfirmAndDeploy = async () => {
    if (!supabase || !user) return;
    
    // Validate required fields
    if (!focusMode || !experienceLevel) {
      setDeployError('Missing required fields: focus mode and experience level.');
      return;
    }
    if (trainingDays.length !== daysPerWeek) {
      setDeployError(`Please select exactly ${daysPerWeek} training days.`);
      return;
    }

    setIsSubmitting(true);
    setDeployError(null);

    try {
      // Prepare the full onboarding answers payload
      const onboardingAnswers = {
        objectives,
        focusMode,
        experienceLevel,
        currentActivities,
        liftingTemplatePref,
        runBaselines,
        bikeBaselines,
        daysPerWeek,
        trainingDays,
        sessionLength,
        equipment,
        limitations,
        limitationsOther,
        heightIn,
        weightLb,
        enabledTracks,
        completedAt: new Date().toISOString(),
      };

      // Determine the lifting template to use
      const templateKey = determineLiftingTemplate();

      // Step 1: Upsert profile with all onboarding data + onboarding_complete
      // Using upsert to handle both new users (no profile yet) and existing users
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          primary_goals: objectives,
          focus_mode: focusMode,
          experience_level: experienceLevel,
          current_activities: currentActivities,
          lifting_template_pref: liftingTemplatePref,
          run_baselines: Object.keys(runBaselines).length > 0 ? runBaselines : null,
          bike_baselines: Object.keys(bikeBaselines).length > 0 ? bikeBaselines : null,
          availability_days_per_week: daysPerWeek,
          training_days: trainingDays,
          session_length_pref: sessionLength,
          equipment,
          limitations: limitations.includes('none') ? null : limitations,
          limitations_other: limitationsOther || null,
          height_in: heightIn ? parseInt(heightIn) : null,
          weight_lb: weightLb ? parseFloat(weightLb) : null,
          onboarding_answers: onboardingAnswers,
          lift_plan_enabled: enabledTracks.includes('lift'),
          crossfit_plan_enabled: enabledTracks.includes('crossfit'),
          crossfit_days: enabledTracks.includes('crossfit') ? trainingDays.slice(0, 4) : null,
          lifting_days_per_week: daysPerWeek,
          onboarding_complete: true,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });

      if (profileError) {
        const errMsg = profileError.message || 'Unknown error';
        const errDetails = (profileError as { details?: string }).details || '';
        const errHint = (profileError as { hint?: string }).hint || '';
        const fullError = `${errMsg}${errDetails ? ` | Details: ${errDetails}` : ''}${errHint ? ` | Hint: ${errHint}` : ''}`.slice(0, 300);
        console.error('onboarding deploy failed - profile update', profileError);
        throw new Error(fullError);
      }

      // Step 2: Create initial training block if lift track is enabled (upsert to avoid dupes)
      if (enabledTracks.includes('lift')) {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
        const startDate = new Date(today);
        startDate.setDate(today.getDate() + daysUntilMonday);
        const startDateStr = startDate.toISOString().split('T')[0];

        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 27);
        const endDateStr = endDate.toISOString().split('T')[0];

        // Check if block already exists
        const { data: existingBlock } = await supabase
          .from('training_blocks')
          .select('id')
          .eq('user_id', user.id)
          .eq('status', 'active')
          .maybeSingle();

        if (!existingBlock) {
          const { error: blockError } = await supabase.from('training_blocks').insert({
            user_id: user.id,
            title: 'Training Block 1',
            template_key: templateKey,
            training_days: trainingDays,
            start_date: startDateStr,
            end_date: endDateStr,
            weeks: 4,
            deload_week: 4,
            deload_enabled: true,
            status: 'active',
          });

          if (blockError) {
            console.error('Block creation error:', blockError);
            // Non-fatal, continue
          }
        }
      }

      // Step 3: Seed program_instances using upsert to avoid dupes
      for (const trackId of enabledTracks) {
        // Determine the correct template_key for each track
        let trackTemplateKey = `${trackId}_base`;
        let trackSettings: Record<string, unknown> = { trainingDays, daysPerWeek };

        if (trackId === 'lift') {
          trackTemplateKey = templateKey;
        } else if (trackId === 'run') {
          trackTemplateKey = 'run_base_3';
          trackSettings = {
            ...trackSettings,
            runDays: runDays,
            runBaselines: runBaselines || null,
          };
        } else if (trackId === 'bike') {
          trackTemplateKey = 'bike_base_2';
          trackSettings = {
            ...trackSettings,
            bikeDays: bikeDays,
            bikeBaselines: bikeBaselines || null,
          };
        } else if (trackId === 'crossfit') {
          trackTemplateKey = 'crossfit_base_camp_v1';
          trackSettings = {
            ...trackSettings,
            crossfitDays: crossfitDays,
          };
        }

        const { error: instanceError } = await supabase
          .from('program_instances')
          .upsert(
            {
              user_id: user.id,
              track_id: trackId,
              template_key: trackTemplateKey,
              status: 'active',
              settings: trackSettings,
            },
            { onConflict: 'user_id,track_id' }
          );

        if (instanceError) {
          console.error(`program_instances upsert error for ${trackId}:`, instanceError);
          // Non-fatal, continue
        }
      }

      // Refresh profile
      await refreshProfile();

      // Show completion screen
      setShowComplete(true);
    } catch (error: unknown) {
      const err = error as Error;
      console.error('onboarding deploy failed', error);
      const errorMessage = err.message || 'Unknown error occurred';
      setDeployError(errorMessage.slice(0, 300));
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: errorMessage.slice(0, 150),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryDeploy = () => {
    setDeployError(null);
    handleConfirmAndDeploy();
  };

  const handleBegin = () => {
    navigate('/week');
  };

  if (showComplete) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className="w-full max-w-md z-10">
          <OnboardingComplete onBegin={handleBegin} isLoading={false} templateKey={determineLiftingTemplate()} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center p-4 relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

      {/* Debug Panel */}
      <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Logo with debug trigger */}
      <DebugLogoTrigger onTrigger={() => setDebugOpen(true)} className="mt-6 mb-4 z-10">
        <AppLogo size="md" />
        <div className="text-left">
          <h1 className="text-lg font-mono font-bold tracking-wider text-foreground">
            {STEPS[currentStep - 1].title}
          </h1>
          <p className="text-xs font-mono text-muted-foreground tracking-wide">
            {STEPS[currentStep - 1].description}
          </p>
        </div>
      </DebugLogoTrigger>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-4 z-10">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm border-2 transition-colors ${
                currentStep > step.id
                  ? 'bg-primary border-primary text-primary-foreground'
                  : currentStep === step.id
                  ? 'border-primary text-primary'
                  : 'border-muted-foreground/30 text-muted-foreground/30'
              }`}
            >
              {currentStep > step.id ? <CheckCircle className="w-4 h-4" /> : step.id}
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`w-6 h-0.5 mx-1 transition-colors ${
                  currentStep > step.id ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Scrollable Content Area */}
      <ScrollArea className="flex-1 w-full max-w-md z-10">
        <div className="pb-24">
          {currentStep === 1 && (
            <OnboardingStep1
              objectives={objectives}
              focusMode={focusMode}
              onObjectivesChange={setObjectives}
              onFocusModeChange={setFocusMode}
            />
          )}
          {currentStep === 2 && (
            <OnboardingStep2
              experienceLevel={experienceLevel}
              currentActivities={currentActivities}
              liftingTemplatePref={liftingTemplatePref}
              runBaselines={runBaselines}
              bikeBaselines={bikeBaselines}
              onExperienceLevelChange={setExperienceLevel}
              onActivitiesChange={setCurrentActivities}
              onLiftingTemplateChange={setLiftingTemplatePref}
              onRunBaselinesChange={setRunBaselines}
              onBikeBaselinesChange={setBikeBaselines}
            />
          )}
          {currentStep === 3 && (
            <OnboardingStep3
              trainingDays={trainingDays}
              sessionLength={sessionLength}
              equipment={equipment}
              limitations={limitations}
              limitationsOther={limitationsOther}
              heightIn={heightIn}
              weightLb={weightLb}
              currentActivities={currentActivities}
              liftingTemplatePref={liftingTemplatePref}
              runDays={runDays}
              bikeDays={bikeDays}
              crossfitDays={crossfitDays}
              onTrainingDaysChange={setTrainingDays}
              onSessionLengthChange={setSessionLength}
              onEquipmentChange={setEquipment}
              onLimitationsChange={setLimitations}
              onLimitationsOtherChange={setLimitationsOther}
              onHeightChange={setHeightIn}
              onWeightChange={setWeightLb}
              onRunDaysChange={setRunDays}
              onBikeDaysChange={setBikeDays}
              onCrossfitDaysChange={setCrossfitDays}
            />
          )}
          {currentStep === 4 && (
            <>
              <OnboardingStep4
                recommendations={trackRecommendations}
                enabledTracks={enabledTracks}
                onToggleTrack={handleToggleTrack}
              />
              {deployError && (
                <Alert variant="destructive" className="mt-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="font-mono text-xs">
                    <strong>Save Failed:</strong> {deployError}
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </div>
      </ScrollArea>

      {/* Fixed Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border p-4 z-20">
        <div className="max-w-md mx-auto flex gap-3">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="font-mono flex-1"
              disabled={isSubmitting}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              BACK
            </Button>
          )}
          {currentStep < STEPS.length ? (
            <Button
              onClick={handleNext}
              className="font-mono flex-1"
              disabled={!canProceed()}
            >
              CONTINUE
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={deployError ? handleRetryDeploy : handleConfirmAndDeploy}
              className="font-mono flex-1"
              disabled={isSubmitting || !canProceed()}
            >
              {isSubmitting ? 'DEPLOYING...' : deployError ? 'RETRY DEPLOY' : 'CONFIRM & DEPLOY PROGRAMS'}
            </Button>
          )}
        </div>
      </div>

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
