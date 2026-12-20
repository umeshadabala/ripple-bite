import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { getRepository } from '@/lib/repositories';

export async function PATCH(req: Request) {
  const { user } = await getHybridAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = (await req.json()) as { notificationId?: string; all?: boolean };
  const repo = getRepository();
  await repo.markNotificationsRead(body);
  return NextResponse.json({ ok: true });
}
