import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Utensils, Camera, MessageSquare, Target, Flame, Check, ArrowRight, Zap, Apple, Star, Layers, SlidersHorizontal, Clock, Merge } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { trackCtaClick } from '@/lib/analytics';

const faqs = [
  {
    question: 'What is the Forged Operator Macro Tracker?',
    answer: 'An AI-powered nutrition add-on that lets you log meals by photo or text, tracks calories, protein, carbs, fiber, net carbs, and fat, and gives you real-time coaching through Forged Fuel.'
  },
  {
    question: 'How does the photo logging work?',
    answer: 'Snap a picture of your plate or a nutrition label, send it to Forged Fuel, and the AI returns a complete macro breakdown plus coaching guidance for the rest of your day.'
  },
  {
    question: 'How much does it cost?',
    answer: 'The Macro Tracker is a $7/month add-on to your Forged Operator subscription. It unlocks immediately after checkout.'
  },
  {
    question: 'Can I set my own calorie and protein targets?',
    answer: 'Yes. You can enter your nutrition profile, goals, dietary restrictions, and training schedule so Forged Fuel tailors every response to you.'
  },
  {
    question: 'Do I need the main Forged Operator app?',
    answer: 'Yes. The Macro Tracker is built inside Forged Operator and works alongside your training program, so your nutrition guidance matches your training load.'
  },
  {
    question: 'Can I build one meal out of several ingredients?',
    answer: 'Yes. A photo of a full plate is logged as a single meal with each ingredient listed underneath, and you can also build a meal manually from an ingredient list. Separately logged items can be combined into one meal at any time.'
  },
  {
    question: 'Can I edit ingredient amounts after logging?',
    answer: 'Yes. Open any meal breakdown and edit an ingredient\u2019s serving, calories, or macros, or scale it by 0.5x, 1.5x, or 2x. The meal totals and your daily totals recalculate instantly.'
  },
  {
    question: 'Can I save meals I eat often?',
    answer: 'Star any logged meal to save it as a favorite, then re-log it into breakfast, lunch, dinner, or a snack in one tap. Favorites can be renamed or deleted any time.'
  },
  {
    question: 'When does my daily log reset?',
    answer: 'At midnight in the time zone you select in Macro Tracker settings, so a late dinner stays on the correct day no matter where you are.'
  }
];

const features = [
  {
    icon: Camera,
    title: 'Photo Logging',
    description: 'Snap a picture of your meal or label and get an instant macro breakdown without typing a single ingredient.'
  },
  {
    icon: MessageSquare,
    title: 'Text Logging',
    description: 'Type "grilled chicken, rice, and broccoli" and Forged Fuel estimates portions and macros for you.'
  },
  {
    icon: Target,
    title: 'Target Tracking',
    description: 'Set calorie and protein targets, then watch your running daily totals update as you log meals.'
  },
  {
    icon: Flame,
    title: 'Full Macro View',
    description: 'Calories, protein, carbs, fiber, net carbs, and fat tracked separately so you see the complete picture.'
  },
  {
    icon: Zap,
    title: 'AI Coaching',
    description: 'Forged Fuel answers questions, suggests adjustments, and helps you stay on track for the rest of the day.'
  },
  {
    icon: Apple,
    title: 'Dietary Aware',
    description: 'Add restrictions, preferences, and medical notes so recommendations fit your actual needs.'
  },
  {
    icon: Layers,
    title: 'Multi-Ingredient Meals',
    description: 'One photo of a full plate logs as a single meal with every ingredient listed underneath, or build a meal by hand from an ingredient list.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Ingredient Editor',
    description: 'Adjust any ingredient\u2019s serving or macros, or scale it 0.5x, 1.5x, and 2x. Meal and daily totals recalculate instantly.'
  },
  {
    icon: Merge,
    title: 'Combine Logged Items',
    description: 'Select separately logged foods and merge them into one meal so your log matches what you actually ate.'
  },
  {
    icon: Star,
    title: 'Favorite Meals',
    description: 'Star meals you eat often and re-log them into any meal slot in one tap. Rename or delete favorites whenever you like.'
  },
  {
    icon: Clock,
    title: 'Time Zone Aware',
    description: 'Pick your time zone so the daily log resets at your midnight and late meals never land on the wrong day.'
  }
];

export default function MacroTrackerLanding() {
  const navigate = useNavigate();
  const handleAddonCta = (location: string, label: string) => {
    trackCtaClick(`macro_tracker_${location}`, label, { destination: '/login?tab=signup', product: 'macro_tracker_addon' });
    navigate('/login?tab=signup');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="AI Macro Tracker"
        description="Forged Operator Macro Tracker powered by Forged Fuel. Log meals by photo or text, track calories and macros, and get AI nutrition coaching for $7/month."
        path="/macro-tracker"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Macro Tracker', path: '/macro-tracker' }
        ]}
        faqs={faqs}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <AppLogo size="md" />
            <span className="font-mono font-bold tracking-wider text-lg">FORGED OPERATOR</span>
          </button>
          <Button variant="outline" className="font-mono text-sm" onClick={() => handleAddonCta('nav', 'Get Started')}>
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-28 pb-16 md:pt-40 md:pb-24 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className="max-w-4xl mx-auto relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono">
            <Utensils className="w-3 h-3" />
            ADD-ON
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-mono font-bold tracking-tight leading-tight">
            Train Hard.
            <br />
            <span className="text-primary">Eat With Purpose.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            The Forged Operator Macro Tracker, powered by <span className="text-foreground font-medium">Forged Fuel</span>, turns any meal into a macro log in seconds. Snap a photo, type it out, or ask for guidance — your nutrition finally keeps up with your training.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="font-mono text-base" onClick={() => handleAddonCta('hero', 'Add Macro Tracker')}>
              Add Macro Tracker
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="font-mono text-base" onClick={() => {
              trackCtaClick('macro_tracker_hero', 'See How It Works');
              const el = document.getElementById('how-it-works');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}>
              See How It Works
            </Button>
          </div>
          <p className="text-sm text-muted-foreground font-mono">$7/month add-on · Cancel any time</p>
        </div>
      </section>

      {/* What It Does */}
      <section id="how-it-works" className="py-16 md:py-24 px-4 border-y border-border/30">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">Log food like you log workouts.</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              No more scrolling through databases or weighing every gram. Forged Fuel understands your meal, estimates macros, and keeps your daily totals in check.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} className="bg-card/50 border-border/50 hover:border-primary/30 transition-colors">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-mono font-bold text-lg">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">How it works</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { step: '01', title: 'Set your nutrition profile', description: 'Enter age, sex, body stats, goals, calorie and protein targets, dietary restrictions, and training schedule.' },
              { step: '02', title: 'Log meals by photo or text', description: 'Snap a picture of your food or type what you ate. Forged Fuel returns macros and saves the meal to your log.' },
              { step: '03', title: 'Watch your daily totals', description: 'See calories, protein, carbs, fiber, net carbs, and fat update in real time against your targets.' },
              { step: '04', title: 'Fine-tune and reuse', description: 'Edit or scale ingredients, combine items into one meal, then star it as a favorite to re-log in one tap.' },
              { step: '05', title: 'Ask for coaching', description: 'Get guidance on what to eat next, how to adjust portions, or how to hit your remaining macros for the day.' }
            ].map((item) => (
              <div key={item.step} className="flex gap-4 p-5 bg-card/30 rounded-lg border border-border/30">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center font-mono text-xs text-primary">
                    {item.step}
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="font-mono font-bold text-sm">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-md mx-auto">
          <Card className="bg-primary/5 border-primary/30">
            <CardContent className="p-6 space-y-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-lg bg-primary/10 flex items-center justify-center">
                <Utensils className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="font-mono font-bold text-xl">FORGED OPERATOR MACRO TRACKER</h3>
                <p className="text-muted-foreground text-sm">Powered by Forged Fuel</p>
              </div>
              <div className="font-mono text-3xl font-bold">$7<span className="text-base text-muted-foreground font-normal">/mo</span></div>
              <ul className="space-y-3 text-left">
                {[
                  'Photo and text meal logging',
                  'Multi-ingredient meals with editable ingredients',
                  'Combine logged items into one meal',
                  'Save and re-log favorite meals',
                  'Calories, protein, carbs, fiber, net carbs, fat',
                  'Running daily totals vs targets with time zone control',
                  'AI coaching from Forged Fuel',
                  'Dietary restriction and medical-note aware'
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {benefit}
                  </li>
                ))}
              </ul>
              <Button className="w-full font-mono" size="lg" onClick={() => handleAddonCta('pricing_card', 'Add Macro Tracker')}>
                Add Macro Tracker
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground font-mono">Billed monthly. Cancel any time.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24 px-4 bg-card/30">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-mono font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((item, i) => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardContent className="p-5 space-y-2">
                  <h3 className="font-mono font-bold text-sm">{item.question}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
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
