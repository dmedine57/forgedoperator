import { createClient, SupabaseClient } from "@supabase/supabase-js";

// DEV-only localStorage keys
const DEV_SUPABASE_URL_KEY = 'DEV_SUPABASE_URL';
const DEV_SUPABASE_ANON_KEY_KEY = 'DEV_SUPABASE_ANON_KEY';

function getDevConfig() {
  if (typeof window === 'undefined') return { url: '', anonKey: '' };
  return {
    url: (localStorage.getItem(DEV_SUPABASE_URL_KEY) || '').trim(),
    anonKey: (localStorage.getItem(DEV_SUPABASE_ANON_KEY_KEY) || '').trim(),
  };
}

// Try env vars first, then fall back to localStorage (DEV only)
const envUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

const devConfig = getDevConfig();
const supabaseUrl = envUrl || devConfig.url;
const supabaseAnonKey = envAnonKey || devConfig.anonKey;

// Track which source we're using
export const configSource: 'env' | 'localStorage' | 'none' = 
  (envUrl && envAnonKey) ? 'env' : 
  (devConfig.url && devConfig.anonKey) ? 'localStorage' : 
  'none';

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
export type SubscriptionState = "trialing" | "active" | "expired";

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
  id: string;
  user_id: string;
  status: SubscriptionState;
  plan: SubscriptionPlan | null;
  trial_start_at: string | null;
  trial_end_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

// Helper to compute trial days remaining
export function getTrialDaysRemaining(subscription: SubscriptionRecord | null): number {
  if (!subscription?.trial_end_at) return 0;
  const endDate = new Date(subscription.trial_end_at);
  const now = new Date();
  const diffMs = endDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

// Check if user has app access (trialing or active)
export function hasAppAccess(subscription: SubscriptionRecord | null): boolean {
  if (!subscription) return false;
  return subscription.status === 'trialing' || subscription.status === 'active';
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
  variant_cycle: number; // 0-indexed, increments every 2 blocks for exercise variant rotation
  block_sequence: number; // Sequential block number for variant rotation tracking
  created_at: string;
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
