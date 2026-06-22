import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, Loader2, ArrowLeft, Check } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import SEOHead from '@/components/SEOHead';

const reviewSchema = z.object({
  display_name: z.string().trim().min(1, 'Name is required').max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional(),
  body: z.string().trim().min(10, 'Tell us a bit more (10+ characters)').max(1000),
});

export default function Review() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const { toast } = useToast();

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (profile?.full_name && !displayName) setDisplayName(profile.full_name);
  }, [profile, displayName]);

  useEffect(() => {
    if (!loading && !user) {
      navigate(`/login?redirect=${encodeURIComponent('/review')}`);
    }
  }, [user, loading, navigate]);

  const handleSubmit = async () => {
    const parsed = reviewSchema.safeParse({
      display_name: displayName,
      rating,
      title: title || undefined,
      body,
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      toast({ variant: 'destructive', title: 'Check your review', description: first.message });
      return;
    }

    if (!user) return;

    setSubmitting(true);
    const { error } = await supabase.from('reviews').insert({
      user_id: user.id,
      display_name: parsed.data.display_name,
      rating: parsed.data.rating,
      title: parsed.data.title ?? null,
      body: parsed.data.body,
    });
    setSubmitting(false);

    if (error) {
      toast({ variant: 'destructive', title: 'Could not submit', description: error.message });
      return;
    }

    setSubmitted(true);
    toast({ title: 'Review posted', description: 'Thanks for the support, operator.' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">LOADING...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHead title="Leave a Review" description="Share your experience with Forged Operator." path="/review" />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <AppLogo size="md" />
            <span className="font-mono font-bold tracking-wider text-lg">FORGED OPERATOR</span>
          </button>
          <Button variant="ghost" size="sm" className="font-mono" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Home
          </Button>
        </div>
      </nav>

      <main className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          {submitted ? (
            <Card className="bg-card/50 border-border/50">
              <CardContent className="p-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7 text-primary" />
                </div>
                <h1 className="text-2xl font-mono font-bold">Review submitted</h1>
                <p className="text-muted-foreground">
                  Your review is now live on the homepage. Thanks for helping other operators find us.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Button onClick={() => navigate('/')} className="font-mono">See it on the homepage</Button>
                  <Button variant="outline" onClick={() => navigate('/week')} className="font-mono">
                    Back to training
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="font-mono text-2xl flex items-center gap-2">
                  <Star className="w-6 h-6 fill-primary text-primary" />
                  Leave a Review
                </CardTitle>
                <CardDescription>
                  Your review will appear on the Forged Operator homepage.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label className="font-mono text-xs text-muted-foreground">RATING</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => {
                      const active = (hover || rating) >= n;
                      return (
                        <button
                          key={n}
                          type="button"
                          onMouseEnter={() => setHover(n)}
                          onMouseLeave={() => setHover(0)}
                          onClick={() => setRating(n)}
                          className="p-1 transition-transform hover:scale-110"
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                        >
                          <Star
                            className={`w-8 h-8 ${active ? 'fill-primary text-primary' : 'text-muted-foreground/40'}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="font-mono text-xs text-muted-foreground">YOUR NAME</Label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={60}
                    placeholder="How you want to be credited"
                    className="bg-background/50 font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-mono text-xs text-muted-foreground">TITLE (OPTIONAL)</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Finally a program that respects fatigue"
                    className="bg-background/50 font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-mono text-xs text-muted-foreground">YOUR REVIEW</Label>
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    maxLength={1000}
                    placeholder="What's been working for you? What changed since you started training with structure?"
                    className="bg-background/50 font-mono text-sm min-h-[140px]"
                  />
                  <p className="text-xs text-muted-foreground text-right font-mono">{body.length}/1000</p>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={submitting || rating === 0}
                  className="w-full font-mono"
                  size="lg"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4 mr-2 fill-current" />
                      POST REVIEW
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
