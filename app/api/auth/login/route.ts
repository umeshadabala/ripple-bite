import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { z } from 'zod';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { txAuthenticateLiveUser } from '@/lib/db/transactions';
import { createSessionRecord, SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/security/rate-limit';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email and password are required.' }, { status: 400 });
    }

    const cfg = getHybridConfig();
    if (cfg.dataMode === 'supabase') {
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
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email.toLowerCase(),
        password: parsed.data.password,
      });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }
      return NextResponse.json({ ok: true });
    }

    const db = getActiveDb('demo');
    const authRes = txAuthenticateLiveUser(db, parsed.data.email, parsed.data.password);
    if (!authRes.ok || !authRes.userId) {
      return NextResponse.json({ error: authRes.error }, { status: 401 });
    }

    const session = createSessionRecord(db, authRes.userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, session.signedCookie, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(session.expiresAt),
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    );
  }
}
