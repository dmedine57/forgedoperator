import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, ArrowRight, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';

const STEPS = [
  { id: 1, title: 'Training Goals', description: 'What do you want to achieve?' },
  { id: 2, title: 'Experience Level', description: 'How long have you been training?' },
  { id: 3, title: 'Availability', description: 'How often can you train?' },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateOnboardingComplete, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [debugOpen, setDebugOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    
    // Update onboarding_complete in the database
    const { error } = await updateOnboardingComplete(true);
    
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to save onboarding status. Please try again.',
      });
      setIsSubmitting(false);
      return;
    }

    // Re-fetch profile to update local state
    await refreshProfile();
    
    toast({
      title: 'Onboarding Complete',
      description: 'Welcome to Forged Operator!',
    });

    // Navigate - the router will handle showing paywall if needed
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

      {/* Debug Panel */}
      <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Logo with debug trigger */}
      <DebugLogoTrigger onTrigger={() => setDebugOpen(true)} className="mb-8 z-10">
        <div className="relative">
          <Shield className="w-10 h-10 text-primary" />
          <Crosshair className="w-5 h-5 text-accent absolute -bottom-1 -right-1" />
        </div>
        <div className="text-left">
          <h1 className="text-2xl font-mono font-bold tracking-wider text-foreground">
            MISSION SETUP
          </h1>
          <p className="text-xs font-mono text-muted-foreground tracking-[0.2em]">
            CONFIGURE YOUR PROFILE
          </p>
        </div>
      </DebugLogoTrigger>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-6 z-10">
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
                className={`w-8 h-0.5 mx-1 transition-colors ${
                  currentStep > step.id ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <Card className="w-full max-w-md z-10 bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="font-mono text-lg">
            {STEPS[currentStep - 1].title.toUpperCase()}
          </CardTitle>
          <CardDescription className="font-mono text-xs">
            {STEPS[currentStep - 1].description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Placeholder content - would be replaced with actual form fields */}
          <div className="py-8 text-center">
            <p className="text-sm font-mono text-muted-foreground">
              [Step {currentStep} content placeholder]
            </p>
            <p className="text-xs font-mono text-muted-foreground/70 mt-2">
              Form fields for {STEPS[currentStep - 1].title.toLowerCase()} would go here
            </p>
          </div>

          {currentStep < STEPS.length ? (
            <Button onClick={handleNext} className="w-full font-mono">
              CONTINUE
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleComplete} 
              className="w-full font-mono"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'COMPLETING...' : 'COMPLETE SETUP'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
