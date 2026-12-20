import { NextResponse } from 'next/server';
import { getActiveDb } from '@/lib/db/repository';
import { createSessionRecord, SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function POST(req: Request) {
  try {
    const db = getActiveDb();
    if (db.target !== 'demo') {
      return NextResponse.json(
        { error: 'Demo authentication is disabled in live/production mode.' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as { role?: string; userId?: string };
    const userRow = body.userId
      ? db.get<{ id: string }>(
          'SELECT id FROM users WHERE id = ? AND is_demo_account = 1',
          [body.userId]
        )
      : body.role
      ? db.get<{ id: string }>(
          'SELECT id FROM users WHERE role = ? AND is_demo_account = 1 LIMIT 1',
          [body.role]
        )
      : undefined;

    if (!userRow) {
      return NextResponse.json({ error: 'Demo user not found.' }, { status: 404 });
    }

    const session = createSessionRecord(db, userRow.id);
    const res = NextResponse.json({ ok: true, userId: userRow.id });
    res.cookies.set(SESSION_COOKIE_NAME, session.signedCookie, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(session.expiresAt),
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Demo login failed' },
      { status: 500 }
    );
  }
}
