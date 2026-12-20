import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';
import type { CollectionStatus } from '@/types';

export async function PATCH(req: Request) {
  const { user } = await getHybridAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = (await req.json()) as {
    collectionId: string;
    nextStatus: CollectionStatus;
    notes?: string;
    measuredWeightKg?: number | null;
    discrepancyReport?: string | null;
  };

  const neededPerm =
    body.nextStatus === 'completed'
      ? 'collection:verify_delivery'
      : body.nextStatus === 'collected'
      ? 'collection:confirm_pickup'
      : body.nextStatus === 'delivered'
      ? 'collection:confirm_delivery'
      : 'collection:accept_task';

  const perm = assertPermission(user, neededPerm);
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const repo = getRepository();
  const res = await repo.transitionCollection(user, body);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
