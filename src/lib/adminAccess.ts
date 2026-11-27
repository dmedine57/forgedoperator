import { supabase, AppRole } from './supabase';

/** Server-protected roles authorize access; this helper never trusts a user-supplied ID. */
export async function isAdmin(userId: string | undefined | null): Promise<boolean> {
  if (!userId) return false;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || user?.id !== userId) return false;
  const { data, error: roleError } = await supabase.from('user_roles')
    .select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle();
  return !roleError && Boolean(data);
}

/** UI visibility only; database policies enforce every protected operation. */
export function canAccessAdminUI(userId: string | undefined | null, role: AppRole | null): boolean {
  return Boolean(userId) && role === 'admin';
}
