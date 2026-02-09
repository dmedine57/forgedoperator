import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown } from 'lucide-react';
import { format } from 'date-fns';
import { EventResult } from '@/hooks/useEventResults';
import { EVENT_DEFINITIONS, formatEventTime } from '@/lib/eventDefinitions';

interface EventProgressChartsProps {
  results: EventResult[];
}

export function EventProgressCharts({ results }: EventProgressChartsProps) {
  // Group results by event_key, only show events with 2+ results
  const eventGroups = EVENT_DEFINITIONS
    .map(event => ({
      event,
      data: results
        .filter(r => r.event_key === event.key)
        .sort((a, b) => new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime()),
    }))
    .filter(g => g.data.length >= 2);

  if (eventGroups.length === 0) return null;

  return (
    <div className="space-y-4">
      {eventGroups.map(({ event, data }) => {
        const chartData = data.map(r => ({
          date: r.completed_at,
          dateLabel: format(new Date(r.completed_at), 'MMM d'),
          time: r.total_time_seconds,
        }));

        const first = data[0].total_time_seconds;
        const last = data[data.length - 1].total_time_seconds;
        const improving = last < first;

        return (
          <Card key={event.key} className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-primary" />
                {event.name}
                {improving && (
                  <span className="text-xs font-normal text-primary ml-auto flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> Improving
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                    <XAxis
                      dataKey="dateLabel"
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={{ stroke: 'hsl(var(--border))' }}
                    />
                    <YAxis
                      tickFormatter={(v) => formatEventTime(v)}
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={{ stroke: 'hsl(var(--border))' }}
                      domain={['dataMin - 30', 'dataMax + 30']}
                      reversed
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value: number) => [formatEventTime(value), 'Time']}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="time"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted-foreground font-mono">
                <span>First: {formatEventTime(first)}</span>
                <span>Latest: {formatEventTime(last)}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
