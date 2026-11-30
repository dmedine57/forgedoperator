import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { HERO_WODS, getHeroWodsByCategory } from '@/lib/heroWods';
import { getMovementGuides, heroWodPath, scoreLabel } from '@/lib/heroWodGuide';

export default function HeroWodPublic() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const wod = HERO_WODS.find((w) => heroWodPath(w.key) === `/wods/${slug}`);
  if (!wod) return <Navigate to="/wods" replace />;

  const path = heroWodPath(wod.key);
  const guides = getMovementGuides(wod);
  const related = getHeroWodsByCategory(wod.category).filter((w) => w.key !== wod.key).slice(0, 4);
  const description = `${wod.name} Hero WOD: ${wod.description} ${wod.movements.join(', ')}. Movement standards, scaling options and how to log your score.`;
  const faqs = [
    { question: `What is the ${wod.name} workout?`, answer: `${wod.name} is a Hero WOD. ${wod.description} Movements: ${wod.movements.join(', ')}.` },
    { question: `How do you score ${wod.name}?`, answer: scoreLabel(wod) },
    { question: `How do I scale ${wod.name}?`, answer: guides.map((g) => `${g.movement}: ${g.scaling}`).join(' ') || 'Reduce loads, reps or distance so you can keep moving with good form.' },
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `${wod.name} Hero WOD`,
    description,
    url: `https://forgedoperator.com${path}`,
    step: wod.movements.map((m, i) => ({ '@type': 'HowToStep', position: i + 1, text: m })),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={`${wod.name} Workout: Standards & Scaling`}
        description={description.slice(0, 300)}
        path={path}
        type="article"
        faqs={faqs}
        breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Hero WODs', path: '/wods' }, { name: wod.name, path }]}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/wods" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Hero WODs</span>
          </Link>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
        </div>
      </nav>
      <article className="pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          <header className="space-y-2">
            <p className="text-xs font-mono text-primary uppercase tracking-wider">{wod.category} Hero WOD</p>
            <h1 className="text-3xl md:text-5xl font-mono font-bold">{wod.name}</h1>
            <p className="text-lg text-muted-foreground">{wod.description}</p>
          </header>

          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-5 space-y-3">
              <h2 className="font-mono font-bold">The workout</h2>
              <ul className="space-y-1">
                {wod.movements.map((m, i) => (
                  <li key={i} className="font-mono">{m}</li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground">{scoreLabel(wod)}</p>
            </CardContent>
          </Card>

          {guides.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono font-bold text-xl">Movement standards & scaling</h2>
              <div className="space-y-3">
                {guides.map((g) => (
                  <Card key={g.movement} className="bg-card/50 border-border/50">
                    <CardContent className="p-4 space-y-2">
                      <h3 className="font-mono font-bold">{g.movement}</h3>
                      <p className="text-sm"><span className="font-semibold">Standard:</span> {g.standard}</p>
                      <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Scale it:</span> {g.scaling}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <Card className="border-primary/50 bg-primary/10">
            <CardContent className="p-6 space-y-3 text-center">
              <h2 className="font-mono font-bold text-xl">Log your {wod.name} time</h2>
              <p className="text-sm text-muted-foreground">Track every Hero WOD attempt, beat your best and train with a full program built around your goals.</p>
              <Button className="font-mono" onClick={() => navigate('/login')}>START YOUR FREE TRIAL</Button>
            </CardContent>
          </Card>

          {related.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono font-bold text-sm">More {wod.category} Hero WODs</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {related.map((w) => (
                  <Link key={w.key} to={heroWodPath(w.key)}>
                    <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors h-full">
                      <CardContent className="p-4 space-y-1">
                        <h3 className="font-mono font-bold text-sm">{w.name}</h3>
                        <p className="text-muted-foreground text-xs">{w.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
