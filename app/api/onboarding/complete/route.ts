import { NextResponse } from 'next/server';
import { getHybridConfig } from '@/lib/config/env';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { getActiveDb } from '@/lib/db/repository';

export async function POST() {
  const { user } = await getHybridAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const cfg = getHybridConfig();
  if (cfg.dataMode === 'sqlite') {
    const db = getActiveDb('demo');
    db.run('UPDATE users SET onboarding_completed = 1, updated_at = ? WHERE id = ?', [
      new Date().toISOString(),
      user.id,
    ]);
  }

  return NextResponse.json({ ok: true });
}
