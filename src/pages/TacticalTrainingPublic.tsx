import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';
import { openExternalUrl } from '@/lib/platform';

const RANGER_PREP_URL = 'https://rpa-prep.forgedoperator.com/';

type Section = { heading: string; body: string; points?: string[] };
type Faq = { question: string; answer: string };

function Nav() {
  const navigate = useNavigate();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /><span className="font-mono text-sm">Home</span>
        </Link>
        <div className="flex items-center gap-2"><AppLogo size="sm" /><span className="font-mono font-bold text-sm">FORGED OPERATOR</span></div>
        <Button variant="outline" size="sm" className="font-mono text-xs" onClick={() => navigate('/login')}>Log In</Button>
      </div>
    </nav>
  );
}

function RelatedLinks({ exclude }: { exclude: string }) {
  const links = [
    { to: '/tactical-athlete-training', title: 'Tactical athlete training', desc: 'Strength, conditioning and durability for people who serve.' },
    { to: '/ranger-school-prep', title: 'Ranger School prep', desc: 'How to build the fitness Ranger School demands.' },
    { to: '/forged-5', title: 'Forged 5 strength program', desc: '5-day strength and muscle program with standards and scaling.' },
    { to: '/wods', title: 'Hero WODs', desc: 'Murph, DT, Michael and 40+ more with scaling options.' },
    { to: '/wods/murph', title: 'Murph', desc: '1-mile run, 100 pull-ups, 200 push-ups, 300 squats, 1-mile run.' },
  ].filter((l) => l.to !== exclude);
  return (
    <section className="space-y-3">
      <h2 className="font-mono font-bold text-lg">Keep training</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {links.map((l) => (
          <Link key={l.to} to={l.to}>
            <Card className="bg-card/50 border-border/50 hover:border-primary/50 transition-colors h-full">
              <CardContent className="p-4 space-y-1"><h3 className="font-mono font-bold text-sm">{l.title}</h3><p className="text-muted-foreground text-xs">{l.desc}</p></CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

function GuidePage({ path, seoTitle, seoDescription, eyebrow, h1, intro, sections, faqs, extra, ctaHeading }: {
  path: string; seoTitle: string; seoDescription: string; eyebrow: string; h1: string; intro: string;
  sections: Section[]; faqs: Faq[]; extra?: React.ReactNode; ctaHeading: string;
}) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead title={seoTitle} description={seoDescription} path={path} type="article" faqs={faqs}
        breadcrumbs={[{ name: 'Home', path: '/' }, { name: h1, path }]} />
      <Nav />
      <article className="pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto space-y-10">
          <header className="space-y-3">
            <p className="text-xs font-mono text-primary uppercase tracking-wider">{eyebrow}</p>
            <h1 className="text-3xl md:text-5xl font-mono font-bold">{h1}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">{intro}</p>
          </header>
          {sections.map((s) => (
            <section key={s.heading} className="space-y-3">
              <h2 className="font-mono font-bold text-xl">{s.heading}</h2>
              <p className="text-muted-foreground leading-relaxed">{s.body}</p>
              {s.points && <ul className="list-disc pl-5 space-y-1 text-sm">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>}
            </section>
          ))}
          {extra}
          <Card className="border-primary/50 bg-primary/10">
            <CardContent className="p-6 space-y-3 text-center">
              <h2 className="font-mono font-bold text-xl">{ctaHeading}</h2>
              <p className="text-sm text-muted-foreground">Get a full week of strength, running and conditioning built around your goals, with weight suggestions and progress tracking.</p>
              <Button className="font-mono" onClick={() => navigate('/login')}>START YOUR FREE TRIAL</Button>
            </CardContent>
          </Card>
          <section className="space-y-3">
            <h2 className="font-mono font-bold text-xl">Frequently asked questions</h2>
            {faqs.map((f) => (
              <div key={f.question} className="space-y-1"><h3 className="font-mono font-bold text-sm">{f.question}</h3><p className="text-sm text-muted-foreground">{f.answer}</p></div>
            ))}
          </section>
          <RelatedLinks exclude={path} />
        </div>
      </article>
    </div>
  );
}

export function TacticalAthleteTraining() {
  return (
    <GuidePage
      path="/tactical-athlete-training"
      seoTitle="Tactical Athlete Training Program: Strength, Running & Hero WODs"
      seoDescription="How to train like a tactical athlete: heavy strength work, running base, rucking-ready conditioning and durability. Includes the Forged 5 program and Hero WODs like Murph."
      eyebrow="Training guide"
      h1="Tactical Athlete Training"
      intro="A tactical athlete has to be strong, fast over distance and hard to break — often all in the same week. Training for that means balancing heavy lifting, a real running base and conditioning without burning out."
      sections={[
        { heading: 'What tactical athletes need', body: 'Military, law enforcement and first responders need a blend of qualities that most gym programs train one at a time.',
          points: ['Strength to carry gear, people and loads', 'An aerobic base for long runs, rucks and long days', 'Work capacity for short, brutal efforts', 'Durable joints, grip and lower legs', 'Recovery built into the week'] },
        { heading: 'Build the strength base', body: 'Heavy compound lifts — deadlifts, squats, presses, rows and pull-ups — are the foundation. Forged 5 trains most muscle groups twice a week with two heavy compound days, plus carries and tibialis work for durability.',
          points: ['Use double progression: add reps, then weight', 'Deload every fourth week', 'Keep accessories short of failure after heavy days'] },
        { heading: 'Add running and conditioning', body: 'Run on non-lifting days or after upper-body sessions so heavy leg days stay strong. Forged Operator schedules run and bike tracks around your lifting days and warns you when fatigue stacks up.' },
        { heading: 'Test yourself with Hero WODs', body: 'Hero WODs honor fallen service members and are a demanding test of work capacity. Use one every few weeks — Murph is the classic — and log your time to see progress. Scale reps, load or the vest so you finish with good form.' },
      ]}
      faqs={[
        { question: 'What is a tactical athlete?', answer: 'Someone whose job demands physical performance — soldiers, police officers, firefighters and other first responders. Their training balances strength, endurance and durability.' },
        { question: 'How many days a week should a tactical athlete train?', answer: 'Most do well with 4–5 lifting days plus 2–3 runs, arranged so the hardest leg sessions and hardest runs don’t land back to back. Forged 5 uses five lifting days with a recovery day in the middle.' },
        { question: 'Should I do Murph every week?', answer: 'No. Murph is very high volume. Using it or another Hero WOD as a periodic test is safer and gives you a clear benchmark.' },
      ]}
      ctaHeading="Train like a tactical athlete"
    />
  );
}

export function RangerSchoolPrep() {
  return (
    <GuidePage
      path="/ranger-school-prep"
      seoTitle="Ranger School Prep: How to Build the Fitness You Need"
      seoDescription="How to prepare for Ranger School physically: strength, running, rucking, pull-ups and durability. Includes a 12-week Ranger School prep program, Forged 5 strength work and Hero WODs."
      eyebrow="Ranger School prep"
      h1="Ranger School Prep"
      intro="Ranger School is one of the hardest physical courses in the military. Showing up already strong, durable and fit over distance gives you more room to handle the hunger, sleep loss and long movements. You don’t need to be a candidate to train to this standard."
      sections={[
        { heading: 'What to train', body: 'Preparation comes down to a few qualities built over months, not weeks.',
          points: ['Push-ups, pull-ups and core endurance under time limits', 'Running speed and endurance over several miles', 'Rucking with a loaded pack over long distances', 'Leg, foot and lower-leg durability', 'Grip and carrying strength'] },
        { heading: 'Strength first, then specificity', body: 'A solid strength base — like the heavy upper and lower days in Forged 5 — makes rucks and carries feel lighter and protects joints. As the course gets closer, shift toward test events, running and longer rucks.' },
        { heading: 'Know the current standards', body: 'Entry tests and graded events change over time. Check the current standards with your unit or the official Ranger School resources, then train a bit above them so a bad day still passes.' },
        { heading: 'Use Hero WODs as checkpoints', body: 'High-volume Hero WODs such as Murph test the bodyweight endurance and grit the course demands. Scale them early, then progress toward the full workout.' },
      ]}
      extra={
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-5 space-y-3">
            <h2 className="font-mono font-bold text-xl">12-Week Ranger School Prep program</h2>
            <p className="text-sm text-muted-foreground">A dedicated 12-week plan for candidates and for anyone who wants Ranger-level fitness.</p>
            <Button variant="outline" className="font-mono" onClick={() => openExternalUrl(RANGER_PREP_URL)}>View the 12-week program</Button>
          </CardContent>
        </Card>
      }
      faqs={[
        { question: 'How long should I prepare for Ranger School?', answer: 'Most people benefit from at least 12 weeks of focused training on top of a solid base. Starting from a lower fitness level, plan for longer.' },
        { question: 'Do I need to be a Ranger School candidate to use this training?', answer: 'No. The same strength, running and rucking work builds elite fitness for anyone.' },
        { question: 'Should I lift weights while preparing for Ranger School?', answer: 'Yes. Strength training supports rucking, carrying and injury resistance. Keep it heavy but controlled and fit it around your runs and rucks.' },
      ]}
      ctaHeading="Start building Ranger-level fitness"
    />
  );
}
