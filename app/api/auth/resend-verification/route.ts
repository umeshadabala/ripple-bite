import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { z } from 'zod';
import { getHybridConfig } from '@/lib/config/env';
import { checkRateLimit } from '@/lib/security/rate-limit';

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`resend:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
    }

    const cfg = getHybridConfig();
    if (cfg.dataMode !== 'supabase') {
      return NextResponse.json({
        ok: true,
        message: 'Demo accounts in SQLite mode do not require email verification.',
      });
    }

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

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: parsed.data.email.toLowerCase(),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      message: 'Verification email sent. Please check your inbox.',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to resend verification email.' },
      { status: 500 }
    );
  }
}
