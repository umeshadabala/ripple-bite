import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';

export async function POST(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'allocation:accept');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as {
    donationId: string;
    ngoId: string;
    requestedServings: number;
    matchScore: number;
    matchReasons: string[];
  };

  const repo = getRepository();
  const res = await repo.acceptAllocation(user!, body);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, allocationId: res.allocationId }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'allocation:decline');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  };

  const repo = getRepository();
  const res = await repo.declineAllocation(body);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'allocation:cancel_own');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as { allocationId?: string };
  if (!body.allocationId) {
    return NextResponse.json({ error: 'allocationId is required.' }, { status: 400 });
  }

  const repo = getRepository();
  const res = await repo.cancelAllocation(user!, body.allocationId);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
