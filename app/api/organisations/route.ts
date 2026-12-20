import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';
import { createOrganisationSchema } from '@/lib/validations/schemas';

export async function POST(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'organisation:manage_all');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = await req.json();
  const parsed = createOrganisationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid organisation data.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const res = await repo.createOrganisation(user!, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, id: res.id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'organisation:manage_all');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as {
    orgId: string;
    action: 'toggle_active' | 'toggle_verified';
  };

  const repo = getRepository();
  const res = await repo.toggleOrganisationFlag(user!, body.orgId, body.action);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
