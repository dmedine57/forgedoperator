import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { hasAppAccess } from "@/lib/supabase";
import LandingPage from "./pages/LandingPage";
import TrackDetail from "./pages/TrackDetail";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Paywall from "./pages/Paywall";
import BillingSuccess from "./pages/BillingSuccess";
import Week from "./pages/Week";
import WorkoutDay from "./pages/WorkoutDay";
import ConditioningDay from "./pages/ConditioningDay";
import RunDay from "./pages/RunDay";
import BikeDay from "./pages/BikeDay";
import SwimDay from "./pages/SwimDay";
import CrossFitDay from "./pages/CrossFitDay";
import RebuildDay from "./pages/RebuildDay";
import HyroxDay from "./pages/HyroxDay";
import HyroxRaceSimulation from "./pages/HyroxRaceSimulation";
import AssessmentDay from "./pages/AssessmentDay";
import Profile from "./pages/Profile";
import PersonalRecords from "./pages/PersonalRecords";
import ExerciseLibrary from "./pages/ExerciseLibrary";
import HeroWods from "./pages/HeroWods";
import MacroTracker from "./pages/MacroTracker";
import MacroTrackerLanding from "./pages/MacroTrackerLanding";
import AdminFeedback from "./pages/AdminFeedback";
import AuthConfirm from "./pages/AuthConfirm";
import AdminCompAccess from "./pages/AdminCompAccess";
import Install from "./pages/Install";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Pricing from "./pages/Pricing";
import Compare from "./pages/Compare";
import CompareDetail from "./pages/CompareDetail";
import Glossary from "./pages/Glossary";
import GlossaryTerm from "./pages/GlossaryTerm";
import HeroWodsPublic from "./pages/HeroWodsPublic";
import HeroWodPublic from "./pages/HeroWodPublic";
import { Forged5Overview, Forged5DayPublic } from "./pages/Forged5Public";
import { TacticalAthleteTraining, RangerSchoolPrep } from "./pages/TacticalTrainingPublic";
import NotFound from "./pages/NotFound";
import Review from "./pages/Review";
import CloudAdmin from "./pages/CloudAdmin";
import PasswordReset from "./pages/PasswordReset";



const queryClient = new QueryClient();

function AppRouter() {
  const { user, profile, subscription, loading } = useAuth();

  // If we're handling a password recovery link, keep the user on /login
  // even if Supabase has already established a session.
  const isRecoveryFlow = typeof window !== "undefined" && window.location.href.includes("type=recovery");

  // Email confirmation handler must run regardless of auth/session state.
  const isConfirmFlow = typeof window !== "undefined" && window.location.pathname === "/auth/confirm";
  if (isConfirmFlow) {
    return (
      <Routes>
        <Route path="/auth/confirm" element={<AuthConfirm />} />
      </Routes>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary font-mono">
          LOADING...
        </div>
      </div>
    );
  }

  if (isRecoveryFlow) {
    return (
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="/auth" element={<Navigate to="/login" replace />} />
        <Route path="/install" element={<Install />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Not logged in → public routes + auth
  if (!user) {
    return (
      <>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/tracks/:trackId" element={<TrackDetail />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/compare/:slug" element={<CompareDetail />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/glossary/:slug" element={<GlossaryTerm />} />
          <Route path="/wods" element={<HeroWodsPublic />} />
          <Route path="/wods/:slug" element={<HeroWodPublic />} />
          <Route path="/forged-5" element={<Forged5Overview />} />
          <Route path="/forged-5/:slug" element={<Forged5DayPublic />} />
          <Route path="/tactical-athlete-training" element={<TacticalAthleteTraining />} />
          <Route path="/ranger-school-prep" element={<RangerSchoolPrep />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />
          <Route path="/install" element={<Install />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/review" element={<Review />} />
          <Route path="/macro-tracker" element={<MacroTrackerLanding />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </>
    );

  }

  // Logged in + onboarding false → onboarding
  if (!profile?.onboarding_complete) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  // Onboarding true + subscription not active/trialing → paywall
  if (!hasAppAccess(subscription)) {
    return (
      <Routes>
        <Route path="/paywall" element={<Paywall />} />
        <Route path="/billing/success" element={<BillingSuccess />} />
        <Route path="*" element={<Navigate to="/paywall" replace />} />
      </Routes>
    );
  }

  // Subscription active or trialing → week view (authenticated users go straight to app)
  return (
    <Routes>
      <Route path="/" element={<Week />} />
      <Route path="/week" element={<Week />} />
      <Route path="/workout/:dayIndex" element={<WorkoutDay />} />
      <Route path="/conditioning/:dayIndex" element={<ConditioningDay />} />
      <Route path="/run/:dayIndex" element={<RunDay />} />
      <Route path="/bike/:dayIndex" element={<BikeDay />} />
      <Route path="/swim/:dayIndex" element={<SwimDay />} />
      <Route path="/crossfit/:dayIndex" element={<CrossFitDay />} />
      <Route path="/rebuild/:dayIndex" element={<RebuildDay />} />
      <Route path="/hyrox/:dayIndex" element={<HyroxDay />} />
      <Route path="/hyrox-race" element={<HyroxRaceSimulation />} />
      <Route path="/assessment/:assessmentType" element={<AssessmentDay />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/personal-records" element={<PersonalRecords />} />
      <Route path="/exercise-library" element={<ExerciseLibrary />} />
      <Route path="/hero-wods" element={<HeroWods />} />
      <Route path="/wods" element={<HeroWodsPublic />} />
      <Route path="/wods/:slug" element={<HeroWodPublic />} />
          <Route path="/forged-5" element={<Forged5Overview />} />
          <Route path="/forged-5/:slug" element={<Forged5DayPublic />} />
          <Route path="/tactical-athlete-training" element={<TacticalAthleteTraining />} />
          <Route path="/ranger-school-prep" element={<RangerSchoolPrep />} />
      <Route path="/macro-tracker" element={<MacroTracker />} />
      <Route path="/admin/feedback" element={<AdminFeedback />} />
      <Route path="/admin/comp-access" element={<AdminCompAccess />} />
      <Route path="/billing/success" element={<BillingSuccess />} />
      <Route path="/install" element={<Install />} />
      <Route path="/paywall" element={<Navigate to="/" replace />} />
      <Route path="/onboarding" element={<Navigate to="/" replace />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/auth" element={<Navigate to="/" replace />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/review" element={<Review />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function AccountRoutes() {
  const { pathname } = useLocation();
  if (pathname === '/reset-password') return <PasswordReset />;
  if (pathname === '/admin' || pathname === '/admin/login') {
    return <CloudAdmin />;
  }
  return <AuthProvider><AppRouter /></AuthProvider>;
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AnalyticsProvider />
          <AccountRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
