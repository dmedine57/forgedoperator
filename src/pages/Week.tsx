import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useTrainingData } from '@/hooks/useTrainingData';
import { useConditioningData } from '@/hooks/useConditioningData';
import { CONDITIONING_TEMPLATES } from '@/lib/conditioningTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, User, Calendar, Dumbbell, Clock, ChevronRight, AlertTriangle, Sparkles, X, Zap } from 'lucide-react';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import TrendsCard from '@/components/TrendsCard';
import TrainingDayPicker from '@/components/TrainingDayPicker';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Week() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { workouts, trainingBlock, loading, getDeloadInfo, updateTrainingDays, newBlockBanner, dismissNewBlockBanner } = useTrainingData();
  const trainingDays = trainingBlock?.training_days || [];
  const { getConditioningForDay, isConditioningDay } = useConditioningData(trainingDays);
  const today = new Date().getDay();
  const [debugOpen, setDebugOpen] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  
  const deloadInfo = getDeloadInfo();

  const handleDaysChange = async (newDays: number[]) => {
    await updateTrainingDays(newDays);
    setShowDayPicker(false);
  };

  const getWorkoutForDay = (dayIndex: number) => {
    return workouts.find(w => w.day_index === dayIndex);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Debug Panel */}
      <OperatorDebugPanel isOpen={debugOpen} onClose={() => setDebugOpen(false)} />

      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <DebugLogoTrigger onTrigger={() => setDebugOpen(true)}>
            <div className="relative">
              <Shield className="w-8 h-8 text-primary" />
              <Crosshair className="w-4 h-4 text-accent absolute -bottom-0.5 -right-0.5" />
            </div>
            <div className="text-left">
              <h1 className="text-lg font-mono font-bold tracking-wider text-foreground">
                FORGED OPERATOR
              </h1>
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                {trainingBlock?.title?.toUpperCase() || 'WEEKLY OPERATIONS'}
              </p>
            </div>
          </DebugLogoTrigger>
          
          <Button
            variant="ghost" 
            size="icon"
            className="text-muted-foreground"
          >
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Week Header */}
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-mono font-bold">THIS WEEK</h2>
          {loading && (
            <span className="text-xs text-muted-foreground animate-pulse ml-2">Loading...</span>
          )}
        </div>

        {/* New Block Banner */}
        {newBlockBanner && (
          <Card className="bg-green-950/40 border-green-600/50 mb-4">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-green-500" />
                  <div>
                    <CardTitle className="font-mono text-sm text-green-500">
                      NEW BLOCK INITIALIZED
                    </CardTitle>
                    <CardDescription className="text-xs text-green-400/80 font-mono">
                      Fresh 4-week training cycle ready. Execute with precision.
                    </CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={dismissNewBlockBanner} className="text-green-500 h-6 w-6">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Deload Banner */}
        {deloadInfo.isDeloadWeek && (
          <Card className="bg-amber-950/40 border-amber-600/50 mb-4">
            <CardHeader className="py-3 px-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <div>
                  <CardTitle className="font-mono text-sm text-amber-500">
                    DELOAD WEEK (WEEK {deloadInfo.currentWeek})
                  </CardTitle>
                  <CardDescription className="text-xs text-amber-400/80 font-mono">
                    Reduce load and volume. Focus on crisp reps. Recover capacity.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Trends Card */}
        <TrendsCard />

        {/* Day Picker Toggle */}
        <div className="mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDayPicker(!showDayPicker)}
            className="font-mono text-xs"
          >
            <Calendar className="w-4 h-4 mr-2" />
            {showDayPicker ? 'HIDE DAY PICKER' : 'CHANGE TRAINING DAYS'}
          </Button>
        </div>

        {/* Training Day Picker */}
        {showDayPicker && trainingBlock && (
          <div className="mb-4">
            <TrainingDayPicker
              selectedDays={trainingBlock.training_days || [1, 2, 4, 5]}
              onDaysChange={handleDaysChange}
              templateKey={(trainingBlock.template_key || 'ul_4') as 'ul_4' | 'fb_3'}
            />
          </div>
        )}

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-2 mb-8">
          {DAYS.map((day, index) => (
            <div
              key={day}
              className={`text-center py-2 rounded font-mono text-xs ${
                index === today
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card/50 text-muted-foreground'
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Workout Cards */}
        <div className="space-y-3">
          {DAYS.map((day, index) => {
            const workout = getWorkoutForDay(index);
            const isToday = index === today;
            const conditioningType = isConditioningDay(index) ? getConditioningForDay(index) : null;
            const conditioning = conditioningType ? CONDITIONING_TEMPLATES[conditioningType] : null;
            
            // Determine card type: workout, conditioning, or neither (shouldn't happen with hybrid)
            const hasContent = workout || conditioning;
            
            return (
              <Card
                key={day}
                className={`bg-card/50 border-border/50 transition-all cursor-pointer hover:bg-card/70 ${
                  isToday ? 'ring-1 ring-primary/50' : ''
                }`}
                onClick={() => {
                  if (workout) {
                    navigate(`/workout/${index}`);
                  } else if (conditioning) {
                    navigate(`/conditioning/${index}`);
                  }
                }}
              >
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-10 h-10 rounded flex items-center justify-center font-mono text-sm ${
                          isToday
                            ? 'bg-primary text-primary-foreground'
                            : conditioning
                            ? 'bg-accent/20 text-accent-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {day}
                      </span>
                      <div>
                        <CardTitle className="font-mono text-sm">
                          {workout 
                            ? workout.title?.toUpperCase() 
                            : conditioning 
                            ? conditioning.title 
                            : 'REST DAY'}
                        </CardTitle>
                        <CardDescription className="font-mono text-xs">
                          {workout
                            ? `${workout.items?.length || 0} tasks`
                            : conditioning
                            ? `Conditioning • ${conditioning.duration}`
                            : 'Recovery / Optional'}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {workout ? (
                        <Dumbbell className="w-5 h-5 text-primary" />
                      ) : conditioning ? (
                        <Zap className="w-5 h-5 text-accent" />
                      ) : (
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </main>

      {/* Bottom Nav */}
      <nav className="border-t border-border/50 bg-card/50 backdrop-blur-sm sticky bottom-0">
        <div className="container mx-auto px-4 py-3 flex items-center justify-around">
          <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-[10px] font-mono text-primary">WEEK</span>
          </Button>
          <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2" onClick={() => navigate('/profile')}>
            <User className="w-5 h-5 text-muted-foreground" />
            <span className="text-[10px] font-mono text-muted-foreground">PROFILE</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
