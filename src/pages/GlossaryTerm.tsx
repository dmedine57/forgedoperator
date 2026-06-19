import { useParams, useNavigate, Navigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { GLOSSARY_TERMS } from '@/lib/glossary';

const BASE = 'https://forgedoperator.com';

export default function GlossaryTerm() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const entry = slug ? GLOSSARY_TERMS[slug] : undefined;

  if (!entry) return <Navigate to="/glossary" replace />;

  const definedTermSchema = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: entry.term,
    description: entry.shortDefinition,
    url: `${BASE}/glossary/${slug}`,
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: 'Forged Operator Training Glossary',
      url: `${BASE}/glossary`,
    },
    ...(entry.alsoKnownAs ? { alternateName: entry.alsoKnownAs } : {}),
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title={entry.term}
        description={entry.shortDefinition}
        path={`/glossary/${slug}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Glossary', path: '/glossary' },
          { name: entry.term, path: `/glossary/${slug}` },
        ]}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(definedTermSchema)}</script>
      </Helmet>

      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/glossary')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Glossary</span>
          </button>
          <div className="flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="font-mono font-bold text-sm">FORGED OPERATOR</span>
          </div>
          <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
        </div>
      </nav>

      <article className="pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto space-y-6">
          <header className="space-y-2">
            <h1 className="text-3xl md:text-5xl font-mono font-bold">{entry.term}</h1>
            {entry.alsoKnownAs && entry.alsoKnownAs.length > 0 && (
              <p className="text-xs font-mono text-muted-foreground">
                Also known as: {entry.alsoKnownAs.join(', ')}
              </p>
            )}
          </header>

          <p className="text-lg text-foreground leading-relaxed font-medium">{entry.shortDefinition}</p>
          <p className="text-muted-foreground leading-relaxed">{entry.longDefinition}</p>

          {entry.relatedSlugs && entry.relatedSlugs.length > 0 && (
            <section className="pt-6 space-y-3">
              <h2 className="font-mono font-bold text-sm">Related</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {entry.relatedSlugs
                  .map((s) => ({ slug: s, entry: GLOSSARY_TERMS[s] }))
                  .filter((x) => x.entry)
                  .map(({ slug: s, entry: e }) => (
                    <Link key={s} to={`/glossary/${s}`}>
                      <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
                        <CardContent className="p-4 space-y-1">
                          <h3 className="font-mono font-bold text-sm">{e.term}</h3>
                          <p className="text-muted-foreground text-xs">{e.shortDefinition}</p>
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
