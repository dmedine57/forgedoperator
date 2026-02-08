import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCyclingData } from "@/hooks/useCyclingData";
import { useFatigueWarnings } from "@/hooks/useFatigueWarnings";
import { useSessionCompletions } from "@/hooks/useSessionCompletions";
import { useWorkoutDraft, generateDraftKey, CardioDraftState } from "@/hooks/useWorkoutDraft";
import { useAuth } from "@/hooks/useAuth";
import {
  BIKE_TEMPLATES,
  BikeSessionType,
  WeeklyBikePrescription,
  isTimedEventSession,
  getEventDistanceInfo,
  BikeLog,
} from "@/lib/cyclingTemplates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import FatigueWarningBanner from "@/components/FatigueWarningBanner";
import DraftResumeBanner from "@/components/DraftResumeBanner";
import { startOfWeek, addDays, format } from "date-fns";
import { ArrowLeft, Play, Check, Clock, Target, Bike, TrendingUp, MapPin, Timer, AlertCircle } from "lucide-react";
import KilroyFooter from "@/components/KilroyFooter";
import { WorkoutMuscleMap } from '@/components/WorkoutMuscleMap';

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseTimeToSeconds(timeStr: string, format: "mm:ss" | "h:mm:ss"): number | null {
  const parts = timeStr.split(":").map((p) => parseInt(p.trim()));

  if (format === "h:mm:ss") {
    if (parts.length === 3 && parts.every((p) => !isNaN(p))) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    // Also accept mm:ss for shorter times
    if (parts.length === 2 && parts.every((p) => !isNaN(p))) {
      return parts[0] * 60 + parts[1];
    }
  } else {
    if (parts.length === 2 && parts.every((p) => !isNaN(p))) {
      return parts[0] * 60 + parts[1];
    }
  }
  return null;
}

function formatSecondsToTime(seconds: number, format: "mm:ss" | "h:mm:ss"): string {
  if (format === "h:mm:ss" || seconds >= 3600) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function BikeDay() {
  const navigate = useNavigate();
  const { dayIndex } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const {
    getBikeSessionForDayIndex,
    getBikeProgress,
    getBikeLogForToday,
    logBikeSession,
    isBikeDay,
    bikePlanKey,
    currentWeekNumber,
  } = useCyclingData();
  const { getMostSevereWarning } = useFatigueWarnings();
  const { getCompletionForDate, isLoading: completionsLoading } = useSessionCompletions();

  const dayNum = parseInt(dayIndex || "0");
  const dayName = DAYS[dayNum];
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 }); // Sunday start (matches Week.tsx)
  const targetDate = addDays(weekStart, dayNum);
  const targetDateStr = format(targetDate, "yyyy-MM-dd");
  const fatigueWarning = getMostSevereWarning(dayNum);

  // Get bike session for this day
  const sessionInfo = getBikeSessionForDayIndex(dayNum);
  const sessionType = sessionInfo?.sessionType;
  const prescription = sessionInfo?.prescription;
  const weekNumber = sessionInfo?.weekNumber || 1;

  const template = sessionType ? BIKE_TEMPLATES[sessionType] : null;
  const progress = sessionType ? getBikeProgress(sessionType) : null;

  // Check if already completed via date-based lookup
  const existingCompletion = getCompletionForDate(targetDate, "bike");

  // Fetch existing log asynchronously (backup check)
  const [existingLog, setExistingLog] = useState<BikeLog | null>(null);
  const [logLoading, setLogLoading] = useState(true);

  useEffect(() => {
    if (sessionType) {
      getBikeLogForToday(sessionType).then((log) => {
        setExistingLog(log);
        setLogLoading(false);
      });
    } else {
      setLogLoading(false);
    }
  }, [sessionType, getBikeLogForToday]);

  // Check if this is a TT or Event session
  const isTimedSession = sessionType ? isTimedEventSession(sessionType) : false;
  const eventDistanceInfo = sessionType ? getEventDistanceInfo(sessionType) : null;
  const isLongEvent = sessionType === "bike_century_event" || sessionType === "bike_sportive_50mi";
  const is40kTT = sessionType === "bike_tt_40k";

  // Draft key for persistence
  const draftKey = useMemo(() => 
    generateDraftKey(user?.id, targetDateStr, 'bike', dayNum),
    [user?.id, targetDateStr, dayNum]
  );

  // Initial draft state
  const initialDraftState: CardioDraftState = useMemo(() => ({
    workoutType: 'bike',
    sessionType: sessionType || '',
    dayIndex: dayNum,
    sessionStarted: false,
    durationMin: '',
    distanceMi: eventDistanceInfo?.distance_mi?.toString() || '',
    distanceKm: eventDistanceInfo?.distance_km?.toString() || '',
    timeInput: '',
    rpe: '',
    notes: '',
    lastUpdated: Date.now()
  }), [sessionType, dayNum, eventDistanceInfo]);

  // Use draft hook
  const {
    draftState,
    setDraftState,
    showResumeBanner,
    resumeDraft,
    discardDraft,
    clearDraft,
    saveDraft
  } = useWorkoutDraft<CardioDraftState>({
    draftKey,
    initialState: initialDraftState,
    debounceMs: 300
  });

  const [isLogging, setIsLogging] = useState(false);
  const [timeError, setTimeError] = useState<string>("");

  // Get prescription details for display
  const getPrescriptionDetails = (): { duration: string; structure?: string; rpe: string } | null => {
    if (!prescription || !sessionType) return null;

    if (sessionType === "quality_ride" && prescription.quality) {
      return {
        duration: `${prescription.quality.duration_min} min`,
        structure: prescription.quality.structure,
        rpe: prescription.quality.rpe,
      };
    }
    if (sessionType === "long_ride" && prescription.long) {
      return {
        duration: `${prescription.long.duration_min} min`,
        rpe: prescription.long.rpe,
      };
    }
    if (sessionType === "endurance_ride" && prescription.endurance) {
      return {
        duration: `${prescription.endurance.duration_min} min`,
        rpe: prescription.endurance.rpe,
      };
    }
    return null;
  };

  const prescriptionDetails = getPrescriptionDetails();

  // If not a bike day, redirect
  if (!isBikeDay(dayNum) || !template || !sessionType) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Bike className="w-8 h-8 text-muted-foreground" />
              <div>
                <CardTitle className="font-mono">NO BIKE MISSION</CardTitle>
                <CardDescription>No bike mission scheduled for {dayName}.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/week")} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Week
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (logLoading || completionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground font-mono animate-pulse">Loading...</p>
      </div>
    );
  }

  // No scheduled session ID needed - we track by date now

  const validateTimeInput = (): boolean => {
    if (!isTimedSession) return true;

    const fmt = isLongEvent ? "h:mm:ss" : "mm:ss";
    const seconds = parseTimeToSeconds(draftState.timeInput, fmt);

    if (!seconds) {
      setTimeError(`Enter time as ${fmt === "h:mm:ss" ? "h:mm:ss (e.g., 5:30:00)" : "mm:ss (e.g., 20:00)"}`);
      return false;
    }

    // Validate reasonable ranges
    if (sessionType === "bike_tt_20min") {
      if (seconds < 600 || seconds > 3600) {
        setTimeError("Time should be between 10:00 and 60:00");
        return false;
      }
    } else if (sessionType === "bike_tt_40k") {
      if (seconds < 2400 || seconds > 7200) {
        // 40 min to 2 hours
        setTimeError("Time should be between 40:00 and 2:00:00");
        return false;
      }
    } else if (sessionType === "bike_century_event") {
      if (seconds < 10800 || seconds > 43200) {
        // 3 hours to 12 hours
        setTimeError("Time should be between 3:00:00 and 12:00:00");
        return false;
      }
    } else if (sessionType === "bike_sportive_50mi") {
      if (seconds < 5400 || seconds > 21600) {
        // 1.5 hours to 6 hours
        setTimeError("Time should be between 1:30:00 and 6:00:00");
        return false;
      }
    }

    setTimeError("");
    return true;
  };

  const handleComplete = async () => {
    if (isTimedSession && !validateTimeInput()) {
      return;
    }

    setIsLogging(true);

    let timeSeconds: number | undefined;
    let durationMinValue: number | undefined;

    if (isTimedSession && draftState.timeInput) {
      const fmt = isLongEvent ? "h:mm:ss" : "mm:ss";
      timeSeconds = parseTimeToSeconds(draftState.timeInput, fmt) || undefined;
      durationMinValue = timeSeconds ? Math.round(timeSeconds / 60) : undefined;
    } else if (draftState.durationMin) {
      durationMinValue = parseInt(draftState.durationMin);
    }

    const result = await logBikeSession(
      sessionType,
      durationMinValue,
      draftState.distanceMi ? parseFloat(draftState.distanceMi) : undefined,
      draftState.rpe ? parseInt(draftState.rpe) : undefined,
      draftState.notes || undefined,
      timeSeconds,
      undefined, // scheduledSessionId - not needed, we track by date
      undefined, // programInstanceId
      targetDateStr,
    );

    setIsLogging(false);

    if (result.success) {
      clearDraft(); // Clear draft on success
      toast({
        title: "Ride Mission Complete",
        description: `${template.title} logged successfully.`,
      });
      navigate("/week");
    } else {
      saveDraft(); // Save draft on failure
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: "Your progress is safe. " + (result.error || "Failed to log ride."),
      });
      toast({
        variant: "destructive",
        title: "Error",
        description: result.error || "Failed to log ride.",
      });
    }
  };

  // Already completed (check completion first, then log as fallback)
  const completionData = existingCompletion?.summary;
  if (existingCompletion) {
    const displayData = existingCompletion.summary;
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/week")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
              <p className="text-xs font-mono text-muted-foreground">RIDE MISSION</p>
            </div>
          </div>
        </header>

        <main className="flex-1 container mx-auto px-4 py-6">
          <Card className="bg-green-950/40 border-green-600/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-600/20 flex items-center justify-center">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="font-mono text-green-500">MISSION COMPLETE</CardTitle>
                  <CardDescription className="font-mono text-green-400/80">
                    {template.title} logged today
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {(displayData?.time_seconds || existingLog?.time_seconds) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Timer className="w-4 h-4 text-muted-foreground" />
                  <span>
                    {formatSecondsToTime(
                      displayData?.time_seconds || existingLog?.time_seconds!,
                      (displayData?.time_seconds || existingLog?.time_seconds!) >= 3600 ? "h:mm:ss" : "mm:ss",
                    )}
                  </span>
                </div>
              )}
              {(displayData?.duration_min ||
                (existingLog?.duration_min && !displayData?.time_seconds && !existingLog?.time_seconds)) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData?.duration_min || existingLog?.duration_min} min</span>
                </div>
              )}
              {(displayData?.distance_mi || existingLog?.distance_mi) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{displayData?.distance_mi || existingLog?.distance_mi} miles</span>
                </div>
              )}
              {(displayData?.rpe || existingLog?.rpe) && (
                <div className="flex items-center gap-2 text-sm font-mono">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span>RPE {displayData?.rpe || existingLog?.rpe}</span>
                </div>
              )}
              {(displayData?.notes || existingLog?.notes) && (
                <p className="text-sm text-muted-foreground italic">{displayData?.notes || existingLog?.notes}</p>
              )}
            </CardContent>
          </Card>

          {/* Muscle Map */}
          <div className="mt-4">
            <WorkoutMuscleMap modality="bike" />
          </div>

          <Button variant="outline" className="w-full mt-6 font-mono" onClick={() => navigate("/week")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            BACK TO WEEK
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/week")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-mono font-bold">{dayName.toUpperCase()}</h1>
            <p className="text-xs font-mono text-muted-foreground">
              RIDE MISSION {bikePlanKey === "bike_century_12w_v1" && `• WEEK ${weekNumber}`}
            </p>
          </div>
          <Bike className="w-6 h-6 text-primary" />
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* Resume Banner */}
        {showResumeBanner && (
          <DraftResumeBanner
            onResume={resumeDraft}
            onDiscard={discardDraft}
            workoutType="bike session"
          />
        )}

        {/* Fatigue Warning */}
        {fatigueWarning && !draftState.sessionStarted && <FatigueWarningBanner warning={fatigueWarning} />}

        {/* Mission Briefing */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center">
                <Bike className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="font-mono">{template.title.toUpperCase()}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {prescriptionDetails
                    ? `${prescriptionDetails.duration} • ${prescriptionDetails.rpe}`
                    : `${template.duration} • ${template.rpe}`}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{template.instruction}</p>

            {/* Structure from prescription or template */}
            {(prescriptionDetails?.structure || template.structure) && (
              <div className="bg-muted/30 rounded p-3">
                <p className="text-xs font-mono text-muted-foreground mb-1">STRUCTURE</p>
                <p className="text-sm font-mono">{prescriptionDetails?.structure || template.structure}</p>
              </div>
            )}

            {/* Pausing notice for timed sessions */}
            {isTimedSession && (
              <div className="bg-yellow-950/30 border border-yellow-600/30 rounded p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                  <div className="text-sm">
                    <p className="font-mono text-yellow-500">Pausing is allowed</p>
                    <p className="text-muted-foreground text-xs mt-1">
                      Log your total elapsed time including any breaks.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Suggested Target (for regular rides) */}
            {!isTimedSession && prescriptionDetails && (
              <div className="bg-primary/5 rounded p-3 border border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <p className="text-xs font-mono text-primary">TODAY'S TARGET</p>
                </div>
                <p className="font-mono text-lg">{prescriptionDetails.duration}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mission Controls */}
        {!draftState.sessionStarted ? (
          <Button className="w-full font-mono py-6 text-lg" onClick={() => setDraftState(prev => ({ ...prev, sessionStarted: true }))}>
            <Play className="w-5 h-5 mr-2" />
            START MISSION
          </Button>
        ) : (
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="font-mono text-sm">MISSION DEBRIEF</CardTitle>
              <CardDescription className="font-mono text-xs">
                Record your {template.title.toLowerCase()} details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Time Entry for TT/Events */}
              {isTimedSession ? (
                <div className="space-y-2">
                  <Label className="font-mono text-xs flex items-center gap-2">
                    <Timer className="w-4 h-4" />
                    TOTAL ELAPSED TIME ({isLongEvent ? "h:mm:ss" : "mm:ss"})
                  </Label>
                  <Input
                    type="text"
                    placeholder={isLongEvent ? "e.g., 5:30:00" : "e.g., 20:00"}
                    value={draftState.timeInput}
                    onChange={(e) => {
                      setDraftState(prev => ({ ...prev, timeInput: e.target.value }));
                      setTimeError("");
                    }}
                    className={`font-mono ${timeError ? "border-destructive" : ""}`}
                  />
                  {timeError && <p className="text-xs text-destructive">{timeError}</p>}
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="font-mono text-xs flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    DURATION (minutes)
                  </Label>
                  <Input
                    type="number"
                    placeholder={
                      prescriptionDetails
                        ? prescriptionDetails.duration.replace(" min", "")
                        : progress?.suggested_duration_min?.toString() || "45"
                    }
                    value={draftState.durationMin}
                    onChange={(e) => setDraftState(prev => ({ ...prev, durationMin: e.target.value }))}
                    className="font-mono"
                  />
                </div>
              )}

              {/* Distance */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  DISTANCE ({eventDistanceInfo?.unit === "km" ? "km" : "miles"}
                  {!eventDistanceInfo && ", optional"})
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder={
                    eventDistanceInfo
                      ? eventDistanceInfo.distance_mi?.toString() || eventDistanceInfo.distance_km?.toString() || ""
                      : "e.g., 12.5"
                  }
                  value={eventDistanceInfo?.unit === "km" ? (draftState.distanceKm || '') : draftState.distanceMi}
                  onChange={(e) =>
                    eventDistanceInfo?.unit === "km" 
                      ? setDraftState(prev => ({ ...prev, distanceKm: e.target.value }))
                      : setDraftState(prev => ({ ...prev, distanceMi: e.target.value }))
                  }
                  className="font-mono"
                  disabled={!!eventDistanceInfo}
                />
              </div>

              {/* RPE */}
              <div className="space-y-2">
                <Label className="font-mono text-xs flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  RPE (1–10, optional)
                </Label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Rate of Perceived Exertion"
                  value={draftState.rpe}
                  onChange={(e) => setDraftState(prev => ({ ...prev, rpe: e.target.value }))}
                  className="font-mono"
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="font-mono text-xs">AFTER ACTION NOTES</Label>
                <Textarea
                  placeholder="How did it feel? Any observations..."
                  value={draftState.notes}
                  onChange={(e) => setDraftState(prev => ({ ...prev, notes: e.target.value }))}
                  className="font-mono min-h-[80px]"
                />
              </div>

              <Button
                className="w-full font-mono py-6"
                onClick={handleComplete}
                disabled={isLogging || (isTimedSession && !draftState.timeInput)}
              >
                <Check className="w-5 h-5 mr-2" />
                {isLogging ? "LOGGING..." : "MISSION COMPLETE"}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Kilroy Footer */}
      <KilroyFooter />
    </div>
  );
}
