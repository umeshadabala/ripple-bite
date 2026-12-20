import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { DbConnection } from '@/lib/db/client';
import { getServerDatabaseConfig } from '@/lib/config/env';
import type { User, UserRole } from '@/types';
import { generateId } from '@/lib/utils/format';

export const SESSION_COOKIE_NAME = 'ripple_bite_sid';

interface DbUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar_initials: string;
  is_demo_account: number;
  account_status: string;
  created_at: string;
}

function signSessionId(sessionId: string, secret: string): string {
  const sig = crypto.createHmac('sha256', secret).update(sessionId).digest('hex');
  return `${sessionId}.${sig}`;
}

function verifySignedSessionId(cookieVal: string, secret: string): string | null {
  const parts = cookieVal.split('.');
  if (parts.length !== 2) return null;
  const [sid, sig] = parts;
  if (!sid || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(sid).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expected, 'hex');
  if (sigBuf.length !== expBuf.length) return null;
  return crypto.timingSafeEqual(sigBuf, expBuf) ? sid : null;
}

export function createSessionRecord(db: DbConnection, userId: string): {
  sessionId: string;
  signedCookie: string;
  expiresAt: string;
} {
  const cfg = getServerDatabaseConfig(db.target);
  const sessionId = generateId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString();

  db.run(
    `INSERT INTO sessions (id, user_id, environment_target, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [sessionId, userId, db.target, expiresAt, now.toISOString()]
  );

  return {
    sessionId,
    signedCookie: signSessionId(sessionId, cfg.sessionSecret),
    expiresAt,
  };
}

export function getUserFromSignedSession(
  db: DbConnection,
  signedCookie: string | undefined
): { user: User; organisationId: string | null } | null {
  if (!signedCookie) return null;
  const cfg = getServerDatabaseConfig(db.target);
  const sessionId = verifySignedSessionId(signedCookie, cfg.sessionSecret);
  if (!sessionId) return null;

  const sessionRow = db.get<{ user_id: string; expires_at: string }>(
    `SELECT user_id, expires_at FROM sessions
     WHERE id = ? AND environment_target = ?`,
    [sessionId, db.target]
  );

  if (!sessionRow) return null;
  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
    db.run('DELETE FROM sessions WHERE id = ?', [sessionId]);
    return null;
  }

  const userRow = db.get<DbUserRow>(
    `SELECT id, name, email, role, phone, avatar_initials, is_demo_account, account_status, created_at
     FROM users WHERE id = ?`,
    [sessionRow.user_id]
  );
  if (!userRow || userRow.account_status !== 'active') return null;

  // Enforce environment isolation: demo accounts only in demo DB, non-demo in live DB
  if (db.target === 'live' && userRow.is_demo_account === 1) {
    return null;
  }

  const mem = db.get<{ organisation_id: string }>(
    `SELECT organisation_id FROM organisation_memberships
     WHERE user_id = ? AND membership_status = 'active'
     ORDER BY created_at ASC LIMIT 1`,
    [userRow.id]
  );

  return {
    user: {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
      organisationId: mem?.organisation_id ?? null,
      phone: userRow.phone,
      avatarInitials: userRow.avatar_initials,
      isDemoAccount: userRow.is_demo_account === 1,
      createdAt: userRow.created_at,
    },
    organisationId: mem?.organisation_id ?? null,
  };
}

export async function getRequestAuthContext(db: DbConnection) {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getUserFromSignedSession(db, raw);
}

export function deleteSessionByCookie(db: DbConnection, signedCookie: string | undefined): void {
  if (!signedCookie) return;
  const cfg = getServerDatabaseConfig(db.target);
  const sid = verifySignedSessionId(signedCookie, cfg.sessionSecret);
  if (sid) {
    db.run('DELETE FROM sessions WHERE id = ?', [sid]);
  }
}
