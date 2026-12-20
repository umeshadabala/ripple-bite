import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { getRequestAuthContext } from '@/lib/auth/session';
import { PUBLIC_REGISTRATION_ROLES } from '@/lib/permissions/rbac';
import type { User, UserRole } from '@/types';

export async function getHybridAuthUser(): Promise<{
  user: User | null;
  dataMode: 'sqlite' | 'supabase';
}> {
  const cfg = getHybridConfig();

  if (cfg.dataMode === 'sqlite') {
    const db = getActiveDb('demo');
    const auth = await getRequestAuthContext(db);
    return { user: auth?.user ?? null, dataMode: 'sqlite' };
  }

  // Live mode: Supabase Auth
  const cookieStore = await cookies();
  const supabase = createServerClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Ignore in read-only Server Component contexts
        }
      },
    },
  });

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return { user: null, dataMode: 'supabase' };
  }

  const adminClient = createClient(cfg.supabaseUrl, cfg.supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profile } = await adminClient
    .from('profiles')
    .select('*')
    .eq('auth_user_id', authUser.id)
    .single();

  if (!profile || profile.account_status !== 'active') {
    return { user: null, dataMode: 'supabase' };
  }

  const initials = String(profile.full_name ?? 'RB')
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2);

  return {
    dataMode: 'supabase',
    user: {
      id: String(profile.id),
      name: String(profile.full_name),
      email: String(profile.email),
      role: profile.role as UserRole,
      organisationId: profile.organisation_id ? String(profile.organisation_id) : null,
      phone: String(profile.phone ?? ''),
      avatarInitials: initials || 'RB',
      isDemoAccount: false,
      createdAt: String(profile.created_at),
    },
  };
}

export async function registerSupabaseUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  organisationName?: string;
  organisationType?: 'provider' | 'ngo' | 'community_kitchen' | 'shelter';
  address?: string;
  area?: string;
  city?: string;
}): Promise<{ ok: boolean; error?: string }> {
  // Never allow public registration as admin
  if (!PUBLIC_REGISTRATION_ROLES.includes(input.role)) {
    return { ok: false, error: 'Public registration is restricted to provider, ngo, or volunteer.' };
  }

  const cfg = getHybridConfig('live');
  const cookieStore = await cookies();
  const supabase = createServerClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options)
        );
      },
    },
  });

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: input.email.toLowerCase(),
    password: input.password,
  });

  if (signUpError || !signUpData.user) {
    return { ok: false, error: signUpError?.message ?? 'Supabase registration failed.' };
  }

  const adminClient = createClient(cfg.supabaseUrl, cfg.supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let organisationId: string | null = null;
  if ((input.role === 'provider' || input.role === 'ngo') && input.organisationName) {
    const orgType =
      input.role === 'provider' ? 'provider' : input.organisationType ?? 'ngo';
    const { data: orgRow, error: orgErr } = await adminClient
      .from('organisations')
      .insert({
        name: input.organisationName,
        organisation_type: orgType,
        contact_email: input.email.toLowerCase(),
        contact_phone: input.phone ?? '',
        address: input.address ?? 'Address pending',
        area: input.area ?? '',
        city: input.city ?? 'Bengaluru',
        verification_status: 'verified',
      })
      .select('id')
      .single();

    if (orgErr || !orgRow) {
      return { ok: false, error: orgErr?.message ?? 'Failed to create organisation.' };
    }
    organisationId = String(orgRow.id);
  }

  const { error: profErr } = await adminClient.from('profiles').insert({
    auth_user_id: signUpData.user.id,
    full_name: input.name,
    email: input.email.toLowerCase(),
    phone: input.phone ?? '',
    role: input.role,
    organisation_id: organisationId,
  });

  if (profErr) {
    return { ok: false, error: profErr.message };
  }

  return { ok: true };
}
