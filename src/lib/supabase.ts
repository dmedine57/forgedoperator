import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Environment check for dev tools
export const isDevToolsEnabled = 
  import.meta.env.DEV === true || 
  import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true';

// DEV-only localStorage keys
const DEV_SUPABASE_URL_KEY = 'DEV_SUPABASE_URL';
const DEV_SUPABASE_ANON_KEY_KEY = 'DEV_SUPABASE_ANON_KEY';

function getDevConfig() {
  // Only allow localStorage override in dev mode
  if (!isDevToolsEnabled) return { url: '', anonKey: '' };
  if (typeof window === 'undefined') return { url: '', anonKey: '' };
  return {
    url: (localStorage.getItem(DEV_SUPABASE_URL_KEY) || '').trim(),
    anonKey: (localStorage.getItem(DEV_SUPABASE_ANON_KEY_KEY) || '').trim(),
  };
}

// Hardcoded Supabase config (anon key is public/publishable)
const SUPABASE_URL = "https://gagrfdeyvuuhrmxcnoiy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhZ3JmZGV5dnV1aHJteGNub2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5NTM3ODEsImV4cCI6MjA4MjUyOTc4MX0.nq4bgIIUOnBf3FOD3-Rl4i2ZIcjpkzTJIz7Mbuj9VpY";

// Try hardcoded values first, then env vars, then localStorage (DEV only)
const envUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

const devConfig = getDevConfig();
const supabaseUrl = SUPABASE_URL || envUrl || devConfig.url;
const supabaseAnonKey = SUPABASE_ANON_KEY || envAnonKey || devConfig.anonKey;

// Track which source we're using
export const configSource: 'hardcoded' | 'env' | 'localStorage' | 'none' = 
  (SUPABASE_URL && SUPABASE_ANON_KEY) ? 'hardcoded' :
  (envUrl && envAnonKey) ? 'env' : 
  (devConfig.url && devConfig.anonKey) ? 'localStorage' : 
  'none';

// Check if we're in a misconfigured production state
export const isProductionMisconfigured = 
  !isDevToolsEnabled && configSource === 'none';

// Avoid crashing the app if config is missing/malformed
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    (supabaseUrl.startsWith("http://") || supabaseUrl.startsWith("https://")) &&
    supabaseAnonKey
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type AppRole = "admin" | "operator";

export type SubscriptionPlan = "monthly" | "quarterly" | "yearly";
// Updated to match new Stripe webhook status values
export type SubscriptionState = "INACTIVE" | "TRIAL" | "ACTIVE" | "CANCELED" | "trialing" | "active" | "expired";

// Trial duration in days
export const TRIAL_DURATION_DAYS = 10;

export type TrainingFocus = 'strength' | 'hypertrophy' | 'general';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  onboarding_complete: boolean;
  lifting_days_per_week: number | null;
  training_focus: TrainingFocus | null;
  height_in: number | null;
  weight_lb: number | null;
  // Lift plan toggle
  lift_plan_enabled: boolean;
  // CrossFit fields
  crossfit_plan_enabled: boolean;
  crossfit_plan_key: string | null;
  crossfit_days: number[] | null;
  crossfit_explanation_seen: boolean;
  crossfit_start_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface MissionDebrief {
  id: string;
  user_id: string;
  workout_log_id: string;
  workout_title: string | null;
  total_exercises: number;
  total_reps: number;
  total_volume: number;
  avg_rpe: number | null;
  notes: string | null;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export interface SubscriptionRecord {
  user_id: string;
  status: SubscriptionState;
  plan: SubscriptionPlan | null;
  trial_ends_at: string | null;
  // stripe_customer_id and stripe_subscription_id are not exposed to the client;
  // they are only readable by service_role (edge functions). Kept optional for server-side use.
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  current_period_end: string | null;
  updated_at: string;
  // Comp access fields
  comp_access?: boolean;
  comp_granted_at?: string | null;
  comp_granted_by?: string | null;
}

// Helper to compute trial days remaining
export function getTrialDaysRemaining(subscription: SubscriptionRecord | null): number {
  if (!subscription?.trial_ends_at) return 0;
  const endDate = new Date(subscription.trial_ends_at);
  const now = new Date();
  const diffMs = endDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

// Check if user has app access (trialing, active, or comp access)
export function hasAppAccess(subscription: SubscriptionRecord | null): boolean {
  if (!subscription) return false;
  // Check comp access first - bypasses subscription status
  if (subscription.comp_access === true) return true;
  const status = subscription.status;
  // Support both old and new status formats
  return status === 'TRIAL' || status === 'ACTIVE' || status === 'trialing' || status === 'active';
}

export interface OperatorProfile {
  id: string;
  user_id: string;
  callsign: string | null;
  unit: string | null;
  specialty: string | null;
  years_experience: number | null;
  certifications: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assigned_to: string | null;
  created_by: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface WeekSchedule {
  id: string;
  user_id: string;
  week_start: string;
  schedule_data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// Phase 2: Training types
export interface TrainingBlock {
  id: string;
  user_id: string;
  modality: string;
  title: string | null;
  start_date: string | null;
  weeks: number;
  deload_week: number;
  deload_enabled: boolean;
  training_days: number[];
  status: 'active' | 'completed';
  end_date: string | null;
  template_key: string | null;
  variant_cycle: number; // 0=A, 1=B, 2=C, 3=D (Peak)
  block_sequence: number; // Sequential block number for variant rotation tracking
  created_at: string;
}

// Training phases for deload-to-peak sequencing
export type TrainingPhase = 
  | 'base_a'        // Variant A - foundation
  | 'base_b'        // Variant B - building
  | 'base_c'        // Variant C - advanced
  | 'pre_peak_deload' // Transition deload before Peak
  | 'peak'          // Variant D - power/speed focus
  | 'post_peak_deload'; // Recovery deload after Peak

// Calculate training phase from block sequence
// Cycle: A(0-1) → B(2-3) → C(4-5) → PreDeload(6) → D(7-8) → PostDeload(9) → A(10-11)...
export function getTrainingPhase(blockSequence: number, currentWeek: number): TrainingPhase {
  // Full cycle is 10 blocks
  const cyclePosition = blockSequence % 10;
  
  // Blocks 0-1: Variant A
  if (cyclePosition <= 1) return 'base_a';
  
  // Blocks 2-3: Variant B
  if (cyclePosition <= 3) return 'base_b';
  
  // Blocks 4-5: Variant C
  if (cyclePosition <= 5) return 'base_c';
  
  // Block 6: Pre-peak deload (entire block is deload)
  if (cyclePosition === 6) return 'pre_peak_deload';
  
  // Blocks 7-8: Peak (Variant D)
  if (cyclePosition <= 8) return 'peak';
  
  // Block 9: Post-peak deload (entire block is deload)
  return 'post_peak_deload';
}

// Get the effective variant cycle for exercises based on phase
// Pre-peak deload uses C exercises, post-peak uses C as transition
export function getPhaseVariantCycle(phase: TrainingPhase): number {
  switch (phase) {
    case 'base_a': return 0;
    case 'base_b': return 1;
    case 'base_c': return 2;
    case 'pre_peak_deload': return 2; // Use C exercises during pre-peak deload
    case 'peak': return 3;
    case 'post_peak_deload': return 2; // Use C exercises during recovery
  }
}

// Check if current phase is a transition deload
export function isTransitionDeload(phase: TrainingPhase): boolean {
  return phase === 'pre_peak_deload' || phase === 'post_peak_deload';
}

// Get phase display info for banners
export function getPhaseInfo(phase: TrainingPhase): { 
  title: string; 
  message: string; 
  variant: 'info' | 'warning' | 'power' | 'recovery';
} {
  switch (phase) {
    case 'base_a':
    case 'base_b':
      return { 
        title: 'Exercise Variants Updated', 
        message: 'New exercise variations are now active. Your progress carries over.',
        variant: 'info'
      };
    case 'base_c':
      return { 
        title: 'Advanced Training Block', 
        message: 'Higher skill emphasis exercises are now active. Your progress carries over.',
        variant: 'warning'
      };
    case 'pre_peak_deload':
      return { 
        title: 'Deload Week Scheduled', 
        message: 'Preparing you for Peak Phase. Reduce intensity and recover.',
        variant: 'recovery'
      };
    case 'peak':
      return { 
        title: 'Peak Phase Active', 
        message: 'Train fast. Leave reps in reserve. Your progress carries over.',
        variant: 'power'
      };
    case 'post_peak_deload':
      return { 
        title: 'Recovery Week', 
        message: 'Resetting before next cycle. Focus on movement quality.',
        variant: 'recovery'
      };
  }
}

export interface Workout {
  id: string;
  block_id: string;
  user_id: string;
  day_index: number;
  title: string | null;
  created_at: string;
}

export interface WorkoutItem {
  id: string;
  workout_id: string;
  user_id: string;
  order_index: number;
  item_type: string;
  name: string | null;
  sets: number | null;
  reps: string | null;
  intensity: string | null;
  rest_seconds: number | null;
  notes: string | null;
  slot_key: string | null; // Movement slot key for variant rotation
}

export interface WorkoutLog {
  id: string;
  workout_id: string;
  user_id: string;
  completed_at: string;
  rpe: number | null;
  notes: string | null;
}

export interface ExerciseProgress {
  id: string;
  user_id: string;
  exercise_name: string;
  suggested_weight: number;
  last_weight: number | null;
  last_reps: number | null;
  last_rpe: number | null;
  last_completed_at: string | null;
  streak_success: number;
  created_at: string;
  updated_at: string;
}

export interface ExerciseLog {
  id: string;
  workout_log_id: string;
  user_id: string;
  exercise_name: string;
  weight: number | null;
  reps: number | null;
  rpe: number | null;
  created_at: string;
}
