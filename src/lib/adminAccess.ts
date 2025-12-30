/**
 * Admin Access Control
 * Single-point helper for admin authorization checks
 * 
 * IMPORTANT: Only the allowlisted user ID(s) below can access admin features.
 * This is intentionally restrictive - no role-based escalation.
 */

import { supabase, AppRole } from './supabase';

// Admin allowlist - ONLY these user IDs can access admin features
// To add more admins in the future, add their UUIDs to this array
const ADMIN_ALLOWLIST: string[] = [
  '4c93842a-9779-4432-bb7c-146d28bec5d5', // Project owner
];

/**
 * Check if a user ID is in the admin allowlist
 * This is a client-side check for UI visibility
 */
export function isAdminAllowlisted(userId: string | undefined | null): boolean {
  if (!userId) return false;
  return ADMIN_ALLOWLIST.includes(userId);
}

/**
 * Full admin check: must be in allowlist AND have admin role
 * Use this for all admin access decisions
 */
export async function isAdmin(userId: string | undefined | null): Promise<boolean> {
  if (!userId || !supabase) return false;
  
  // First check: must be in allowlist
  if (!isAdminAllowlisted(userId)) {
    return false;
  }
  
  // Second check: must have admin role in database
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin')
    .maybeSingle();
  
  return !!data;
}

/**
 * Synchronous check for UI visibility (allowlist only)
 * For full authorization, use isAdmin() which also checks database role
 */
export function canAccessAdminUI(userId: string | undefined | null, role: AppRole | null): boolean {
  if (!userId) return false;
  
  // Must be in allowlist
  if (!isAdminAllowlisted(userId)) return false;
  
  // Must have admin role
  if (role !== 'admin') return false;
  
  return true;
}

/**
 * Get the admin user ID for RLS policies
 * This is used in database functions for admin checks
 */
export function getAdminAllowlist(): string[] {
  return [...ADMIN_ALLOWLIST];
}
