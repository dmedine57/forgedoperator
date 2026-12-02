import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import appScreenshot from '@/assets/app-screenshot.jpg';
import { Card, CardContent } from '@/components/ui/card';
import { Dumbbell, Footprints, Bike, Flame, Layers, Heart, Target, Calendar, ClipboardList, TrendingUp, ChevronRight, Check, ArrowRight, Trophy, Waves, Shield, Star, Utensils } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import ReviewsSection from '@/components/ReviewsSection';
import { VoiceRecruiterWidget } from '@/components/VoiceRecruiterWidget';
import { trackCtaClick, trackFaqOpen } from '@/lib/analytics';

export default function LandingPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };
  const handlePrimaryCTA = (location: string, label: string) => {
    trackCtaClick(location, label, { destination: '/login?tab=signup' });
    navigate('/login?tab=signup');
  };
  const handleTrackClick = (track: string) => {
    trackCtaClick('track_card', track, { destination: `/tracks/${track}`, track });
    navigate(`/tracks/${track}`);
  };
  const handleFaqToggle = (index: number, question: string) => {
    setOpenFaq((current) => {
      if (current === index) return null;
      trackFaqOpen(question, 'landing_page');
      return index;
    });
  };
  return <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Train With Structure"
        description="Structured training system for lifting, running, cycling, CrossFit, and hybrid athletes. Progress without burnout with the Battle Rhythm Engine."
        path="/"
        faqs={[
          { question: 'What is Forged Operator?', answer: 'Forged Operator is a structured, multi-modality training app that plans your week as a coordinated Battle Rhythm of Hard, Controlled, and Recovery days across lifting, running, cycling, CrossFit, swimming, and HYROX.' },
          { question: 'Who is Forged Operator for?', answer: 'Athletes who train in more than one modality and want planned progression, deload weeks, and fatigue tracking instead of program-hopping.' },
          { question: 'How is it different from other workout apps?', answer: 'It coordinates multiple modalities together with shared fatigue tracking, auto-progression, and planned deloads — rather than running each program in isolation.' },
          { question: 'Is there a free trial?', answer: 'Yes — a 10-day risk-free trial. You can cancel any time during the trial.' },
          { question: 'Does it work on iPhone and Android?', answer: 'Yes. Forged Operator is an installable PWA that works on iOS and Android via Add to Home Screen, and runs offline for logging.' },
          { question: 'Who builds Forged Operator?', answer: 'Forged Operator is built and operated by Kilroy Applications.' },
        ]}
      />
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AppLogo size="md" />
            <span className="font-mono font-bold tracking-wider text-lg">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" className="font-mono text-sm" onClick={() => {
            trackCtaClick('nav', 'Log In', { destination: '/login' });
            navigate('/login');
          }}>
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
                <Button size="lg" className="font-mono text-base" onClick={() => handlePrimaryCTA('hero', 'Start Training With Structure')}>
                  Start Training With Structure
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="font-mono text-base" onClick={() => {
                  trackCtaClick('hero', 'See How It Works');
                  scrollToSection('how-it-works');
                }}>
                  See How It Works
                </Button>
              </div>
            </div>
            
            {/* App Preview */}
            <div className="relative flex justify-center" style={{ perspective: '1400px' }}>
              <div className="relative animate-phone-float" style={{ transformStyle: 'preserve-3d' }}>
                {/* Phone frame */}
                <div
                  className="relative rounded-[2.5rem] border-4 border-border/50 bg-card/50 p-2 backdrop-blur-sm animate-phone-tilt"
                  style={{
                    transformStyle: 'preserve-3d',
                    boxShadow: '0 40px 80px -20px rgba(0,0,0,0.6), 0 0 60px hsl(var(--primary) / 0.15)',
                  }}
                >
                  <div className="overflow-hidden rounded-[2rem]">
                    <img src={appScreenshot} alt="Forged Operator app showing weekly training view with missions" className="w-full max-w-[280px] md:max-w-[320px] h-auto" />
                  </div>
                  {/* Screen glare sweep */}
                  <div
                    className="pointer-events-none absolute inset-2 rounded-[2rem] overflow-hidden"
                  >
                    <div
                      className="absolute inset-0 animate-phone-glare"
                      style={{ background: 'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)' }}
                    />
                  </div>
                </div>
                {/* Decorative elements */}
                <div className="absolute -bottom-4 -right-4 w-24 h-24 border-r-2 border-b-2 border-primary/20" />
                <div className="absolute -top-4 -left-4 w-16 h-16 border-l-2 border-t-2 border-primary/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Definitional answer block (AEO: lets answer engines extract a clean "what is" snippet) */}
      <section className="py-12 md:py-16 px-4 border-t border-border/30">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl md:text-3xl font-mono font-bold">What is Forged Operator?</h2>
          <p className="text-muted-foreground leading-relaxed">
            Forged Operator is a structured, multi-modality training app for athletes who lift, run, cycle, do CrossFit, swim, or train for HYROX — often more than one at a time. It plans your week as a coordinated <span className="text-foreground font-medium">Battle Rhythm</span> of Hard, Controlled, and Recovery days, with auto-progression, planned deloads, and fatigue tracking shared across every modality. Built by Kilroy Applications.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              { n: '9', label: 'training tracks' },
              { n: '4-wk', label: 'block + deload cycle' },
              { n: '+5 lb', label: 'auto-progression step' },
              { n: '10-day', label: 'risk-free trial' },
            ].map((s) => (
              <div key={s.label} className="p-3 rounded-lg border border-border/40 bg-card/30">
                <div className="font-mono font-bold text-lg text-primary">{s.n}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground pt-2">
            See <a href="/pricing" className="text-primary hover:underline">pricing</a>, <a href="/compare" className="text-primary hover:underline">how it compares</a>, browse <a href="/wods" className="text-primary hover:underline">Hero WODs like Murph</a>, the <a href="/forged-5" className="text-primary hover:underline">Forged 5 strength program</a>, <a href="/tactical-athlete-training" className="text-primary hover:underline">tactical athlete training</a>, <a href="/ranger-school-prep" className="text-primary hover:underline">Ranger School prep</a>, or the <a href="/glossary" className="text-primary hover:underline">training glossary</a>.
          </p>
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
            {['Program hopping', 'Too much volume', 'Training hard but stalling', 'No plan for recovery'].map((pain, i) => <div key={i} className="flex items-center gap-3 p-4 bg-background/50 rounded-lg border border-border/30">
                <div className="w-2 h-2 rounded-full bg-destructive/70" />
                <span className="font-mono text-sm text-muted-foreground">{pain}</span>
              </div>)}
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
            {[{
            icon: Calendar,
            title: 'Battle Rhythm',
            description: 'Hard, Controlled, and Recovery days planned into your week. No more guessing when to push or pull back.'
          }, {
            icon: Layers,
            title: 'Multi-Discipline Aware',
            description: 'Your modalities work together, not compete. Lifting, running, cycling, and CrossFit in balance.'
          }, {
            icon: TrendingUp,
            title: 'Built for Consistency',
            description: 'Progression, deloads, and fatigue awareness built in. Train sustainably for the long haul.'
          }].map((pillar, i) => <Card key={i} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <pillar.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-mono font-bold text-lg">{pillar.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pillar.description}</p>
                </CardContent>
              </Card>)}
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
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[{
            key: 'lift',
            icon: Dumbbell,
            title: 'LIFT',
            description: 'Structured strength programming with planned progression and deloads.'
          }, {
            key: 'run',
            icon: Footprints,
            title: 'RUN',
            description: 'Durability, pacing, and recovery built into every training week.'
          }, {
            key: 'cycle',
            icon: Bike,
            title: 'CYCLE',
            description: 'Endurance and quality sessions with event prep in mind.'
          }, {
            key: 'crossfit',
            icon: Flame,
            title: 'CROSSFIT',
            description: 'Intensity managed across the week to prevent burnout.'
          }, {
            key: 'hyrox',
            icon: Trophy,
            title: 'HYROX',
            description: 'Race-specific training for hybrid competition with station work.'
          }, {
            key: 'swim',
            icon: Waves,
            title: 'SWIM',
            description: 'Progressive distance building with pace tracking and recovery structure.'
          }, {
            key: 'athletic-foundation',
            icon: Shield,
            title: 'BEACHIN',
            description: 'Glute-, hamstring-, and shoulder-focused 5-day program. Alternates Phase 1 with Phase 2 Bikini Ready every 4-week block.'
          }, {
            key: 'hybrid',
            icon: Layers,
            title: 'HYBRID',
            description: 'Balance across modalities with the Battle Rhythm system.'
          }, {
            key: 'rebuild',
            icon: Heart,
            title: 'REBUILD',
            description: 'Foundational movement recovery for post-surgery or long layoffs.'
          }].map(track => <Card key={track.key} className="bg-card/50 border-border/50 hover:border-primary/50 transition-all cursor-pointer group" onClick={() => handleTrackClick(track.key)}>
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
              </Card>)}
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
            {[{
            step: '01',
            icon: Target,
            title: 'Set your focus + availability',
            description: 'Choose your training tracks and tell us how many days you can train.'
          }, {
            step: '02',
            icon: Calendar,
            title: 'Follow your weekly Battle Rhythm',
            description: 'Each week is structured with hard, controlled, and recovery days.'
          }, {
            step: '03',
            icon: ClipboardList,
            title: 'Log sessions across modalities',
            description: 'Track strength, runs, rides, CrossFit—all in one place.'
          }, {
            step: '04',
            icon: TrendingUp,
            title: 'Review progress and adjust',
            description: 'See your trends, hit PRs, and let the system adapt.'
          }].map(item => <div key={item.step} className="flex gap-4 p-5 bg-card/30 rounded-lg border border-border/30">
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
              </div>)}
          </div>
        </div>
      </section>

      {/* Ranger School Prep */}
      <section className="py-16 md:py-24 px-4 border-y border-border/30">
        <div className="max-w-4xl mx-auto space-y-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono">
            <Target className="w-3 h-3" />
            SPECIALTY PROGRAM
          </div>
          <h2 className="text-3xl md:text-4xl font-mono font-bold">12-Week Ranger School Prep</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A dedicated 12-week program for anyone who wants to achieve Ranger-level fitness.
            Structured rucking, running, strength work, and field preparation — whether you're headed to selection or just want to train like you are.
          </p>
          <Button size="lg" variant="outline" className="font-mono" onClick={() => {
            trackCtaClick('ranger_prep', 'View the Program', { destination: 'https://rpa-prep.forgedoperator.com/' });
            window.open('https://rpa-prep.forgedoperator.com/', '_blank');
          }}>
            View the Program
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Macro Tracker Promo */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <Card className="bg-card/50 border-primary/30 overflow-hidden">
            <CardContent className="p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono">
                    <Utensils className="w-3 h-3" />
                    ADD-ON
                  </div>
                  <h2 className="text-3xl md:text-4xl font-mono font-bold leading-tight">
                    Train Hard.
                    <br />
                    <span className="text-primary">Eat With Purpose.</span>
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Add the Forged Operator Macro Tracker powered by Forged Fuel. Snap a photo of your meal, type it out, or ask for guidance — your nutrition finally keeps up with your training.
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground font-mono">
                    {[
                      'Photo and text meal logging',
                      'Calories, protein, carbs, fiber, net carbs, fat',
                      'Running daily totals vs your targets',
                      'AI coaching from Forged Fuel'
                    ].map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button size="lg" className="font-mono text-base" onClick={() => {
                      trackCtaClick('macro_tracker_promo', 'Learn More', { destination: '/macro-tracker' });
                      navigate('/macro-tracker');
                    }}>
                      Learn More
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    <Button size="lg" variant="outline" className="font-mono text-base" onClick={() => handlePrimaryCTA('macro_tracker_promo', 'Add Macro Tracker')}>
                      Add Macro Tracker
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">$7/month add-on · Cancel any time</p>
                </div>
                <div className="relative flex justify-center">
                  <div className="w-full max-w-sm aspect-square rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-center">
                    <div className="text-center space-y-4 p-6">
                      <div className="w-20 h-20 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Utensils className="w-10 h-10 text-primary" />
                      </div>
                      <div className="font-mono text-sm text-muted-foreground">
                        FORGED FUEL
                      </div>
                      <div className="space-y-2 text-left text-sm text-muted-foreground">
                        <div className="bg-card/70 rounded p-2">Grilled chicken, rice, broccoli</div>
                        <div className="bg-primary/10 rounded p-2 text-foreground">
                          520 cal · 42P · 58C · 8F
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Early Access Section */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">Early access is live.</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Founder Access is only available until July 4th. After that, early access discounts will be removed. So, lock in your early access price for life now!</p>
          </div>
          
          <Card className="bg-primary/5 border-primary/30 max-w-md mx-auto">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <AppLogo size="sm" />
                <h3 className="font-mono font-bold">FOUNDER ACCESS</h3>
              </div>
              <ul className="space-y-3">
                {['Locked-in early pricing', 'Priority feedback channel', 'Access as the system evolves', '10-Day risk free trial'].map((benefit, i) => <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {benefit}
                  </li>)}
              </ul>
              <Button className="w-full font-mono mt-4" onClick={() => handlePrimaryCTA('founder_access', 'Claim Your Spot')}>
                Claim Your Spot
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ — rendered; FAQPage JSON-LD is emitted via SEOHead */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: 'What is Forged Operator?', a: 'A structured, multi-modality training app that plans your week as a coordinated Battle Rhythm of Hard, Controlled, and Recovery days across lifting, running, cycling, CrossFit, swimming, and HYROX.' },
              { q: 'Who is it for?', a: 'Athletes who train in more than one modality and want planned progression, deload weeks, and fatigue tracking instead of program-hopping.' },
              { q: 'How is it different from other workout apps?', a: 'It coordinates multiple modalities together with shared fatigue tracking, auto-progression, and planned deloads — rather than running each program in isolation.' },
              { q: 'Is there a free trial?', a: 'Yes — a 10-day risk-free trial. You can cancel any time during the trial.' },
              { q: 'Does it work on iPhone and Android?', a: 'Yes. Forged Operator is an installable PWA that works on iOS and Android via Add to Home Screen, and runs offline for logging.' },
              { q: 'Who builds Forged Operator?', a: 'Forged Operator is built and operated by Kilroy Applications.' },
            ].map((item, i) => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardContent className="p-0">
                  <button
                    type="button"
                    onClick={() => handleFaqToggle(i, item.q)}
                    aria-expanded={openFaq === i}
                    className="w-full text-left p-5 flex items-start justify-between gap-4"
                  >
                    <h3 className="font-mono font-bold text-sm">{item.q}</h3>
                    <ChevronRight
                      className={`w-4 h-4 text-primary shrink-0 mt-0.5 transition-transform ${openFaq === i ? 'rotate-90' : ''}`}
                    />
                  </button>
                  {openFaq === i && (
                    <p className="text-muted-foreground text-sm leading-relaxed px-5 pb-5">{item.a}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <ReviewsSection />

      {/* Final CTA Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-mono font-bold">
            If you want structure, you're in the right place.
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="font-mono text-base" onClick={() => handlePrimaryCTA('final_cta', 'Create Your Account')}>
              Create Your Account
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-primary hover:underline font-mono">
              Log in
            </button>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">forgedoperator.com</span>
          </div>
          
          <button
            onClick={() => navigate('/review')}
            className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
          >
            <Star className="w-3 h-3 fill-primary text-primary" />
            Leave us a review
          </button>
          
          <p className="text-xs text-muted-foreground font-mono">
            Built for disciplined training. Not random workouts.
          </p>
          
          <p className="text-xs text-muted-foreground">
            Powered by <span className="text-primary">Kilroy Applications</span>
          </p>
        </div>
      </footer>
      <VoiceRecruiterWidget />
    </div>;
}