import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useCardioProgress } from '@/hooks/useCardioProgress';
import { Loader2, TrendingUp, TrendingDown, Route, Bike, Activity, Waves } from 'lucide-react';

// Format seconds per mile to mm:ss
function formatPace(seconds: number): string {
  if (!seconds || seconds <= 0) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function CardioProgressCharts() {
  const { weeklyMileage, paceProgress, totalRunMiles, totalBikeMiles, totalSwimMeters, loading } = useCardioProgress();

  if (loading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  // Don't show if no data at all
  if (weeklyMileage.length === 0 && paceProgress.length === 0) {
    return null;
  }

  const hasRunData = weeklyMileage.some(w => w.runMiles > 0);
  const hasBikeData = weeklyMileage.some(w => w.bikeMiles > 0);
  const hasSwimData = weeklyMileage.some(w => w.swimMeters > 0);
  const hasPaceData = paceProgress.length > 0;

  // Check if pace is improving (lower is better)
  const paceImproving = hasPaceData && paceProgress.length > 1 && 
    paceProgress[paceProgress.length - 1].paceSeconds < paceProgress[0].paceSeconds;

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className={`grid gap-3 ${hasSwimData ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Route className="w-4 h-4 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold font-mono text-primary">{totalRunMiles}</p>
            <p className="text-xs font-mono text-muted-foreground">Run Miles</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Bike className="w-4 h-4 mx-auto mb-1 text-chart-2" />
            <p className="text-2xl font-bold font-mono text-chart-2">{totalBikeMiles}</p>
            <p className="text-xs font-mono text-muted-foreground">Bike Miles</p>
          </CardContent>
        </Card>
        {hasSwimData && (
          <Card className="bg-card/50 border-border/50">
            <CardContent className="py-3 text-center">
              <Waves className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
              <p className="text-2xl font-bold font-mono text-cyan-400">{totalSwimMeters.toLocaleString()}</p>
              <p className="text-xs font-mono text-muted-foreground">Swim Meters</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Running Pace Trend Chart */}
      {hasPaceData && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Running Pace Trend
              {paceImproving && (
                <span className="text-xs font-normal text-primary flex items-center gap-1 ml-auto">
                  <TrendingDown className="w-3 h-3" /> Improving
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={paceProgress} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                    tickFormatter={(val) => formatPace(val)}
                    domain={['dataMin - 30', 'dataMax + 30']}
                    reversed // Lower pace is better, so reverse axis
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [formatPace(value) + '/mi', 'Pace']}
                    labelFormatter={(label) => label}
                  />
                  <Line 
                    type="monotone"
                    dataKey="paceSeconds" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }}
                    activeDot={{ r: 5, fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Mileage Chart */}
      {weeklyMileage.length > 0 && (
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
                <BarChart data={weeklyMileage} margin={{ top: 5, right: hasSwimData ? 5 : 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                  <XAxis 
                    dataKey="weekLabel" 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis 
                    yAxisId="left"
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickLine={{ stroke: 'hsl(var(--border))' }}
                    tickFormatter={(val) => `${val}`}
                  />
                  {hasSwimData && (
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 10, fill: '#22d3ee' }}
                      axisLine={{ stroke: '#22d3ee' }}
                      tickLine={{ stroke: '#22d3ee' }}
                      tickFormatter={(val) => `${val}m`}
                    />
                  )}
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '12px'
                    }}
                    formatter={(value: number, name: string) => [
                      name === 'swimMeters' ? `${value}m` : `${value} mi`,
                      name === 'runMiles' ? 'Run' : name === 'bikeMiles' ? 'Bike' : 'Swim'
                    ]}
                    labelFormatter={(label) => `Week of ${label}`}
                  />
                  <Legend 
                    wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }}
                    formatter={(value) => value === 'runMiles' ? 'Run' : value === 'bikeMiles' ? 'Bike' : 'Swim'}
                  />
                  {hasRunData && (
                    <Bar 
                      dataKey="runMiles" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                      name="runMiles"
                      yAxisId="left"
                    />
                  )}
                  {hasBikeData && (
                    <Bar 
                      dataKey="bikeMiles" 
                      fill="hsl(var(--chart-2))" 
                      radius={[4, 4, 0, 0]}
                      name="bikeMiles"
                      yAxisId="left"
                    />
                  )}
                  {hasSwimData && (
                    <Bar 
                      dataKey="swimMeters" 
                      fill="#22d3ee"
                      radius={[4, 4, 0, 0]}
                      name="swimMeters"
                      yAxisId="right"
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
