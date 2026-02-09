import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePersonalRecords, ExercisePRData, calculate1RMPercentage, calculateBrzycki1RM } from '@/hooks/usePersonalRecords';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Search, Trophy, TrendingUp, ChevronRight, Loader2, Plus, Timer, Route, Zap, Target, Dumbbell, Flag, Waves } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { ExercisePicker } from '@/components/ExercisePicker';
import { HyroxProgressCharts } from '@/components/HyroxProgressCharts';
import { HyroxPRForm } from '@/components/HyroxPRForm';
import { CardioProgressCharts } from '@/components/CardioProgressCharts';
import { SwimProgressCharts } from '@/components/SwimProgressCharts';
import { useEventResults } from '@/hooks/useEventResults';
import { EVENT_DEFINITIONS, formatEventTime, getEventsByCategory } from '@/lib/eventDefinitions';
import { EventProgressCharts } from '@/components/EventProgressCharts';
import { Badge } from '@/components/ui/badge';

export default function PersonalRecords() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedExercise = searchParams.get('exercise');
  
  const { exercises, cardioPRs, metconPRs, hyroxPRs, loading, fetchExercisePRs, addManualPR, addManualHyroxPR, fetchExercises, fetchHyroxPRs } = usePersonalRecords();
  const { results: eventResults, getBestResult } = useEventResults();
  const [searchQuery, setSearchQuery] = useState('');
  const [exerciseData, setExerciseData] = useState<ExercisePRData | null>(null);
  const [loadingExercise, setLoadingExercise] = useState(false);
  
  // Manual PR form state
  const [showAddPR, setShowAddPR] = useState(false);
  const [manualExercise, setManualExercise] = useState('');
  const [manualWeight, setManualWeight] = useState('');
  const [manualReps, setManualReps] = useState('');
  const [addingPR, setAddingPR] = useState(false);
  const [showAddHyroxPR, setShowAddHyroxPR] = useState(false);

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

  const handleAddPR = async () => {
    if (!manualExercise.trim() || !manualWeight || !manualReps) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setAddingPR(true);
    const success = await addManualPR(manualExercise.trim(), Number(manualWeight), Number(manualReps));
    setAddingPR(false);
    
    if (success) {
      toast.success('PR added successfully!');
      setShowAddPR(false);
      setManualExercise('');
      setManualWeight('');
      setManualReps('');
      await fetchExercises();
      // If we're viewing the same exercise, refresh its data
      if (selectedExercise === manualExercise.trim()) {
        const data = await fetchExercisePRs(selectedExercise);
        setExerciseData(data);
      }
    } else {
      toast.error('Failed to add PR');
    }
  };

  const estimated1RMPreview = manualWeight && manualReps 
    ? calculateBrzycki1RM(Number(manualWeight), Number(manualReps))
    : null;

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
          <Dialog open={showAddPR} onOpenChange={setShowAddPR}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[350px]">
              <DialogHeader>
                <DialogTitle className="font-mono">Add Manual PR</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="font-mono text-xs">Exercise</Label>
                  <ExercisePicker
                    value={manualExercise}
                    onChange={setManualExercise}
                    placeholder="Select exercise..."
                    modalityFilter="all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="weight" className="font-mono text-xs">Weight (lb)</Label>
                    <Input
                      id="weight"
                      type="number"
                      value={manualWeight}
                      onChange={(e) => setManualWeight(e.target.value)}
                      placeholder="225"
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reps" className="font-mono text-xs">Reps</Label>
                    <Input
                      id="reps"
                      type="number"
                      value={manualReps}
                      onChange={(e) => setManualReps(e.target.value)}
                      placeholder="5"
                      className="font-mono"
                    />
                  </div>
                </div>
                {estimated1RMPreview && (
                  <div className="bg-primary/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground font-mono">Estimated 1RM</p>
                    <p className="text-2xl font-bold font-mono text-primary">{estimated1RMPreview} lb</p>
                  </div>
                )}
                <Button 
                  onClick={handleAddPR} 
                  disabled={addingPR}
                  className="w-full font-mono"
                >
                  {addingPR ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {addingPR ? 'Adding...' : 'Add PR'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {!selectedExercise ? (
          // Tabbed List View
          <Tabs defaultValue="strength" className="space-y-4">
            <TabsList className="grid w-full grid-cols-6 bg-card/50">
              <TabsTrigger value="strength" className="font-mono text-[10px] sm:text-xs px-1">
                <Trophy className="w-3 h-3 mr-0.5 sm:mr-1" />
                Strength
              </TabsTrigger>
              <TabsTrigger value="events" className="font-mono text-[10px] sm:text-xs px-1">
                <Flag className="w-3 h-3 mr-0.5 sm:mr-1" />
                Events
              </TabsTrigger>
              <TabsTrigger value="crossfit" className="font-mono text-[10px] sm:text-xs px-1">
                <Zap className="w-3 h-3 mr-0.5 sm:mr-1" />
                CrossFit
              </TabsTrigger>
              <TabsTrigger value="hyrox" className="font-mono text-[10px] sm:text-xs px-1">
                <Target className="w-3 h-3 mr-0.5 sm:mr-1" />
                HYROX
              </TabsTrigger>
              <TabsTrigger value="cardio" className="font-mono text-[10px] sm:text-xs px-1">
                <Timer className="w-3 h-3 mr-0.5 sm:mr-1" />
                Cardio
              </TabsTrigger>
              <TabsTrigger value="swim" className="font-mono text-[10px] sm:text-xs px-1">
                <Waves className="w-3 h-3 mr-0.5 sm:mr-1" />
                Swim
              </TabsTrigger>
            </TabsList>

            <TabsContent value="strength" className="space-y-4">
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
                <ScrollArea className="h-[calc(100vh-260px)]">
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
            </TabsContent>

            <TabsContent value="events" className="space-y-4">
              {(() => {
                const eventsWithResults = EVENT_DEFINITIONS.filter(event => getBestResult(event.key) !== null);

                return (
                  <div className="space-y-6">
                    {/* Progress Charts */}
                    <EventProgressCharts results={eventResults} />
                    {eventsWithResults.length === 0 ? (
                      <Card className="bg-card/50 border-border/50">
                        <CardContent className="py-12 text-center">
                          <Flag className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground font-mono">
                            Log event results from your Profile to see PRs here
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      EVENT_DEFINITIONS.filter(event => getBestResult(event.key) !== null).map(event => {
                        const best = getBestResult(event.key)!;
                        return (
                          <Card key={event.key} className="bg-card/50 border-border/50">
                            <CardContent className="py-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="font-mono text-xs text-muted-foreground">{event.name}</p>
                                    {event.isMultiLeg && (
                                      <Badge variant="outline" className="text-[10px] font-mono">TRI</Badge>
                                    )}
                                  </div>
                                  <p className="font-mono text-2xl font-bold text-primary">
                                    {formatEventTime(best.total_time_seconds)}
                                  </p>
                                  {event.isMultiLeg && best.swim_time_seconds && best.bike_time_seconds && best.run_time_seconds && (
                                    <p className="font-mono text-[10px] text-muted-foreground">
                                      S: {formatEventTime(best.swim_time_seconds)} / B: {formatEventTime(best.bike_time_seconds)} / R: {formatEventTime(best.run_time_seconds)}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-mono text-xs text-muted-foreground">
                                    {format(new Date(best.completed_at), 'MMM d, yyyy')}
                                  </p>
                                  <Trophy className="w-5 h-5 text-primary ml-auto mt-1" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </div>
                );
              })()}
            </TabsContent>

            <TabsContent value="crossfit" className="space-y-4">
              {metconPRs.length === 0 ? (
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="py-12 text-center">
                    <Zap className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-mono">
                      Complete CrossFit sessions to see your metcon PRs
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-3">
                  {metconPRs.map((pr, index) => (
                    <Card key={index} className="bg-card/50 border-border/50">
                      <CardContent className="py-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-mono text-xs text-muted-foreground">{pr.metconName}</p>
                            <p className="font-mono text-2xl font-bold text-primary">{pr.score}</p>
                            <p className="font-mono text-xs text-muted-foreground capitalize">
                              {pr.scaleOption} • {pr.scoreType.replace('_', ' ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs text-muted-foreground">
                              {format(new Date(pr.date), 'MMM d, yyyy')}
                            </p>
                            {pr.rpe && (
                              <p className="font-mono text-xs text-muted-foreground mt-1">RPE {pr.rpe}</p>
                            )}
                            <Zap className="w-5 h-5 text-primary ml-auto mt-1" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="hyrox" className="space-y-4">
              {/* Race Simulation Button */}
              <Button 
                onClick={() => navigate('/hyrox-race')}
                className="w-full font-mono bg-gradient-to-r from-primary to-primary/80"
              >
                <Flag className="w-4 h-4 mr-2" />
                Start Race Simulation
              </Button>

              {/* Add HYROX PR Button */}
              <Dialog open={showAddHyroxPR} onOpenChange={setShowAddHyroxPR}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full font-mono text-xs border-dashed">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Manual PR
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[400px]">
                  <DialogHeader>
                    <DialogTitle className="font-mono">Add HYROX PR</DialogTitle>
                  </DialogHeader>
                  <HyroxPRForm 
                    onSubmit={addManualHyroxPR}
                    onSuccess={() => setShowAddHyroxPR(false)}
                  />
                </DialogContent>
              </Dialog>

              {/* Progress Charts */}
              <HyroxProgressCharts />

              {hyroxPRs.length === 0 ? (
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="py-12 text-center">
                    <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-mono">
                      Complete HYROX sessions to see your PRs
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Race Simulation PRs */}
                  {hyroxPRs.filter(pr => pr.type === 'race_simulation').length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Race Performance</h3>
                      <div className="grid gap-3">
                        {hyroxPRs.filter(pr => pr.type === 'race_simulation').map((pr, index) => (
                          <Card key={index} className="bg-card/50 border-border/50">
                            <CardContent className="py-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-mono text-xs text-muted-foreground">{pr.label}</p>
                                  <p className="font-mono text-2xl font-bold text-primary">{pr.value}</p>
                                  {pr.secondaryValue && (
                                    <p className="font-mono text-xs text-muted-foreground">{pr.secondaryValue}</p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-mono text-xs text-muted-foreground">
                                    {format(new Date(pr.date), 'MMM d, yyyy')}
                                  </p>
                                  {pr.rpe && (
                                    <p className="font-mono text-xs text-muted-foreground mt-1">RPE {pr.rpe}</p>
                                  )}
                                  <Target className="w-5 h-5 text-primary ml-auto mt-1" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Benchmark Workout PRs */}
                  {hyroxPRs.filter(pr => pr.type === 'benchmark').length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Benchmark Workouts</h3>
                      <div className="grid gap-3">
                        {hyroxPRs.filter(pr => pr.type === 'benchmark').map((pr, index) => (
                          <Card key={index} className="bg-card/50 border-border/50">
                            <CardContent className="py-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-mono text-xs text-muted-foreground">{pr.label}</p>
                                  <p className="font-mono text-2xl font-bold text-primary">{pr.value}</p>
                                  {pr.secondaryValue && (
                                    <p className="font-mono text-xs text-muted-foreground capitalize">{pr.secondaryValue}</p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-mono text-xs text-muted-foreground">
                                    {format(new Date(pr.date), 'MMM d, yyyy')}
                                  </p>
                                  {pr.rpe && (
                                    <p className="font-mono text-xs text-muted-foreground mt-1">RPE {pr.rpe}</p>
                                  )}
                                  <Zap className="w-5 h-5 text-primary ml-auto mt-1" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Strength PRs */}
                  {hyroxPRs.filter(pr => pr.type === 'strength').length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Strength Records</h3>
                      <div className="grid gap-3">
                        {hyroxPRs.filter(pr => pr.type === 'strength').map((pr, index) => (
                          <Card key={index} className="bg-card/50 border-border/50">
                            <CardContent className="py-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-mono text-xs text-muted-foreground">{pr.label}</p>
                                  <p className="font-mono text-2xl font-bold text-primary">{pr.value}</p>
                                  {pr.secondaryValue && (
                                    <p className="font-mono text-xs text-muted-foreground">{pr.secondaryValue}</p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-mono text-xs text-muted-foreground">
                                    {format(new Date(pr.date), 'MMM d, yyyy')}
                                  </p>
                                  <Dumbbell className="w-5 h-5 text-primary ml-auto mt-1" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Station PRs */}
                  {hyroxPRs.filter(pr => pr.type === 'station').length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Station Records</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {hyroxPRs.filter(pr => pr.type === 'station').map((pr, index) => (
                          <Card key={index} className="bg-card/50 border-border/50">
                            <CardContent className="py-3">
                              <p className="font-mono text-[10px] text-muted-foreground truncate">{pr.label}</p>
                              <p className="font-mono text-lg font-bold text-primary">{pr.value}</p>
                              <p className="font-mono text-[10px] text-muted-foreground">
                                {format(new Date(pr.date), 'MMM d')}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="cardio" className="space-y-4">
              {/* Cardio Progress Charts */}
              <CardioProgressCharts />

              {cardioPRs.filter(pr => pr.category !== 'swim').length === 0 ? (
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="py-12 text-center">
                    <Route className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-mono">
                      Complete runs or rides to see your cardio PRs
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-3">
                  {cardioPRs.filter(pr => pr.category !== 'swim').map((pr, index) => (
                    <Card key={index} className="bg-card/50 border-border/50">
                      <CardContent className="py-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-mono text-xs text-muted-foreground">{pr.label}</p>
                            <p className="font-mono text-2xl font-bold text-primary">{pr.value}</p>
                            {pr.secondaryValue && (
                              <p className="font-mono text-xs text-muted-foreground">{pr.secondaryValue}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs text-muted-foreground">
                              {format(new Date(pr.date), 'MMM d, yyyy')}
                            </p>
                            {pr.type === 'time' ? (
                              <Timer className="w-5 h-5 text-primary ml-auto mt-1" />
                            ) : (
                              <Route className="w-5 h-5 text-primary ml-auto mt-1" />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="swim" className="space-y-4">
              {/* Swim Progress Charts */}
              <SwimProgressCharts />

              {cardioPRs.filter(pr => pr.category === 'swim').length === 0 ? (
                <Card className="bg-card/50 border-border/50">
                  <CardContent className="py-12 text-center">
                    <Waves className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-mono">
                      Complete swim sessions to see your PRs
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-3">
                  {cardioPRs.filter(pr => pr.category === 'swim').map((pr, index) => (
                    <Card key={index} className="bg-card/50 border-border/50">
                      <CardContent className="py-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-mono text-xs text-muted-foreground">{pr.label}</p>
                            <p className="font-mono text-2xl font-bold text-cyan-400">{pr.value}</p>
                            {pr.secondaryValue && (
                              <p className="font-mono text-xs text-muted-foreground">{pr.secondaryValue}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-xs text-muted-foreground">
                              {format(new Date(pr.date), 'MMM d, yyyy')}
                            </p>
                            <Waves className="w-5 h-5 text-cyan-400 ml-auto mt-1" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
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
            {/* YTD Trend Chart - always show if we have any data */}
            {exerciseData.ytdData.length >= 1 && (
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
