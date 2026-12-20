import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { z } from 'zod';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { generateId } from '@/lib/utils/format';

const recoverSchema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`recover:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many recovery requests. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = recoverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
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
      await supabase.auth.resetPasswordForEmail(parsed.data.email.toLowerCase());
      return NextResponse.json({
        ok: true,
        message: 'If an account matches that email, a recovery link has been sent.',
      });
    }

    const db = getActiveDb('demo');
    const user = db.get<{ id: string; is_demo_account: number }>(
      'SELECT id, is_demo_account FROM users WHERE email = ?',
      [parsed.data.email.toLowerCase()]
    );

    if (user && user.is_demo_account === 0) {
      const token = generateId();
      const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
      db.run(
        'UPDATE users SET recovery_token = ?, recovery_expires_at = ?, updated_at = ? WHERE id = ?',
        [token, expiresAt, new Date().toISOString(), user.id]
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'If an account matches that email, recovery instructions have been prepared.',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Recovery request failed' },
      { status: 500 }
    );
  }
}
