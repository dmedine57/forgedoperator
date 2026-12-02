import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { HERO_WOD_CATEGORIES, getHeroWodsByCategory } from '@/lib/heroWods';
import { heroWodPath } from '@/lib/heroWodGuide';

export default function HeroWodsPublic() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Hero WODs: Murph, DT, Michael and More"
        description="The complete list of CrossFit-style Hero WODs — Murph, DT, Michael, Nate and 40+ more — with movement standards, scaling options and a free way to log your times."
        path="/wods"
        breadcrumbs={[{ name: 'Home', path: '/' }, { name: 'Hero WODs', path: '/wods' }]}
      />
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Home</span>
          </Link>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
        </div>
      </nav>
      <main className="pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto space-y-10">
          <header className="space-y-3">
            <h1 className="text-3xl md:text-5xl font-mono font-bold">Hero WODs</h1>
            <p className="text-muted-foreground leading-relaxed">
              Hero WODs honor fallen service members and first responders. Each one is brutal by design. Pick a workout to see the full prescription, movement standards and how to scale it — then log your result in Forged Operator. Building toward these? See <Link to="/tactical-athlete-training" className="text-primary hover:underline">tactical athlete training</Link> and <Link to="/ranger-school-prep" className="text-primary hover:underline">Ranger School prep</Link>.
            </p>
          </header>
          {HERO_WOD_CATEGORIES.map((cat) => (
            <section key={cat} className="space-y-3">
              <h2 className="font-mono font-bold text-lg">{cat}</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {getHeroWodsByCategory(cat).map((w) => (
                  <Link key={w.key} to={heroWodPath(w.key)}>
                    <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors h-full">
                      <CardContent className="p-4 space-y-1">
                        <h3 className="font-mono font-bold">{w.name}</h3>
                        <p className="text-muted-foreground text-xs">{w.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
