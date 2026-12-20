import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { z } from 'zod';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { hashPassword } from '@/lib/auth/password';
import { checkRateLimit } from '@/lib/security/rate-limit';

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  token: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`reset-pw:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid password.' },
        { status: 400 }
      );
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

      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    // SQLite demo mode: validate recovery_token
    if (!parsed.data.token) {
      return NextResponse.json({ error: 'Recovery token is required.' }, { status: 400 });
    }

    const db = getActiveDb('demo');
    const user = db.get<{ id: string; recovery_expires_at: string | null }>(
      'SELECT id, recovery_expires_at FROM users WHERE recovery_token = ?',
      [parsed.data.token]
    );

    if (!user || !user.recovery_expires_at || new Date(user.recovery_expires_at).getTime() <= Date.now()) {
      return NextResponse.json({ error: 'Invalid or expired recovery token.' }, { status: 400 });
    }

    const passwordHash = hashPassword(parsed.data.password);
    db.run(
      'UPDATE users SET password_hash = ?, recovery_token = NULL, recovery_expires_at = NULL, updated_at = ? WHERE id = ?',
      [passwordHash, new Date().toISOString(), user.id]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Password reset failed.' },
      { status: 500 }
    );
  }
}
