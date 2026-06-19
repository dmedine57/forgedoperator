import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';

export const COMPARISONS = [
  {
    slug: 'forged-operator-vs-trainingpeaks',
    competitor: 'TrainingPeaks',
    summary: 'TrainingPeaks is an endurance-coaching platform. Forged Operator is a structured multi-modality system that ships pre-built plans and coordinates lifting with cardio.',
  },
  {
    slug: 'forged-operator-vs-hevy',
    competitor: 'Hevy',
    summary: 'Hevy is a workout logger. Forged Operator writes the program for you with periodization, deloads, and fatigue tracking — not just a log.',
  },
  {
    slug: 'forged-operator-vs-tactical-barbell',
    competitor: 'Tactical Barbell',
    summary: 'Tactical Barbell is a book/methodology. Forged Operator is software that schedules, progresses, and adapts your week automatically.',
  },
];

export default function Compare() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Compare Forged Operator"
        description="Forged Operator vs TrainingPeaks, Hevy, and Tactical Barbell. See how a structured multi-modality training system compares to logging apps and methodology books."
        path="/compare"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Compare', path: '/compare' },
        ]}
      />
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back</span>
          </button>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
        </div>
      </nav>

      <section className="pt-28 pb-12 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <h1 className="text-3xl md:text-5xl font-mono font-bold">How Forged Operator compares</h1>
          <p className="text-muted-foreground max-w-2xl">
            Honest comparisons against the tools athletes most often switch from. Each page lays out what each product does well, where it falls short, and who should pick what.
          </p>
        </div>
      </section>

      <section className="pb-24 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {COMPARISONS.map((c) => (
            <Link key={c.slug} to={`/compare/${c.slug}`}>
              <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
                <CardContent className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="font-mono font-bold">Forged Operator vs {c.competitor}</h2>
                    <p className="text-muted-foreground text-sm">{c.summary}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
