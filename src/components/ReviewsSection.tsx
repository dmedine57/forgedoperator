import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

interface Review {
  id: string;
  display_name: string;
  rating: number;
  title: string | null;
  body: string;
  created_at: string;
}

export default function ReviewsSection() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('reviews')
        .select('id, display_name, rating, title, body, created_at')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .limit(12);
      setReviews((data as Review[]) || []);
      setLoading(false);
    })();
  }, []);

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="py-16 md:py-20 px-4 bg-card/20">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-mono font-bold">What Operators Are Saying</h2>
          {avg && (
            <div className="flex items-center justify-center gap-2 font-mono text-sm text-muted-foreground">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      Number(avg) >= n ? 'fill-primary text-primary' : 'text-muted-foreground/40'
                    }`}
                  />
                ))}
              </div>
              <span>{avg} / 5 from {reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
            </div>
          )}
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground font-mono text-sm">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <Card className="bg-card/50 border-border/50 max-w-xl mx-auto">
            <CardContent className="p-8 text-center space-y-4">
              <Star className="w-10 h-10 fill-primary text-primary mx-auto" />
              <p className="text-muted-foreground">Be the first to leave a review.</p>
              <Button onClick={() => navigate('/review')} className="font-mono">
                Leave a Review
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <Card key={r.id} className="bg-card/50 border-border/50">
                <CardContent className="p-5 space-y-3">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          r.rating >= n ? 'fill-primary text-primary' : 'text-muted-foreground/30'
                        }`}
                      />
                    ))}
                  </div>
                  {r.title && <h3 className="font-mono font-bold text-sm">{r.title}</h3>}
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {r.body}
                  </p>
                  <p className="text-xs font-mono text-muted-foreground/80 pt-1 border-t border-border/30">
                    — {r.display_name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center">
          <Button size="lg" variant="outline" className="font-mono" onClick={() => navigate('/review')}>
            <Star className="w-4 h-4 mr-2 fill-primary text-primary" />
            Leave a Review
          </Button>
        </div>
      </div>
    </section>
  );
}
