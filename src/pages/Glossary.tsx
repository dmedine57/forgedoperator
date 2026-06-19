import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { GLOSSARY_TERMS } from '@/lib/glossary';

export default function Glossary() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Training Glossary"
        description="Plain-language definitions of training terms used in Forged Operator — Battle Rhythm, variant rotation, deload weeks, RPE, hybrid training, and more."
        path="/glossary"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Glossary', path: '/glossary' },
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
          <h1 className="text-3xl md:text-5xl font-mono font-bold">Training Glossary</h1>
          <p className="text-muted-foreground max-w-2xl">
            Quick, plain-language definitions of the terms used across Forged Operator.
          </p>
        </div>
      </section>

      <section className="pb-24 px-4">
        <div className="max-w-4xl mx-auto space-y-3">
          {Object.entries(GLOSSARY_TERMS).map(([slug, t]) => (
            <Link key={slug} to={`/glossary/${slug}`}>
              <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
                <CardContent className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-mono font-bold">{t.term}</h2>
                    <p className="text-muted-foreground text-sm">{t.shortDefinition}</p>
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
