import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { getHybridConfig } from '@/lib/config/env';
import { assertPermission, PUBLIC_REGISTRATION_ROLES } from '@/lib/permissions/rbac';
import { checkRateLimit, clearRateLimits } from '@/lib/security/rate-limit';

import { SupabaseRepository } from '@/lib/repositories/supabase-repository';
import { closeAllDbConnections } from '@/lib/db/client';
import { clearMigrationCache } from '@/db/migrate';
import type { User } from '@/types';

const TEST_DIR = path.resolve(process.cwd(), 'data/test-hybrid');

function makeUser(role: User['role'], orgId: string | null = null): User {
  return {
    id: `u-${role}`,
    name: `${role} user`,
    email: `${role}@test.local`,
    role,
    organisationId: orgId,
    phone: '',
    avatarInitials: 'TU',
    isDemoAccount: true,
    createdAt: new Date().toISOString(),
  };
}

describe('RBAC Permission Matrix, Hybrid Config & Repository Security', () => {
  beforeEach(() => {
    clearRateLimits();
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });

    process.env.APP_ENV = 'development';
    process.env.DATA_MODE = 'sqlite';
    process.env.SQLITE_DATABASE_PATH = path.join(TEST_DIR, 'demo.sqlite');
    process.env.DEMO_DATABASE_URL = `file:${path.join(TEST_DIR, 'demo.sqlite')}`;
    process.env.SUPABASE_URL = '';
    process.env.SUPABASE_ANON_KEY = '';
    process.env.SUPABASE_SERVICE_ROLE_KEY = '';
  });

  afterAll(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('enforces strict RBAC across all 4 roles and blocks admin public registration', () => {
    expect(PUBLIC_REGISTRATION_ROLES).not.toContain('admin');

    const provider = makeUser('provider', 'org-provider-1');
    const ngo = makeUser('ngo', 'org-ngo-1');
    const volunteer = makeUser('volunteer');
    const admin = makeUser('admin');

    expect(assertPermission(null, 'donation:create').ok).toBe(false);
    expect(assertPermission(provider, 'donation:create').ok).toBe(true);
    expect(assertPermission(provider, 'collection:verify_delivery').ok).toBe(false);
    expect(assertPermission(provider, 'admin:demo_reset').ok).toBe(false);

    expect(assertPermission(ngo, 'allocation:accept').ok).toBe(true);
    expect(assertPermission(ngo, 'collection:verify_delivery').ok).toBe(true);
    expect(assertPermission(ngo, 'donation:create').ok).toBe(false);

    expect(assertPermission(volunteer, 'collection:accept_task').ok).toBe(true);
    expect(assertPermission(volunteer, 'collection:confirm_pickup').ok).toBe(true);
    expect(assertPermission(volunteer, 'allocation:accept').ok).toBe(false);
    expect(assertPermission(volunteer, 'organisation:manage_all').ok).toBe(false);

    expect(assertPermission(admin, 'organisation:manage_all').ok).toBe(true);
    expect(assertPermission(admin, 'admin:demo_reset').ok).toBe(true);
  });

  it('blocks production from running on sqlite or missing Supabase credentials', () => {
    process.env.APP_ENV = 'production';
    process.env.DATA_MODE = 'sqlite';
    expect(() => getHybridConfig()).toThrow(/SECURITY_ERROR/);

    process.env.DATA_MODE = 'supabase';
    expect(() => getHybridConfig()).toThrow(/CONFIGURATION_ERROR/);
  });

  it('blocks demo reset on SupabaseRepository', async () => {
    const supaRepo = new SupabaseRepository();
    await expect(supaRepo.resetDemoData()).rejects.toThrow(/SECURITY_ABORT/);
  });

  it('enforces rate limiting on sensitive endpoints', () => {
    expect(checkRateLimit('login:test', 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit('login:test', 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit('login:test', 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
