import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { deleteSessionByCookie, SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function POST() {
  try {
    const cfg = getHybridConfig();
    const cookieStore = await cookies();

    if (cfg.dataMode === 'supabase') {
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
      await supabase.auth.signOut();
      return NextResponse.json({ ok: true });
    }

    const db = getActiveDb('demo');
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    deleteSessionByCookie(db, raw);

    const res = NextResponse.json({ ok: true });
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Logout failed' },
      { status: 500 }
    );
  }
}
