import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';

export async function POST(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'matching:evaluate');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as { donationId?: string };
  if (!body.donationId) {
    return NextResponse.json({ error: 'donationId is required.' }, { status: 400 });
  }

  const repo = getRepository();
  const recommendations = await repo.evaluateMatches(body.donationId);
  return NextResponse.json({ ok: true, recommendations });
}
