import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePersonalRecords, ExercisePRData, calculate1RMPercentage } from '@/hooks/usePersonalRecords';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Search, Trophy, TrendingUp, ChevronRight, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function PersonalRecords() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedExercise = searchParams.get('exercise');
  
  const { exercises, loading, fetchExercisePRs } = usePersonalRecords();
  const [searchQuery, setSearchQuery] = useState('');
  const [exerciseData, setExerciseData] = useState<ExercisePRData | null>(null);
  const [loadingExercise, setLoadingExercise] = useState(false);

  // Filter exercises based on search
  const filteredExercises = exercises.filter(ex =>
    ex.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Load exercise data when selected
  useEffect(() => {
    if (selectedExercise) {
      setLoadingExercise(true);
      fetchExercisePRs(selectedExercise).then(data => {
        setExerciseData(data);
        setLoadingExercise(false);
      });
    } else {
      setExerciseData(null);
    }
  }, [selectedExercise, fetchExercisePRs]);

  const handleSelectExercise = (exerciseName: string) => {
    setSearchParams({ exercise: exerciseName });
  };

  const handleBack = () => {
    if (selectedExercise) {
      setSearchParams({});
    } else {
      navigate('/profile');
    }
  };

  // 1RM percentage grid (100% down to 45%)
  const percentages = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">
              {selectedExercise || 'PERSONAL RECORDS'}
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {!selectedExercise ? (
          // Exercise List View
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search exercises..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-card/50 font-mono"
              />
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : filteredExercises.length === 0 ? (
              <Card className="bg-card/50 border-border/50">
                <CardContent className="py-12 text-center">
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground font-mono">
                    {searchQuery ? 'No exercises found' : 'Complete workouts to see your PRs'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <ScrollArea className="h-[calc(100vh-200px)]">
                <div className="space-y-1">
                  {filteredExercises.map(exercise => (
                    <button
                      key={exercise}
                      onClick={() => handleSelectExercise(exercise)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-card/30 hover:bg-card/50 border border-border/30 hover:border-primary/30 transition-colors"
                    >
                      <span className="font-mono text-sm text-primary">{exercise}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        ) : loadingExercise ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : !exerciseData ? (
          <Card className="bg-card/50 border-border/50">
            <CardContent className="py-12 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground font-mono">No data for this exercise yet</p>
            </CardContent>
          </Card>
        ) : (
          // Exercise Detail View
          <div className="space-y-6">
            {/* YTD Trend Chart */}
            {exerciseData.ytdData.length > 1 && (
              <Card className="bg-card/50 border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
                    <TrendingUp className="w-4 h-4" />
                    YTD ESTIMATED 1RM TREND
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={exerciseData.ytdData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(val) => format(new Date(val), 'MMM d')}
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={10}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={10}
                          domain={['dataMin - 10', 'dataMax + 10']}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            fontFamily: 'monospace',
                            fontSize: '12px'
                          }}
                          labelFormatter={(val) => format(new Date(val), 'MMM d, yyyy')}
                          formatter={(value: number) => [`${value} lb`, 'Est. 1RM']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="estimated1RM" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Heaviest Lifts */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="font-mono text-base">Heaviest Lifts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {exerciseData.heaviestLifts.map((lift, index) => (
                    <div key={index} className="text-center">
                      <p className="text-xs text-muted-foreground font-mono">
                        1×{lift.reps}
                      </p>
                      <p className="text-2xl font-bold font-mono">
                        {lift.weight}
                      </p>
                    </div>
                  ))}
                  {exerciseData.heaviestLifts.length === 0 && (
                    <p className="col-span-3 text-center text-muted-foreground font-mono text-sm">
                      No completed sets logged yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 1RM Percentages */}
            {exerciseData.estimated1RM > 0 && (
              <Card className="bg-card/50 border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="font-mono text-base">1-Rep Max Percentages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    {percentages.map(pct => (
                      <div key={pct} className="text-center">
                        <p className="text-xs text-muted-foreground font-mono">
                          {pct}%
                        </p>
                        <p className="text-2xl font-bold font-mono">
                          {calculate1RMPercentage(exerciseData.estimated1RM, pct)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground font-mono text-center">
                    Calculated using Brzycki formula
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
