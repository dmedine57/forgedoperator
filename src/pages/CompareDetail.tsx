import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';

interface Row {
  feature: string;
  forged: string | true | false;
  other: string | true | false;
}

interface ComparePage {
  competitor: string;
  competitorUrl?: string;
  title: string;
  description: string;
  intro: string;
  rows: Row[];
  whoShouldPick: { forged: string; other: string };
  faqs: { question: string; answer: string }[];
}

const data: Record<string, ComparePage> = {
  'forged-operator-vs-trainingpeaks': {
    competitor: 'TrainingPeaks',
    title: 'Forged Operator vs TrainingPeaks',
    description: 'How Forged Operator compares to TrainingPeaks for hybrid and multi-modality athletes. Pre-built plans, lifting integration, and pricing side-by-side.',
    intro:
      'TrainingPeaks is built around endurance coaching — it shines when you have a paid coach writing your weekly plan. Forged Operator is for athletes who want a complete program out of the box across lifting, running, cycling, CrossFit, swimming, and HYROX, with auto-progression and fatigue tracking baked in.',
    rows: [
      { feature: 'Pre-built lifting programs', forged: '3, 4, and 5-day splits with A/B/C/D variant rotation', other: 'Not the focus; relies on coach or 3rd-party plans' },
      { feature: 'Multi-modality coordination', forged: 'Battle Rhythm schedules Hard/Controlled/Recovery across all modalities', other: 'Plans modalities independently' },
      { feature: 'Auto-progression', forged: '~5 lb load bump after 2 successful sessions', other: 'Manual or coach-driven' },
      { feature: 'Planned deloads', forged: 'Every 4th week, automatic', other: 'Coach-dependent' },
      { feature: 'Fatigue tracking', forged: 'Cross-modality strain score with 1/2/3-day warnings', other: 'TSS/CTL/ATL (cardio-only)' },
      { feature: 'Coach marketplace', forged: false, other: true },
      { feature: 'Device sync (Garmin, Wahoo)', forged: false, other: true },
      { feature: 'Starting price (no coach)', forged: '$9/month', other: '~$20/month Premium' },
      { feature: 'Free trial', forged: '10 days, risk-free', other: '14-day free trial of Premium' },
    ],
    whoShouldPick: {
      forged: 'You want a complete program — including lifting — without hiring a coach, and you train in more than one modality.',
      other: 'You already work with an endurance coach or need deep device-sync analytics for cycling/running power data.',
    },
    faqs: [
      { question: 'Is Forged Operator cheaper than TrainingPeaks?', answer: 'Yes. Forged Operator starts at $9/month vs roughly $20/month for TrainingPeaks Premium — and the program is included rather than requiring a paid coach.' },
      { question: 'Does Forged Operator sync with Garmin or Wahoo?', answer: 'Not currently. If device sync is a must-have, TrainingPeaks is the stronger fit. Forged Operator focuses on programming and structured planning.' },
      { question: 'Can I follow a lifting program in TrainingPeaks?', answer: 'TrainingPeaks supports strength workouts but does not ship pre-built periodized lifting plans the way Forged Operator does.' },
    ],
  },
  'forged-operator-vs-hevy': {
    competitor: 'Hevy',
    title: 'Forged Operator vs Hevy',
    description: 'Hevy is a workout logger. Forged Operator writes the program, auto-progresses load, and coordinates lifting with cardio. See the differences side-by-side.',
    intro:
      'Hevy is one of the best pure workout loggers — clean UI, big exercise library, social sharing. But Hevy does not write your program. Forged Operator delivers a periodized weekly plan, advances load automatically, schedules deloads, and tracks cross-modality fatigue.',
    rows: [
      { feature: 'Writes the program for you', forged: 'Periodized 4-week blocks per track', other: 'No — you build routines' },
      { feature: 'Auto-progression', forged: '~5 lb after 2 successful sessions', other: 'Manual' },
      { feature: 'Planned deloads', forged: 'Every 4th week', other: 'Manual' },
      { feature: 'Running, cycling, swimming, HYROX', forged: true, other: 'Limited — lifting-first' },
      { feature: 'Fatigue tracking', forged: 'Cross-modality strain score', other: 'No' },
      { feature: 'Exercise library', forged: 'Built-in with substitutions', other: 'Extensive, community-driven' },
      { feature: 'Social feed', forged: false, other: true },
      { feature: 'Starting price', forged: '$9/month', other: 'Free; Pro ~$5/month' },
      { feature: 'Free trial', forged: '10 days, risk-free', other: 'Free tier available' },
    ],
    whoShouldPick: {
      forged: 'You want a structured plan written for you, with automatic progression and deloads — not just a logger.',
      other: 'You already have a program (or coach) and just need a fast, clean logger with a social layer.',
    },
    faqs: [
      { question: 'Is Forged Operator a workout logger like Hevy?', answer: 'It logs sessions, but its primary job is writing and progressing the program. Hevy is logging-first; Forged Operator is programming-first.' },
      { question: 'Does Hevy have running or cycling plans?', answer: 'Hevy is primarily lifting-focused. For multi-modality training (lifting + running + cycling), Forged Operator is the better fit.' },
      { question: 'Can I import my Hevy history?', answer: 'Not at the moment. You can re-enter recent PRs during onboarding so progression starts at the right load.' },
    ],
  },
  'forged-operator-vs-tactical-barbell': {
    competitor: 'Tactical Barbell',
    title: 'Forged Operator vs Tactical Barbell',
    description: 'Tactical Barbell is a methodology book. Forged Operator is software that schedules, progresses, and adapts your week automatically — including conditioning.',
    intro:
      'Tactical Barbell (by K. Black) is a battle-tested methodology popular with military, LEO, and tactical athletes. It is also a book — you do the math, manage the spreadsheet, and self-coach. Forged Operator runs a similar philosophy in software: percent-based progression, base/operator clusters, and structured conditioning, with the planning done for you.',
    rows: [
      { feature: 'Percent-based load progression', forged: true, other: true },
      { feature: 'Schedules your week automatically', forged: true, other: false },
      { feature: 'Tracks PRs and adjusts loads', forged: true, other: 'Manual' },
      { feature: 'Built-in conditioning programming', forged: 'Run, Bike, Swim, HYROX, CrossFit tracks', other: 'Yes, but self-managed' },
      { feature: 'Cross-modality fatigue tracking', forged: true, other: false },
      { feature: 'Mobile app', forged: 'PWA, works offline', other: false },
      { feature: 'Cost', forged: '$9/month after 10-day trial', other: 'One-time book purchase (~$20)' },
    ],
    whoShouldPick: {
      forged: 'You like the Tactical Barbell philosophy but want software that does the scheduling, math, and progression for you.',
      other: 'You prefer to own the spreadsheet, design your own templates, and pay once.',
    },
    faqs: [
      { question: 'Is Forged Operator based on Tactical Barbell?', answer: 'No, but the philosophies overlap: percent-based progression, planned conditioning, and managing intensity across the week.' },
      { question: 'Can I run a Tactical Barbell template inside Forged Operator?', answer: 'Not as a literal import, but the Lift + Run hybrid tracks closely match Base Building and Operator-style cluster work.' },
      { question: 'Which is better for tactical athletes?', answer: 'Both work. Pick Tactical Barbell if you want full control of the spreadsheet; pick Forged Operator if you want the scheduling, fatigue tracking, and progression handled automatically.' },
    ],
  },
};

function Cell({ value }: { value: string | true | false }) {
  if (value === true) return <Check className="w-5 h-5 text-primary mx-auto" />;
  if (value === false) return <X className="w-5 h-5 text-muted-foreground mx-auto" />;
  return <span className="text-sm text-muted-foreground">{value}</span>;
}

export default function CompareDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const page = slug ? data[slug] : undefined;

  if (!page) return <Navigate to="/compare" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={page.title}
        description={page.description}
        path={`/compare/${slug}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Compare', path: '/compare' },
          { name: `vs ${page.competitor}`, path: `/compare/${slug}` },
        ]}
        faqs={page.faqs}
      />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/compare')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">All comparisons</span>
          </button>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
        </div>
      </nav>

      <section className="pt-28 pb-10 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <h1 className="text-3xl md:text-5xl font-mono font-bold">{page.title}</h1>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">{page.intro}</p>
        </div>
      </section>

      <section className="pb-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="overflow-x-auto">
            <table className="w-full border border-border/50 rounded-lg overflow-hidden">
              <thead className="bg-card/50">
                <tr>
                  <th className="text-left p-3 font-mono text-xs uppercase">Feature</th>
                  <th className="p-3 font-mono text-xs uppercase text-center">Forged Operator</th>
                  <th className="p-3 font-mono text-xs uppercase text-center">{page.competitor}</th>
                </tr>
              </thead>
              <tbody>
                {page.rows.map((r, i) => (
                  <tr key={i} className="border-t border-border/30">
                    <td className="p-3 text-sm font-medium">{r.feature}</td>
                    <td className="p-3 text-center"><Cell value={r.forged} /></td>
                    <td className="p-3 text-center"><Cell value={r.other} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          <Card className="bg-card/50 border-primary/30">
            <CardContent className="p-5 space-y-2">
              <h2 className="font-mono font-bold text-sm">Pick Forged Operator if</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{page.whoShouldPick.forged}</p>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-5 space-y-2">
              <h2 className="font-mono font-bold text-sm">Pick {page.competitor} if</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{page.whoShouldPick.other}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-2xl font-mono font-bold">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {page.faqs.map((f, i) => (
              <Card key={i} className="bg-card/50 border-border/50">
                <CardContent className="p-5 space-y-2">
                  <h3 className="font-mono font-bold text-sm">{f.question}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-primary/5">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-mono font-bold">See it for yourself</h2>
          <p className="text-muted-foreground">10-day risk-free trial. Cancel any time.</p>
          <Button size="lg" className="font-mono" onClick={() => navigate('/login?tab=signup')}>
            Start Free Trial
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  );
}
