import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getHybridConfig } from '@/lib/config/env';
import { getActiveDb } from '@/lib/db/repository';
import { txRegisterLiveUser } from '@/lib/db/transactions';
import { createSessionRecord, SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { registerSupabaseUser } from '@/lib/auth/hybrid-auth';
import { PUBLIC_REGISTRATION_ROLES } from '@/lib/permissions/rbac';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { organisationTypeSchema } from '@/lib/validations/schemas';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['provider', 'ngo', 'volunteer']),
  phone: z.string().optional(),
  organisationName: z.string().optional(),
  organisationType: organisationTypeSchema.optional(),
  address: z.string().optional(),
  area: z.string().optional(),
  city: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid registration data.' },
        { status: 400 }
      );
    }

    if (!PUBLIC_REGISTRATION_ROLES.includes(parsed.data.role)) {
      return NextResponse.json({ error: 'Invalid registration role.' }, { status: 403 });
    }

    const cfg = getHybridConfig();
    if (cfg.dataMode === 'supabase') {
      const supaRes = await registerSupabaseUser(parsed.data);
      if (!supaRes.ok) {
        return NextResponse.json({ error: supaRes.error }, { status: 400 });
      }
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const db = getActiveDb('demo');
    const result = txRegisterLiveUser(db, parsed.data);
    if (!result.ok || !result.user) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const session = createSessionRecord(db, result.user.id);
    const res = NextResponse.json({ ok: true, user: result.user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, session.signedCookie, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(session.expiresAt),
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration failed' },
      { status: 500 }
    );
  }
}
