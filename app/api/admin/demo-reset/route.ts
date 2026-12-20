import { NextResponse } from 'next/server';
import { getHybridConfig } from '@/lib/config/env';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';
import { checkRateLimit } from '@/lib/security/rate-limit';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    const rl = checkRateLimit(`demo-reset:${ip}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const cfg = getHybridConfig();
    if (cfg.dataMode !== 'sqlite' || cfg.appEnv === 'production') {
      return NextResponse.json(
        { error: 'SECURITY_ABORT: Demo reset is strictly forbidden in Supabase/production mode.' },
        { status: 403 }
      );
    }

    const { user } = await getHybridAuthUser();
    const perm = assertPermission(user, 'admin:demo_reset');
    if (!perm.ok) {
      return NextResponse.json({ error: perm.error }, { status: perm.status });
    }

    const repo = getRepository();
    const res = await repo.resetDemoData(user!);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 403 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Demo reset failed' },
      { status: 500 }
    );
  }
}
