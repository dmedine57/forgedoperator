import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { FORGED5_DAYS, FORGED5_STANDARDS, forged5Path } from '@/lib/forged5Guide';

const formatRest = (s: number) => (s >= 60 ? `${Math.round((s / 60) * 10) / 10} min` : `${s} sec`);

function Nav({ back, label }: { back: string; label: string }) {
  const navigate = useNavigate();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to={back} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-mono text-sm">{label}</span>
        </Link>
        <div className="flex items-center gap-2">
          <AppLogo size="sm" />
          <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
        </div>
        <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
      </div>
    </nav>
  );
}

function TrialCta({ heading }: { heading: string }) {
  const navigate = useNavigate();
  return (
    <Card className="border-primary/50 bg-primary/10">
      <CardContent className="p-6 space-y-3 text-center">
        <h2 className="font-mono font-bold text-xl">{heading}</h2>
        <p className="text-sm text-muted-foreground">Get Forged 5 loaded into your week with weight suggestions, rest timers, exercise swaps and progress tracking.</p>
        <Button className="font-mono" onClick={() => navigate('/login')}>START YOUR FREE TRIAL</Button>
      </CardContent>
    </Card>
  );
}

export function Forged5Overview() {
  const schedule = [FORGED5_DAYS[0], FORGED5_DAYS[1], FORGED5_DAYS[2], null, FORGED5_DAYS[3], FORGED5_DAYS[4]];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Forged 5: 5-Day Strength & Hypertrophy Program"
        description="Forged 5 is an 8-week, 5-day strength program combining a muscle-group split with heavy upper/lower days. Full workouts, movement standards and scaling options."
        path="/forged-5"
        breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Forged 5', path: '/forged-5' }]}
      />
      <Nav back="/" label="Home" />
      <main className="pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto space-y-10">
          <header className="space-y-3">
            <p className="text-xs font-mono text-primary uppercase tracking-wider">Strength program</p>
            <h1 className="text-3xl md:text-5xl font-mono font-bold">Forged 5</h1>
            <p className="text-muted-foreground leading-relaxed">
              Build strength, add muscle and improve overall performance. Three muscle-group days train each area hard, then two heavy compound days drive strength — so most muscles get trained twice a week.
            </p>
          </header>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[['8 weeks', 'Duration'], ['5 days', 'Per week'], ['60–90 min', 'Per session'], ['Intermediate', 'Level']].map(([v, l]) => (
              <Card key={l} className="bg-card/50 border-border/50"><CardContent className="p-4">
                <p className="font-mono font-bold">{v}</p><p className="text-xs text-muted-foreground">{l}</p>
              </CardContent></Card>
            ))}
          </div>
          <section className="space-y-3">
            <h2 className="font-mono font-bold text-lg">Weekly schedule</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {schedule.map((d, i) => d ? (
                <Link key={d.slug} to={forged5Path(d.slug)}>
                  <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors h-full">
                    <CardContent className="p-4 space-y-1">
                      <p className="text-xs font-mono text-primary">{d.dayLabel}</p>
                      <h3 className="font-mono font-bold">{d.title}</h3>
                      <p className="text-muted-foreground text-xs">{d.exercises.length} exercises · {d.exercises.reduce((n, e) => n + e.sets, 0)} working sets · {d.duration}</p>
                    </CardContent>
                  </Card>
                </Link>
              ) : (
                <Card key={i} className="bg-card/30 border-dashed border-border/50 h-full">
                  <CardContent className="p-4 space-y-1">
                    <p className="text-xs font-mono text-muted-foreground">Thursday · Sunday</p>
                    <h3 className="font-mono font-bold">Active recovery & rest</h3>
                    <p className="text-muted-foreground text-xs">Mobility, walking or light cardio Thursday. Full rest Sunday.</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
          <section className="space-y-2">
            <h2 className="font-mono font-bold text-lg">How to progress</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Use double progression: add reps within the range until every set hits the top, then add weight. Week 4 is a deload, weeks 5–7 build back to your heaviest controlled sets, and week 8 is for testing rep or strength PRs.
            </p>
          </section>
          <TrialCta heading="Run Forged 5 in the app" />
        </div>
      </main>
    </div>
  );
}

export function Forged5DayPublic() {
  const { slug } = useParams<{ slug: string }>();
  const day = FORGED5_DAYS.find((d) => d.slug === slug);
  if (!day) return <Navigate to="/forged-5" replace />;
  const path = forged5Path(day.slug);
  const others = FORGED5_DAYS.filter((d) => d.slug !== day.slug);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={`Forged 5 ${day.title} Workout: Standards & Scaling`}
        description={`${day.dayLabel.split(' ·')[0]} of Forged 5: ${day.objective} ${day.exercises.map((e) => e.name).join(', ')}.`.slice(0, 300)}
        path={path}
        type="article"
        breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Forged 5', path: '/forged-5' }, { name: day.title, path }]}
      />
      <Nav back="/forged-5" label="Forged 5" />
      <article className="pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          <header className="space-y-2">
            <p className="text-xs font-mono text-primary uppercase tracking-wider">Forged 5 · {day.dayLabel}</p>
            <h1 className="text-3xl md:text-5xl font-mono font-bold">{day.title}</h1>
            <p className="text-lg text-muted-foreground">{day.objective}</p>
          </header>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-5 space-y-3">
              <h2 className="font-mono font-bold">The workout · {day.duration}</h2>
              <ol className="space-y-2">
                {day.exercises.map((e, i) => (
                  <li key={e.name} className="flex justify-between gap-3 font-mono text-sm border-b border-border/30 pb-2 last:border-0">
                    <span>{i + 1}. {e.name}</span>
                    <span className="text-muted-foreground whitespace-nowrap">{e.sets} × {e.reps} · {formatRest(e.rest_seconds)}</span>
                  </li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Coaching note:</span> {day.coachingNote}</p>
            </CardContent>
          </Card>
          <section className="space-y-3">
            <h2 className="font-mono font-bold text-xl">Movement standards & scaling</h2>
            {day.exercises.map((e) => {
              const g = FORGED5_STANDARDS[e.name];
              if (!g) return null;
              return (
                <Card key={e.name} className="bg-card/50 border-border/50">
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-mono font-bold">{e.name}</h3>
                    <p className="text-sm"><span className="font-semibold">Standard:</span> {g.standard}</p>
                    <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Scale it:</span> {g.scaling}</p>
                  </CardContent>
                </Card>
              );
            })}
          </section>
          <TrialCta heading={`Log your ${day.title} session`} />
          <section className="space-y-3">
            <h2 className="font-mono font-bold text-sm">Other Forged 5 days</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {others.map((d) => (
                <Link key={d.slug} to={forged5Path(d.slug)}>
                  <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors h-full">
                    <CardContent className="p-4 space-y-1">
                      <p className="text-xs font-mono text-primary">{d.dayLabel}</p>
                      <h3 className="font-mono font-bold text-sm">{d.title}</h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
