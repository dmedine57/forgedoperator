import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dumbbell, Timer, Bike, Zap, Info, CheckCircle, Sparkles, Heart, Trophy } from 'lucide-react';

interface TrackRecommendation {
  id: string;
  name: string;
  description: string;
  reason?: string; // Personalized explanation for why this is recommended
  icon: React.ComponentType<{ className?: string }>;
  isRecommended: boolean;
  isOptional: boolean;
}

interface OnboardingStep4Props {
  recommendations: TrackRecommendation[];
  enabledTracks: string[];
  onToggleTrack: (trackId: string) => void;
}

export default function OnboardingStep4({
  recommendations,
  enabledTracks,
  onToggleTrack,
}: OnboardingStep4Props) {
  const hasEnduranceOverlay = enabledTracks.includes('run_base') || enabledTracks.includes('bike_base');

  return (
    <div className="space-y-6">
      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-primary" />
            <CardTitle className="font-mono text-sm">RECOMMENDED TRAINING TRACKS</CardTitle>
          </div>
          <CardDescription className="font-mono text-xs">
            Based on your inputs, we recommend the following operational tracks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {recommendations.map((track) => {
            const Icon = track.icon;
            const isEnabled = enabledTracks.includes(track.id);

            return (
              <div
                key={track.id}
                className={`flex items-start justify-between p-4 rounded border transition-all ${
                  isEnabled
                    ? 'bg-primary/10 border-primary/50'
                    : 'border-border/50 bg-card/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 ${isEnabled ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Label className="font-mono text-sm font-medium">{track.name}</Label>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono rounded ${
                          track.isRecommended
                            ? 'bg-primary/20 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {track.isRecommended ? 'RECOMMENDED' : 'OPTIONAL'}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground">{track.description}</p>
                    {track.reason && (
                      <div className="flex items-start gap-1.5 pt-1">
                        <Sparkles className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                        <p className="text-[11px] font-mono text-primary/80 italic">
                          {track.reason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <Switch
                  checked={isEnabled}
                  onCheckedChange={() => onToggleTrack(track.id)}
                  className="data-[state=checked]:bg-primary"
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Important Notice */}
      <Alert className="bg-card/80 border-border/50">
        <Info className="w-4 h-4" />
        <AlertDescription className="font-mono text-xs space-y-2">
          <p>
            <strong>Note:</strong> Enabling Run or Cycling tracks will replace optional conditioning days in your lifting program.
          </p>
          <p>You can pause or resume tracks at any time without losing progress.</p>
        </AlertDescription>
      </Alert>

      {hasEnduranceOverlay && (
        <Alert className="bg-success/10 border-success/30">
          <CheckCircle className="w-4 h-4 text-success" />
          <AlertDescription className="font-mono text-xs text-success">
            Endurance tracks enabled — conditioning days will be replaced with run/bike sessions.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

// Helper function to generate track recommendations based on user inputs
export function generateTrackRecommendations(
  focusMode: string,
  currentActivities: string[],
  limitations?: string[],
  equipment?: string[]
): TrackRecommendation[] {
  const tracks: TrackRecommendation[] = [];

  const focusLabels: Record<string, string> = {
    strength: 'Strength',
    hybrid: 'Hybrid',
    endurance: 'Endurance',
    crossfit: 'CrossFit',
    hyrox: 'HYROX',
    general: 'General Fitness',
    rebuild: 'Foundational Rebuild',
  };

  const focusLabel = focusLabels[focusMode] || focusMode;

  // Check for rebuild conditions
  const hasRebuildTriggers = 
    focusMode === 'rebuild' ||
    limitations?.includes('surgery') ||
    limitations?.includes('chronic_pain') ||
    equipment?.includes('minimal') ||
    equipment?.includes('bands');

  // Foundational Rebuild Track - prioritized when conditions are met
  if (hasRebuildTriggers) {
    let reason = '';
    if (focusMode === 'rebuild') {
      reason = 'Your Foundational Rebuild focus prioritizes controlled movement and mobility.';
    } else if (limitations?.includes('surgery')) {
      reason = 'Post-surgery history means controlled, low-load progression is safest.';
    } else if (limitations?.includes('chronic_pain')) {
      reason = 'Chronic pain requires tempo-focused, mobility-first training.';
    } else if (equipment?.includes('minimal') || equipment?.includes('bands')) {
      reason = 'Limited equipment pairs perfectly with this bodyweight + band approach.';
    }

    tracks.push({
      id: 'rebuild',
      name: 'Foundational Rebuild',
      description: '4-day program: mobility, control, and low-load strength (RPE 5–6 cap).',
      reason,
      icon: Heart,
      isRecommended: true,
      isOptional: false,
    });
  }

  // Lift track - always recommended unless crossfit-only or rebuild-only
  if (focusMode !== 'crossfit' && focusMode !== 'rebuild' && !hasRebuildTriggers) {
    let reason = '';
    if (focusMode === 'strength') {
      reason = `Your ${focusLabel} focus makes structured lifting your primary driver.`;
    } else if (focusMode === 'hybrid') {
      reason = `${focusLabel} training pairs lifting with endurance for balanced fitness.`;
    } else if (focusMode === 'endurance') {
      reason = `Even with ${focusLabel} focus, strength work supports injury prevention.`;
    } else {
      reason = `Strength training builds the foundation for ${focusLabel.toLowerCase()} goals.`;
    }

    tracks.push({
      id: 'lift',
      name: 'Strength Track',
      description: 'Primary lifting program based on your experience and availability.',
      reason,
      icon: Dumbbell,
      isRecommended: true,
      isOptional: false,
    });
  }

  // Run track
  const hasRunning = currentActivities.includes('running');
  if ((focusMode === 'endurance' || focusMode === 'hybrid' || hasRunning) && focusMode !== 'rebuild') {
    const isRecommended = focusMode === 'endurance' || focusMode === 'hybrid';
    let reason = '';
    
    if (focusMode === 'endurance') {
      reason = 'Your Endurance focus prioritizes aerobic development.';
    } else if (focusMode === 'hybrid') {
      reason = 'Hybrid training benefits from structured run sessions.';
    } else if (hasRunning) {
      reason = 'You indicated running as a current activity.';
    }

    tracks.push({
      id: 'run_base',
      name: 'Run Base Track',
      description: '3-day endurance program focused on aerobic capacity and durability.',
      reason,
      icon: Timer,
      isRecommended,
      isOptional: true,
    });
  }

  // Bike track
  const hasCycling = currentActivities.includes('cycling');
  if ((focusMode === 'endurance' || hasCycling) && focusMode !== 'rebuild') {
    const isRecommended = focusMode === 'endurance' && hasCycling;
    let reason = '';
    
    if (focusMode === 'endurance' && hasCycling) {
      reason = 'Your Endurance focus + cycling experience makes this ideal.';
    } else if (hasCycling) {
      reason = 'You indicated cycling as a current activity.';
    } else if (focusMode === 'endurance') {
      reason = 'Cycling provides low-impact endurance training.';
    }

    tracks.push({
      id: 'bike_base',
      name: 'Cycling Base Track',
      description: '2–3 day endurance program focused on sustained output.',
      reason,
      icon: Bike,
      isRecommended,
      isOptional: true,
    });
  }

  // CrossFit track
  const hasCrossfit = currentActivities.includes('crossfit');
  if ((focusMode === 'crossfit' || hasCrossfit) && focusMode !== 'rebuild' && focusMode !== 'hyrox') {
    const isRecommended = focusMode === 'crossfit';
    let reason = '';
    
    if (focusMode === 'crossfit') {
      reason = 'Your CrossFit focus means high-intensity mixed-modal is your priority.';
    } else if (hasCrossfit) {
      reason = 'You indicated CrossFit as a current activity.';
    }

    tracks.push({
      id: 'crossfit',
      name: 'CrossFit Track',
      description: 'High-intensity mixed-modal training (60–75 min sessions).',
      reason,
      icon: Zap,
      isRecommended,
      isOptional: focusMode !== 'crossfit',
    });
  }

  // HYROX track
  const hasHyrox = currentActivities.includes('hyrox') || currentActivities.includes('functional_fitness');
  if ((focusMode === 'hyrox' || hasHyrox || focusMode === 'hybrid') && focusMode !== 'rebuild') {
    const isRecommended = focusMode === 'hyrox';
    let reason = '';
    
    if (focusMode === 'hyrox') {
      reason = 'Your HYROX focus targets race-specific hybrid training.';
    } else if (hasHyrox) {
      reason = 'You indicated HYROX or functional fitness as a current activity.';
    } else if (focusMode === 'hybrid') {
      reason = 'Hybrid training pairs well with HYROX-style race prep.';
    }

    tracks.push({
      id: 'hyrox',
      name: 'HYROX Track',
      description: '8-week race prep with running, sled work, carries, and stations.',
      reason,
      icon: Trophy,
      isRecommended,
      isOptional: focusMode !== 'hyrox',
    });
  }

  // If no tracks yet, add default general tracks
  if (tracks.length === 0) {
    tracks.push({
      id: 'lift',
      name: 'Strength Track',
      description: 'Primary lifting program based on your experience and availability.',
      reason: 'Strength training is the foundation for general fitness.',
      icon: Dumbbell,
      isRecommended: true,
      isOptional: false,
    });
  }

  return tracks;
}

// Get default enabled tracks based on recommendations
export function getDefaultEnabledTracks(recommendations: TrackRecommendation[]): string[] {
  return recommendations.filter((r) => r.isRecommended).map((r) => r.id);
}
