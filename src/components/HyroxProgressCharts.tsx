import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useHyroxProgress } from '@/hooks/useHyroxProgress';
import { Loader2, TrendingDown, Activity } from 'lucide-react';
import { format } from 'date-fns';

// Format seconds to mm:ss
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Format pace (seconds per mile) to mm:ss/mi
function formatPace(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}/mi`;
}

// Chart colors for different stations
const STATION_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  '#8B5CF6',
  '#F97316',
  '#06B6D4',
];

export function HyroxProgressCharts() {
  const { stationProgress, runPaceProgress, loading } = useHyroxProgress();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  const hasStationData = stationProgress.some(s => s.data.length >= 2);
  const hasRunData = runPaceProgress.length >= 2;

  if (!hasStationData && !hasRunData) {
    return null;
  }

  // Prepare station chart data - combine all stations by date
  const stationChartData: Record<string, any>[] = [];
  if (hasStationData) {
    const allDates = new Set<string>();
    stationProgress.forEach(station => {
      station.data.forEach(d => allDates.add(d.date));
    });

    Array.from(allDates).sort().forEach(date => {
      const dataPoint: Record<string, any> = { 
        date,
        dateLabel: format(new Date(date), 'MMM d')
      };
      stationProgress.forEach(station => {
        const entry = station.data.find(d => d.date === date);
        if (entry) {
          dataPoint[station.stationKey] = entry.timeSeconds;
        }
      });
      stationChartData.push(dataPoint);
    });
  }

  // Prepare run pace chart data
  const runChartData = runPaceProgress.map(d => ({
    date: d.date,
    dateLabel: format(new Date(d.date), 'MMM d'),
    pace: d.avgPaceSeconds,
    weekNumber: d.weekNumber
  }));

  return (
    <div className="space-y-6">
      {/* Running Pace Trend */}
      {hasRunData && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              Running Pace Trend
              {runPaceProgress.length > 1 && (
                <span className="text-xs font-normal text-muted-foreground ml-auto">
                  {runPaceProgress[runPaceProgress.length - 1].avgPaceSeconds < runPaceProgress[0].avgPaceSeconds ? (
                    <span className="text-primary flex items-center gap-1">
                      <TrendingDown className="w-3 h-3" /> Improving
                    </span>
                  ) : null}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={runChartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis 
                    tickFormatter={(v) => formatTime(v)}
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    domain={['dataMin - 30', 'dataMax + 30']}
                    reversed // Lower pace = faster = better, so reverse axis
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [formatPace(value), 'Avg Pace']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pace" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground font-mono">
              <span>Start: {formatPace(runPaceProgress[0]?.avgPaceSeconds || 0)}</span>
              <span>Current: {formatPace(runPaceProgress[runPaceProgress.length - 1]?.avgPaceSeconds || 0)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Station Time Improvements */}
      {hasStationData && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-primary" />
              Station Time Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stationChartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis 
                    tickFormatter={(v) => formatTime(v)}
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    reversed // Lower time = faster = better
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number, name: string) => {
                      const station = stationProgress.find(s => s.stationKey === name);
                      return [formatTime(value), station?.stationName || name];
                    }}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Legend 
                    formatter={(value) => {
                      const station = stationProgress.find(s => s.stationKey === value);
                      return <span className="text-xs">{station?.stationName || value}</span>;
                    }}
                    wrapperStyle={{ fontSize: '10px' }}
                  />
                  {stationProgress.map((station, idx) => (
                    <Line 
                      key={station.stationKey}
                      type="monotone" 
                      dataKey={station.stationKey}
                      stroke={STATION_COLORS[idx % STATION_COLORS.length]}
                      strokeWidth={2}
                      dot={{ fill: STATION_COLORS[idx % STATION_COLORS.length], strokeWidth: 0, r: 3 }}
                      activeDot={{ r: 5 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
