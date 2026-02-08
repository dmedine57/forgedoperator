import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSwimProgress } from '@/hooks/useSwimProgress';
import { Loader2, TrendingDown, Waves, Droplets, Hash } from 'lucide-react';

function formatPacePer100(seconds: number): string {
  if (!seconds || seconds <= 0) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function SwimProgressCharts() {
  const { weeklyDistance, sessionTrends, totalMeters, totalSessions, bestPacePerHundred, loading } = useSwimProgress();

  if (loading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
        </CardContent>
      </Card>
    );
  }

  if (weeklyDistance.length === 0 && sessionTrends.length === 0) {
    return null;
  }

  const hasPaceData = sessionTrends.length > 1;
  const paceImproving = hasPaceData &&
    sessionTrends[sessionTrends.length - 1].pacePerHundred < sessionTrends[0].pacePerHundred;

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Waves className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
            <p className="text-2xl font-bold font-mono text-cyan-400">{totalMeters.toLocaleString()}</p>
            <p className="text-xs font-mono text-muted-foreground">Total Meters</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Hash className="w-4 h-4 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold font-mono text-primary">{totalSessions}</p>
            <p className="text-xs font-mono text-muted-foreground">Sessions</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="py-3 text-center">
            <Droplets className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
            <p className="text-2xl font-bold font-mono text-cyan-400">{formatPacePer100(bestPacePerHundred)}</p>
            <p className="text-xs font-mono text-muted-foreground">Best /100m</p>
          </CardContent>
        </Card>
      </div>

      {/* Pace per 100m Trend */}
      {hasPaceData && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400" />
              Pace per 100m Trend
              {paceImproving && (
                <span className="text-xs font-normal text-cyan-400 flex items-center gap-1 ml-auto">
                  <TrendingDown className="w-3 h-3" /> Improving
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sessionTrends} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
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
                    tickFormatter={(val) => formatPacePer100(val)}
                    domain={['dataMin - 5', 'dataMax + 5']}
                    reversed
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [formatPacePer100(value) + '/100m', 'Pace']}
                    labelFormatter={(label) => label}
                  />
                  <Line
                    type="monotone"
                    dataKey="pacePerHundred"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    dot={{ fill: '#22d3ee', strokeWidth: 0, r: 3 }}
                    activeDot={{ r: 5, fill: '#22d3ee' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Distance */}
      {weeklyDistance.length > 0 && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Waves className="w-4 h-4 text-cyan-400" />
              Weekly Swim Distance (Last 12 Weeks)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyDistance} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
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
                    tickFormatter={(val) => `${val}m`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                    }}
                    formatter={(value: number, name: string) => [
                      name === 'totalMeters' ? `${value}m` : value,
                      name === 'totalMeters' ? 'Distance' : 'Sessions',
                    ]}
                    labelFormatter={(label) => `Week of ${label}`}
                  />
                  <Bar
                    dataKey="totalMeters"
                    fill="#22d3ee"
                    radius={[4, 4, 0, 0]}
                    name="totalMeters"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
