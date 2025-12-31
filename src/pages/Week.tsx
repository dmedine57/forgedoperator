import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useTrainingData } from '@/hooks/useTrainingData';
import { useConditioningData } from '@/hooks/useConditioningData';
import { useRunningData } from '@/hooks/useRunningData';
import { useCyclingData } from '@/hooks/useCyclingData';
import { useCrossFitData } from '@/hooks/useCrossFitData';
import { useFatigueWarnings } from '@/hooks/useFatigueWarnings';
import { useScheduledSessions } from '@/hooks/useScheduledSessions';
import { toast } from 'sonner';
import { CONDITIONING_TEMPLATES } from '@/lib/conditioningTemplates';
import { RUN_TEMPLATES } from '@/lib/runTemplates';
import { BIKE_TEMPLATES } from '@/lib/cyclingTemplates';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Crosshair, User, Calendar, Dumbbell, Clock, ChevronRight, AlertTriangle, Sparkles, X, Zap, Footprints, Trophy, Bike, Flame, CheckCircle2 } from 'lucide-react';
import DebugLogoTrigger from '@/components/DebugLogoTrigger';
import OperatorDebugPanel from '@/components/OperatorDebugPanel';
import TrendsCard from '@/components/TrendsCard';
import TrainingDayPicker from '@/components/TrainingDayPicker';
import FatigueWarningBanner from '@/components/FatigueWarningBanner';
import TrialReminderBanner from '@/components/TrialReminderBanner';
import PhaseIndicator from '@/components/PhaseIndicator';
import CrossFitPhaseIndicator from '@/components/CrossFitPhaseIndicator';
import VariantUpdateBanner from '@/components/VariantUpdateBanner';
import KilroyFooter from '@/components/KilroyFooter';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Week() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signOut, checkStripeSubscription } = useAuth();
  const { workouts, trainingBlock, loading, getDeloadInfo, updateTrainingDays, newBlockBanner, dismissNewBlockBanner, variantUpdateBanner, dismissVariantUpdateBanner, getTrainingPhaseInfo, isWorkoutCompleted } = useTrainingData();
  const trainingDays = trainingBlock?.training_days || [];
  const { runPlanEnabled, isRunDay, getRunSessionForDayIndex, liftPlanEnabled, planKey, getAssessmentInfoForWeek } = useRunningData();
  const { bikePlanEnabled, isBikeDay, getBikeSessionForDayIndex } = useCyclingData();
  const { crossfitPlanEnabled, isCrossFitDay, getCrossFitSessionForDay, crossfitDays, planKey: crossfitPlanKey, currentWeekNumber: crossfitWeekNumber } = useCrossFitData();
  // Pass both lifting and crossfit days as "occupied" days for conditioning
  const effectiveTrainingDays = crossfitPlanEnabled ? crossfitDays : trainingDays;
  const { getConditioningForDay, isConditioningDay } = useConditioningData(
    liftPlanEnabled ? trainingDays : [],
    crossfitPlanEnabled ? crossfitDays : []
  );
  const { getMostSevereWarning } = useFatigueWarnings();
  const { sessions, getCompletedSessionIds, getSessionForDate } = useScheduledSessions();
  const [completedSessionIds, setCompletedSessionIds] = useState<Set<string>>(new Set());
  const today = new Date().getDay();
  const [debugOpen, setDebugOpen] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  
  const deloadInfo = getDeloadInfo();
  const todayWarning = getMostSevereWarning(today);

  // Load completed session IDs for Run/Bike/CrossFit
  useEffect(() => {
    if (sessions.length > 0) {
      getCompletedSessionIds().then(setCompletedSessionIds);
    }
  }, [sessions, getCompletedSessionIds]);

  // Check subscription after successful checkout
  useEffect(() => {
    if (searchParams.get('checkout') === 'success') {
      toast.success('Payment successful! Your subscription is now active.');
      checkStripeSubscription();
    }
  }, [searchParams, checkStripeSubscription]);

  const handleDaysChange = async (newDays: number[]) => {
    await updateTrainingDays(newDays);
    setShowDayPicker(false);
  };

  const getWorkoutForDay = (dayIndex: number) => {
    if (!liftPlanEnabled) return null; // Don't show lifting if disabled
    return workouts.find(w => w.day_index === dayIndex);
  };

  // Calculate current week for assessment check
  const getCurrentWeekNumber = () => {
    if (!trainingBlock?.start_date) return 1;
    const start = new Date(trainingBlock.start_date);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7) + 1;
  };

  const currentWeek = getCurrentWeekNumber();
  const assessmentInfo = getAssessmentInfoForWeek(currentWeek);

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
            onClick={() => navigate('/profile')}
          >
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 space-y-4">
        {/* Trial Reminder */}
        <TrialReminderBanner />

        {/* Week Header with Phase Indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-mono font-bold">THIS WEEK</h2>
            {loading && (
              <span className="text-xs text-muted-foreground animate-pulse ml-2">Loading...</span>
            )}
          </div>
          {trainingBlock && liftPlanEnabled && !crossfitPlanEnabled && (
            <PhaseIndicator 
              blockSequence={trainingBlock.block_sequence || 0} 
              currentWeek={currentWeek} 
            />
          )}
          {crossfitPlanEnabled && (
            <CrossFitPhaseIndicator 
              planKey={crossfitPlanKey} 
              currentWeek={crossfitWeekNumber} 
            />
          )}
        </div>

        {/* Variant/Phase Update Banner */}
        {variantUpdateBanner && (() => {
          const phaseInfo = getTrainingPhaseInfo();
          return (
            <VariantUpdateBanner 
              title={phaseInfo.title}
              message={phaseInfo.message}
              variant={phaseInfo.variant}
              onDismiss={dismissVariantUpdateBanner} 
            />
          );
        })()}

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

        {/* Today's Fatigue Warning */}
        {todayWarning && (
          <div className="mb-4">
            <FatigueWarningBanner warning={todayWarning} />
          </div>
        )}

        {/* Assessment Week Banner */}
        {assessmentInfo.hasAssessment && runPlanEnabled && (
          <Card 
            className={`mb-4 cursor-pointer transition-colors ${
              assessmentInfo.isRequired 
                ? 'bg-amber-950/40 border-amber-600/50 hover:bg-amber-950/60' 
                : 'bg-blue-950/40 border-blue-600/50 hover:bg-blue-950/60'
            }`}
            onClick={() => navigate(`/assessment/${assessmentInfo.assessmentType}`)}
          >
            <CardHeader className="py-3 px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className={`w-5 h-5 ${assessmentInfo.isRequired ? 'text-amber-500' : 'text-blue-400'}`} />
                  <div>
                    <CardTitle className={`font-mono text-sm ${assessmentInfo.isRequired ? 'text-amber-500' : 'text-blue-400'}`}>
                      {assessmentInfo.assessmentType === 'assessment_3mi' && '3-MILE ASSESSMENT'}
                      {assessmentInfo.assessmentType === 'assessment_1mi' && '1-MILE ASSESSMENT'}
                      {assessmentInfo.assessmentType === 'tt_5k' && '5K TIME TRIAL'}
                      {assessmentInfo.assessmentType === 'tt_10k' && '10K TIME TRIAL'}
                      {assessmentInfo.assessmentType === 'tt_half' && 'HALF MARATHON TIME TRIAL'}
                      {assessmentInfo.isRequired ? ' (REQUIRED)' : ' (OPTIONAL)'}
                    </CardTitle>
                    <CardDescription className={`text-xs font-mono ${assessmentInfo.isRequired ? 'text-amber-400/80' : 'text-blue-300/80'}`}>
                      Week {currentWeek} — Tap to log your timed run
                    </CardDescription>
                  </div>
                </div>
                <ChevronRight className={`w-5 h-5 ${assessmentInfo.isRequired ? 'text-amber-500' : 'text-blue-400'}`} />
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
            const runSession = isRunDay(index) ? getRunSessionForDayIndex(index) : null;
            const runTemplate = runSession ? RUN_TEMPLATES[runSession] : null;
            const bikeInfo = isBikeDay(index) ? getBikeSessionForDayIndex(index) : null;
            const bikeTemplate = bikeInfo?.sessionType ? BIKE_TEMPLATES[bikeInfo.sessionType] : null;
            const crossfitSession = isCrossFitDay(index) ? getCrossFitSessionForDay(index) : null;
            // Only show conditioning if it's a conditioning day AND not a run/bike/crossfit day
            const conditioningType = isConditioningDay(index) && !runSession && !bikeInfo && !crossfitSession ? getConditioningForDay(index) : null;
            const conditioning = conditioningType ? CONDITIONING_TEMPLATES[conditioningType] : null;
            
            // Get fatigue warning for this day (but not today, that's shown above)
            const dayWarning = index !== today ? getMostSevereWarning(index) : null;
            
            // Cards to show for this day
            const cards: Array<{ type: 'lift' | 'run' | 'bike' | 'conditioning' | 'crossfit'; data: any }> = [];
            if (workout) cards.push({ type: 'lift', data: workout });
            if (crossfitSession) cards.push({ type: 'crossfit', data: crossfitSession });
            if (runTemplate) cards.push({ type: 'run', data: runTemplate });
            if (bikeTemplate) cards.push({ type: 'bike', data: bikeTemplate });
            if (conditioning) cards.push({ type: 'conditioning', data: conditioning });
            
            // No content = rest day
            if (cards.length === 0) {
              return (
                <Card key={day} className="bg-card/50 border-border/50">
                  <CardHeader className="py-3 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-10 h-10 rounded flex items-center justify-center font-mono text-sm ${
                          isToday ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        }`}>{day}</span>
                        <div>
                          <CardTitle className="font-mono text-sm">REST DAY</CardTitle>
                          <CardDescription className="font-mono text-xs">Recovery / Optional</CardDescription>
                        </div>
                      </div>
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                </Card>
              );
            }

                  return (
              <div key={day} className="space-y-2">
                {/* Compact fatigue warning for future days */}
                {dayWarning && (
                  <div className="flex items-center gap-2 px-3">
                    <FatigueWarningBanner warning={dayWarning} compact />
                  </div>
                )}
                {cards.map((card, cardIdx) => {
                  // Check if this workout is completed (lift uses workout_log, others use scheduled_session_id)
                  const isLiftCompleted = card.type === 'lift' && card.data.id ? isWorkoutCompleted(card.data.id) : false;
                  
                  // For run/bike/crossfit/conditioning, check scheduled_session_id completion
                  let isSessionCompleted = false;
                  if (card.type === 'run' || card.type === 'bike' || card.type === 'crossfit' || card.type === 'conditioning') {
                    // Get the scheduled session for this day and modality
                    const dayDate = new Date();
                    const currentDayIndex = dayDate.getDay();
                    // Calculate the date for this day of the week
                    const dayDiff = index - currentDayIndex;
                    const targetDate = new Date(dayDate);
                    targetDate.setDate(targetDate.getDate() + dayDiff);
                    
                    const scheduledSession = getSessionForDate(targetDate, card.type);
                    if (scheduledSession && completedSessionIds.has(scheduledSession.id)) {
                      isSessionCompleted = true;
                    }
                  }
                  
                  const isCompleted = isLiftCompleted || isSessionCompleted;
                  
                  return (
                  <Card
                    key={`${day}-${card.type}`}
                    className={`bg-card/50 border-border/50 transition-all cursor-pointer hover:bg-card/70 ${
                      isToday ? 'ring-1 ring-primary/50' : ''
                    } ${isCompleted ? 'border-green-500/50 bg-green-950/20' : ''}`}
                    onClick={() => {
                      if (card.type === 'lift') navigate(`/workout/${index}`);
                      else if (card.type === 'run') navigate(`/run/${index}`);
                      else if (card.type === 'bike') navigate(`/bike/${index}`);
                      else if (card.type === 'crossfit') navigate(`/crossfit/${index}`);
                      else navigate(`/conditioning/${index}`);
                    }}
                  >
                    <CardHeader className="py-3 px-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-10 h-10 rounded flex items-center justify-center font-mono text-sm ${
                            isCompleted
                              ? 'bg-green-500/20 text-green-400'
                              : isToday
                              ? 'bg-primary text-primary-foreground'
                              : card.type === 'run'
                              ? 'bg-green-600/20 text-green-400'
                              : card.type === 'bike'
                              ? 'bg-blue-600/20 text-blue-400'
                              : card.type === 'crossfit'
                              ? 'bg-orange-600/20 text-orange-400'
                              : card.type === 'conditioning'
                              ? 'bg-accent/20 text-accent-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : (cardIdx === 0 ? day : '')}
                          </span>
                          <div>
                            <CardTitle className={`font-mono text-sm ${isCompleted ? 'text-green-400' : ''}`}>
                              {card.type === 'lift' 
                                ? card.data.title?.toUpperCase() 
                                : card.data.title.toUpperCase()}
                              {isCompleted && <span className="ml-2 text-xs text-green-500">COMPLETE</span>}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs">
                              {card.type === 'lift'
                                ? `${card.data.items?.length || 0} tasks`
                                : card.type === 'run'
                                ? `Run Mission • ${card.data.duration}`
                                : card.type === 'bike'
                                ? `Bike Mission • ${card.data.duration}`
                                : card.type === 'crossfit'
                                ? `CrossFit • ${card.data.duration}`
                                : `Conditioning • ${card.data.duration}`}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : card.type === 'lift' ? (
                            <Dumbbell className="w-5 h-5 text-primary" />
                          ) : card.type === 'run' ? (
                            <Footprints className="w-5 h-5 text-green-500" />
                          ) : card.type === 'bike' ? (
                            <Bike className="w-5 h-5 text-blue-500" />
                          ) : card.type === 'crossfit' ? (
                            <Flame className="w-5 h-5 text-orange-500" />
                          ) : (
                            <Zap className="w-5 h-5 text-accent" />
                          )}
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                  );
                })}
              </div>
            );
          })}
        </div>
      </main>

      {/* Kilroy Footer */}
      <KilroyFooter />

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
