import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isValidRole } from '@/lib/permissions/roles';
import type { Profile, UserRole } from '@/types/database';

export async function getSessionUser() {
  const supabase = createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient();
  const user = await getSessionUser();
  if (!user) return null;

  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (error) {
    console.error('[getCurrentProfile] Supabase error:', error);
    return null;
  }

  return (data as Profile | null) ?? null;
}

export async function requireAuth(): Promise<Profile> {
  const supabase = createClient();
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) redirect('/login');

  const { data, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const profile = (data as Profile | null) ?? null;
  if (profileError) {
    console.error('[requireAuth] Supabase profile error:', profileError);
    redirect('/unauthorized?reason=profile_error');
  }

  if (!profile) redirect('/unauthorized?reason=profile_missing');
  if (!isValidRole(profile.role)) redirect('/unauthorized?reason=invalid_role');
  if (profile.status !== 'active') redirect('/unauthorized?reason=inactive');

  return profile;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<Profile> {
  const profile = await requireAuth();
  if (!allowedRoles.includes(profile.role)) redirect('/unauthorized');
  return profile;
}
