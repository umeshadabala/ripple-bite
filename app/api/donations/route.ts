import { NextResponse } from 'next/server';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { assertPermission } from '@/lib/permissions/rbac';
import { getRepository } from '@/lib/repositories';
import { createDonationSchema, editDonationSchema } from '@/lib/validations/schemas';

export async function POST(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'donation:create');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = await req.json();
  const parsed = createDonationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid donation data.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const res = await repo.createDonation(user!, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, donationId: res.donationId }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'donation:edit_own');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as { donationId?: string; input?: unknown };
  if (!body.donationId) {
    return NextResponse.json({ error: 'donationId is required.' }, { status: 400 });
  }

  const parsed = editDonationSchema.safeParse(body.input);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid update payload.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const res = await repo.editDonation(user!, body.donationId, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const { user } = await getHybridAuthUser();
  const perm = assertPermission(user, 'donation:cancel_own');
  if (!perm.ok) {
    return NextResponse.json({ error: perm.error }, { status: perm.status });
  }

  const body = (await req.json()) as { donationId?: string };
  if (!body.donationId) {
    return NextResponse.json({ error: 'donationId is required.' }, { status: 400 });
  }

  const repo = getRepository();
  const res = await repo.cancelDonation(user!, body.donationId);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
