import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useCardioProgress } from '@/hooks/useCardioProgress';
import { Loader2, TrendingUp, Route, Bike } from 'lucide-react';

export function CardioProgressCharts() {
  const { weeklyMileage, totalRunMiles, totalBikeMiles, loading } = useCardioProgress();

  if (loading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  // Don't show if no data
  if (weeklyMileage.length === 0) {
    return null;
  }

  const hasRunData = weeklyMileage.some(w => w.runMiles > 0);
  const hasBikeData = weeklyMileage.some(w => w.bikeMiles > 0);

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Route className="w-4 h-4 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold font-mono text-primary">{totalRunMiles}</p>
            <p className="text-xs font-mono text-muted-foreground">Total Run Miles</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Bike className="w-4 h-4 mx-auto mb-1 text-chart-2" />
            <p className="text-2xl font-bold font-mono text-chart-2">{totalBikeMiles}</p>
            <p className="text-xs font-mono text-muted-foreground">Total Bike Miles</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Mileage Chart */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="font-mono text-sm flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Weekly Mileage (Last 12 Weeks)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyMileage} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                <XAxis 
                  dataKey="weekLabel" 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={{ stroke: 'hsl(var(--border))' }}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontFamily: 'monospace',
                    fontSize: '12px'
                  }}
                  formatter={(value: number, name: string) => [
                    `${value} mi`,
                    name === 'runMiles' ? 'Run' : 'Bike'
                  ]}
                  labelFormatter={(label) => `Week of ${label}`}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                  formatter={(value) => value === 'runMiles' ? 'Run' : 'Bike'}
                />
                {hasRunData && (
                  <Bar 
                    dataKey="runMiles" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]}
                    name="runMiles"
                  />
                )}
                {hasBikeData && (
                  <Bar 
                    dataKey="bikeMiles" 
                    fill="hsl(var(--chart-2))" 
                    radius={[4, 4, 0, 0]}
                    name="bikeMiles"
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
