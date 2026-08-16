import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Check, ArrowLeft, ArrowRight } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { PLAN_DETAILS, TRIAL_DAYS } from '@/lib/stripeConfig';
import { trackPlanClick } from '@/lib/analytics';

const BASE = 'https://forgedoperator.com';

export default function Pricing() {
  const navigate = useNavigate();

  // Product + Offer JSON-LD for GEO — lets answer engines quote real prices.
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Forged Operator',
    description:
      'Structured multi-modality training app for lifting, running, cycling, CrossFit, swimming, HYROX, and hybrid athletes.',
    brand: { '@type': 'Brand', name: 'Forged Operator' },
    url: `${BASE}/pricing`,
    offers: [
      {
        '@type': 'Offer',
        name: 'Monthly',
        price: '9.00',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '9.00',
          priceCurrency: 'USD',
          billingDuration: 'P1M',
        },
        availability: 'https://schema.org/InStock',
        url: `${BASE}/pricing`,
      },
      {
        '@type': 'Offer',
        name: '3 Months',
        price: '23.00',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '23.00',
          priceCurrency: 'USD',
          billingDuration: 'P3M',
        },
        availability: 'https://schema.org/InStock',
        url: `${BASE}/pricing`,
      },
      {
        '@type': 'Offer',
        name: 'Annual',
        price: '89.00',
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '89.00',
          priceCurrency: 'USD',
          billingDuration: 'P1Y',
        },
        availability: 'https://schema.org/InStock',
        url: `${BASE}/pricing`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead
        title="Pricing"
        description={`Forged Operator pricing: $9/month, $23/3 months (save 15%), or $89/year. ${TRIAL_DAYS}-day risk-free trial.`}
        path="/pricing"
        faqs={[
          { question: 'How much does Forged Operator cost?', answer: 'Forged Operator is $9 per month, $23 every 3 months (save 15%), or $89 per year.' },
          { question: 'Is there a free trial?', answer: `Yes — a ${TRIAL_DAYS}-day risk-free trial. You can cancel any time during the trial without being charged.` },
          { question: 'Can I cancel anytime?', answer: 'Yes. You can cancel from the in-app billing portal at any time.' },
          { question: 'What payment methods are supported?', answer: 'All major credit and debit cards via Stripe.' },
        ]}
      />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      </Helmet>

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
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <h1 className="text-3xl md:text-5xl font-mono font-bold">Pricing</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Simple, transparent pricing. Every plan starts with a {TRIAL_DAYS}-day risk-free trial — cancel any time before it ends and you won't be charged.
          </p>
        </div>
      </section>

      <section className="py-8 px-4 pb-24">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {PLAN_DETAILS.map((plan) => (
            <Card key={plan.id} className="bg-card/50 border-border/50 relative">
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-mono px-3 py-1 rounded">
                  {plan.badge}
                </span>
              )}
              <CardContent className="p-6 space-y-5">
                <div>
                  <h2 className="font-mono font-bold">{plan.name}</h2>
                  <div className="mt-2">
                    <span className="text-3xl font-bold font-mono">{plan.price}</span>
                    <span className="text-muted-foreground text-sm">{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full font-mono"
                  onClick={() => {
                    trackPlanClick(plan.id, plan.name, 'pricing_page', plan.price);
                    navigate('/login?tab=signup');
                  }}
                >
                  Start {TRIAL_DAYS}-Day Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
