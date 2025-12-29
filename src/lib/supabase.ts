import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

// Avoid crashing the app if env vars are missing/malformed
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    (supabaseUrl.startsWith("http://") || supabaseUrl.startsWith("https://")) &&
    supabaseAnonKey
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export type AppRole = "admin" | "operator";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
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
