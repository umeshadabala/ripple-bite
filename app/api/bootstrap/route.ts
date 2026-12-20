import { NextResponse } from 'next/server';
import { getHybridConfig } from '@/lib/config/env';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { getRepository } from '@/lib/repositories';

export async function GET() {
  try {
    const cfg = getHybridConfig();
    const { user } = await getHybridAuthUser();
    const repo = getRepository();
    const payload = await repo.getBootstrap(user);

    return NextResponse.json({
      ...payload,
      currentUser: user,
      realtimeConfig:
        cfg.dataMode === 'supabase' && user
          ? { url: cfg.supabaseUrl, anonKey: cfg.supabaseAnonKey }
          : null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
