import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import appScreenshot from '@/assets/app-screenshot.jpg';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Shield, 
  Crosshair, 
  Dumbbell, 
  Footprints, 
  Bike, 
  Flame,
  Layers,
  Target,
  Calendar,
  ClipboardList,
  TrendingUp,
  ChevronRight,
  Check,
  ArrowRight
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrimaryCTA = () => {
    // TODO: Add analytics event - landing_cta_click
    navigate('/login?tab=signup');
  };

  const handleTrackClick = (track: string) => {
    // TODO: Add analytics event - landing_track_card_click with track name
    navigate('/login?tab=signup');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Shield className="w-8 h-8 text-primary" />
              <Crosshair className="w-4 h-4 text-accent absolute -bottom-0.5 -right-0.5" />
            </div>
            <span className="font-mono font-bold tracking-wider text-lg">FORGED OPERATOR</span>
          </div>
          <Button 
            variant="outline" 
            className="font-mono text-sm"
            onClick={() => navigate('/login')}
          >
            Log In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 px-4 overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        
        {/* Corner accents */}
        <div className="absolute top-20 left-4 w-16 h-16 border-l-2 border-t-2 border-primary/30" />
        <div className="absolute top-20 right-4 w-16 h-16 border-r-2 border-t-2 border-primary/30" />
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-mono font-bold tracking-tight leading-tight">
                Train With Structure.
                <br />
                <span className="text-primary">Not Guesswork.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Forged Operator is a structured training system for lifting, running, cycling, CrossFit, and hybrid athletes who want progress without burnout.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="font-mono text-base"
                  onClick={handlePrimaryCTA}
                >
                  Start Training With Structure
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="font-mono text-base"
                  onClick={() => scrollToSection('how-it-works')}
                >
                  See How It Works
                </Button>
              </div>
            </div>
            
            {/* App Preview */}
            <div className="relative flex justify-center">
              <div className="relative">
                {/* Phone frame */}
                <div className="relative rounded-[2.5rem] border-4 border-border/50 bg-card/50 p-2 shadow-2xl backdrop-blur-sm">
                  <div className="overflow-hidden rounded-[2rem]">
                    <img 
                      src={appScreenshot} 
                      alt="Forged Operator app showing weekly training view with missions" 
                      className="w-full max-w-[280px] md:max-w-[320px] h-auto"
                    />
                  </div>
                  {/* Notch */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-background rounded-full" />
                </div>
                {/* Decorative elements */}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 border-r-2 border-b-2 border-primary/20" />
                <div className="absolute -top-4 -left-4 w-16 h-16 border-l-2 border-t-2 border-primary/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain Section */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-mono font-bold">
            Most people aren't failing.
            <br />
            <span className="text-muted-foreground">They're just guessing.</span>
          </h2>
          
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {[
              'Program hopping',
              'Too much volume',
              'Training hard but stalling',
              'No plan for recovery'
            ].map((pain, i) => (
              <div key={i} className="flex items-center gap-3 p-4 bg-background/50 rounded-lg border border-border/30">
                <div className="w-2 h-2 rounded-full bg-destructive/70" />
                <span className="font-mono text-sm text-muted-foreground">{pain}</span>
              </div>
            ))}
          </div>
          
          <p className="text-lg text-foreground font-medium">
            The problem isn't effort. It's lack of structure.
          </p>
        </div>
      </section>

      {/* What It Is Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">
              A training system — not just an app.
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Calendar,
                title: 'Battle Rhythm',
                description: 'Hard, Controlled, and Recovery days planned into your week. No more guessing when to push or pull back.'
              },
              {
                icon: Layers,
                title: 'Multi-Discipline Aware',
                description: 'Your modalities work together, not compete. Lifting, running, cycling, and CrossFit in balance.'
              },
              {
                icon: TrendingUp,
                title: 'Built for Consistency',
                description: 'Progression, deloads, and fatigue awareness built in. Train sustainably for the long haul.'
              }
            ].map((pillar, i) => (
              <Card key={i} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <pillar.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-mono font-bold text-lg">{pillar.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pillar.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who It's For Section */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">
              Built for athletes who train more than one way.
            </h2>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                key: 'lift',
                icon: Dumbbell,
                title: 'LIFT',
                description: 'Structured strength programming with planned progression and deloads.'
              },
              {
                key: 'run',
                icon: Footprints,
                title: 'RUN',
                description: 'Durability, pacing, and recovery built into every training week.'
              },
              {
                key: 'cycle',
                icon: Bike,
                title: 'CYCLE',
                description: 'Endurance and quality sessions with event prep in mind.'
              },
              {
                key: 'crossfit',
                icon: Flame,
                title: 'CROSSFIT',
                description: 'Intensity managed across the week to prevent burnout.'
              },
              {
                key: 'hybrid',
                icon: Layers,
                title: 'HYBRID',
                description: 'Balance across modalities with the Battle Rhythm system.'
              }
            ].map((track) => (
              <Card 
                key={track.key} 
                className="bg-card/50 border-border/50 hover:border-primary/50 transition-all cursor-pointer group"
                onClick={() => handleTrackClick(track.key)}
              >
                <CardContent className="p-5 space-y-3 text-center">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <track.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-mono font-bold text-sm">{track.title}</h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">{track.description}</p>
                  <button className="text-primary text-xs font-mono flex items-center justify-center gap-1 group-hover:gap-2 transition-all mx-auto">
                    See the track
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">How it works</h2>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                step: '01',
                icon: Target,
                title: 'Set your focus + availability',
                description: 'Choose your training tracks and tell us how many days you can train.'
              },
              {
                step: '02',
                icon: Calendar,
                title: 'Follow your weekly Battle Rhythm',
                description: 'Each week is structured with hard, controlled, and recovery days.'
              },
              {
                step: '03',
                icon: ClipboardList,
                title: 'Log sessions across modalities',
                description: 'Track strength, runs, rides, CrossFit—all in one place.'
              },
              {
                step: '04',
                icon: TrendingUp,
                title: 'Review progress and adjust',
                description: 'See your trends, hit PRs, and let the system adapt.'
              }
            ].map((item) => (
              <div key={item.step} className="flex gap-4 p-5 bg-card/30 rounded-lg border border-border/30">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-primary">{item.step}</span>
                    <h3 className="font-mono font-bold text-sm">{item.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Early Access Section */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">Early access is live.</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Founder Access is limited to the first 20 users. After that, early access remains available at a low price for the rest of this year.
            </p>
          </div>
          
          <Card className="bg-primary/5 border-primary/30 max-w-md mx-auto">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <h3 className="font-mono font-bold">FOUNDER ACCESS</h3>
              </div>
              <ul className="space-y-3">
                {[
                  'Locked-in early pricing',
                  'Priority feedback channel',
                  'Access as the system evolves'
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
              <Button 
                className="w-full font-mono mt-4"
                onClick={handlePrimaryCTA}
              >
                Claim Your Spot
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-mono font-bold">
            If you want structure, you're in the right place.
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="font-mono text-base"
              onClick={handlePrimaryCTA}
            >
              Create Your Account
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <button 
              onClick={() => navigate('/login')}
              className="text-primary hover:underline font-mono"
            >
              Log in
            </button>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Shield className="w-6 h-6 text-primary" />
              <Crosshair className="w-3 h-3 text-accent absolute -bottom-0.5 -right-0.5" />
            </div>
            <span className="font-mono font-bold text-sm">forgedoperator.com</span>
          </div>
          
          <p className="text-xs text-muted-foreground font-mono">
            Built for disciplined training. Not random workouts.
          </p>
          
          <p className="text-xs text-muted-foreground">
            Powered by <span className="text-primary">Kilroy Applications</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
