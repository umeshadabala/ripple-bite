import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAllDbConnections } from '@/lib/db/client';
import { clearMigrationCache } from '@/db/migrate';
import { getActiveDb } from '@/lib/db/repository';
import { txAuthenticateLiveUser, txRegisterLiveUser } from '@/lib/db/transactions';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { PUBLIC_REGISTRATION_ROLES } from '@/lib/permissions/rbac';

const TEST_DIR = path.resolve(process.cwd(), 'data/test-auth');

describe('Authentication, Registration & Password Recovery', () => {
  beforeEach(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });

    process.env.APP_ENV = 'development';
    process.env.DATA_MODE = 'sqlite';
    process.env.SQLITE_DATABASE_PATH = path.join(TEST_DIR, 'demo.sqlite');
    process.env.DEMO_DATABASE_URL = `file:${path.join(TEST_DIR, 'demo.sqlite')}`;
  });

  afterAll(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('registers provider, NGO, and volunteer accounts, blocks duplicate emails, and verifies login', () => {
    const db = getActiveDb('demo');

    // Provider registration
    const prov = txRegisterLiveUser(db, {
      name: 'New Provider',
      email: 'newprov@test.local',
      password: 'Password123!',
      role: 'provider',
      organisationName: 'New Kitchen',
    });
    expect(prov.ok).toBe(true);
    expect(prov.user?.organisationId).toBeTruthy();

    // NGO registration
    const ngo = txRegisterLiveUser(db, {
      name: 'New NGO',
      email: 'newngo@test.local',
      password: 'Password123!',
      role: 'ngo',
      organisationName: 'New Shelter',
      organisationType: 'shelter',
    });
    expect(ngo.ok).toBe(true);
    expect(ngo.user?.organisationId).toBeTruthy();

    // Volunteer registration (no organisation required)
    const vol = txRegisterLiveUser(db, {
      name: 'New Volunteer',
      email: 'newvol@test.local',
      password: 'Password123!',
      role: 'volunteer',
    });
    expect(vol.ok).toBe(true);
    expect(vol.user?.organisationId).toBeNull();

    // Duplicate email rejected
    const dup = txRegisterLiveUser(db, {
      name: 'Dup',
      email: 'newprov@test.local',
      password: 'Password123!',
      role: 'provider',
    });
    expect(dup.ok).toBe(false);

    // Valid login succeeds; wrong password fails
    expect(txAuthenticateLiveUser(db, 'newprov@test.local', 'Password123!').ok).toBe(true);
    expect(txAuthenticateLiveUser(db, 'newprov@test.local', 'WrongPass!').ok).toBe(false);

    // Admin cannot be publicly registered
    expect(PUBLIC_REGISTRATION_ROLES).not.toContain('admin');
  });

  it('hashes and verifies passwords securely for recovery/reset', () => {
    const h = hashPassword('InitialSecret123!');
    expect(h).not.toContain('InitialSecret123!');
    expect(verifyPassword('InitialSecret123!', h)).toBe(true);
    expect(verifyPassword('WrongSecret123!', h)).toBe(false);
  });
});
