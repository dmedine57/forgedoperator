import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMissionDebriefs } from '@/hooks/useMissionDebriefs';
import { TrendingUp, Activity, Target } from 'lucide-react';

export default function TrendsCard() {
  const { getTrendsData, loading } = useMissionDebriefs();
  const [trends, setTrends] = useState({ volume7d: 0, volume28d: 0, missionsThisWeek: 0 });

  useEffect(() => {
    getTrendsData().then(setTrends);
  }, [getTrendsData]);

  const formatVolume = (vol: number) => {
    if (vol >= 1000) {
      return `${(vol / 1000).toFixed(1)}k`;
    }
    return vol.toLocaleString();
  };

  if (loading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="py-4">
          <div className="animate-pulse text-xs text-muted-foreground font-mono">LOADING INTEL...</div>
        </CardContent>
      </Card>
    );
  }

  // Don't show if no data
  if (trends.volume7d === 0 && trends.volume28d === 0 && trends.missionsThisWeek === 0) {
    return null;
  }

  return (
    <Card className="bg-card/50 border-border/50 mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
          <Activity className="w-4 h-4 text-primary" />
          OPERATIONS INTEL
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="w-3 h-3 text-primary" />
            </div>
            <p className="text-lg font-mono font-bold text-primary">{formatVolume(trends.volume7d)}</p>
            <p className="text-[10px] text-muted-foreground font-mono">VOL 7D (lb)</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="w-3 h-3 text-muted-foreground" />
            </div>
            <p className="text-lg font-mono font-bold text-foreground">{formatVolume(trends.volume28d)}</p>
            <p className="text-[10px] text-muted-foreground font-mono">VOL 28D (lb)</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Target className="w-3 h-3 text-green-500" />
            </div>
            <p className="text-lg font-mono font-bold text-green-500">{trends.missionsThisWeek}</p>
            <p className="text-[10px] text-muted-foreground font-mono">THIS WEEK</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
