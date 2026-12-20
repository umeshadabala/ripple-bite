import { createClient } from '@supabase/supabase-js';
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { getHybridConfig } from '@/lib/config/env';
import { SupabaseRepository } from '@/lib/repositories/supabase-repository';
import type { User } from '@/types';

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  '';

const HAS_LIVE_CREDS = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

describe('Strict Environment & Failure Isolation', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('throws CONFIGURATION_ERROR when DATA_MODE=supabase has missing credentials and never falls back to SQLite', () => {
    process.env.APP_ENV = 'production';
    process.env.DATA_MODE = 'supabase';
    delete process.env.SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_PUBLISHABLE_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SECRET_KEY;

    expect(() => getHybridConfig()).toThrow(/CONFIGURATION_ERROR/);
  });

  it('throws SECURITY_ERROR when APP_ENV=production attempts to use DATA_MODE=sqlite', () => {
    process.env.APP_ENV = 'production';
    process.env.DATA_MODE = 'sqlite';

    expect(() => getHybridConfig()).toThrow(/SECURITY_ERROR/);
  });

  it('aborts resetDemoData on SupabaseRepository with SECURITY_ABORT', async () => {
    const repo = new SupabaseRepository();
    await expect(repo.resetDemoData()).rejects.toThrow(/SECURITY_ABORT/);
  });
});

describe.skipIf(!HAS_LIVE_CREDS)('Two-Account Live Supabase Isolation', () => {
  const adminClient = HAS_LIVE_CREDS
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  const repo = new SupabaseRepository();
  const createdOrgIds: string[] = [];
  const createdAuthUserIds: string[] = [];
  const createdListingIds: string[] = [];

  afterAll(async () => {
    if (!adminClient) return;
    for (const id of createdListingIds) {
      await adminClient.from('food_listings').delete().eq('id', id);
    }
    for (const id of createdOrgIds) {
      await adminClient.from('organisations').delete().eq('id', id);
    }
    for (const uid of createdAuthUserIds) {
      await adminClient.auth.admin.deleteUser(uid);
    }
  }, 30000);

  it('isolates Account A and Account B data and blocks cross-account mutations', async () => {
    const client = adminClient!;
    const suffix = Date.now().toString(36);

    const { data: authA, error: errA } = await client.auth.admin.createUser({
      email: `iso-a-${suffix}@ripplebite.test`,
      password: 'TestPassword123!',
      email_confirm: true,
    });
    expect(errA).toBeNull();
    createdAuthUserIds.push(authA.user!.id);

    const { data: authB, error: errB } = await client.auth.admin.createUser({
      email: `iso-b-${suffix}@ripplebite.test`,
      password: 'TestPassword123!',
      email_confirm: true,
    });
    expect(errB).toBeNull();
    createdAuthUserIds.push(authB.user!.id);

    const { data: orgA, error: orgErrA } = await client
      .from('organisations')
      .insert({
        name: `Iso Provider A ${suffix}`,
        organisation_type: 'provider',
        contact_email: `iso-a-${suffix}@ripplebite.test`,
        address: '10 MG Road, Bengaluru',
        latitude: 12.9716,
        longitude: 77.5946,
        verification_status: 'verified',
      })
      .select()
      .single();
    expect(orgErrA).toBeNull();
    createdOrgIds.push(orgA.id);

    const { data: orgB, error: orgErrB } = await client
      .from('organisations')
      .insert({
        name: `Iso Provider B ${suffix}`,
        organisation_type: 'provider',
        contact_email: `iso-b-${suffix}@ripplebite.test`,
        address: '20 Indiranagar, Bengaluru',
        latitude: 12.9784,
        longitude: 77.6408,
        verification_status: 'verified',
      })
      .select()
      .single();
    expect(orgErrB).toBeNull();
    createdOrgIds.push(orgB.id);

    await client.from('profiles').insert([
      {
        id: authA.user!.id,
        auth_user_id: authA.user!.id,
        full_name: 'Account A',
        email: `iso-a-${suffix}@ripplebite.test`,
        role: 'provider',
        organisation_id: orgA.id,
        account_status: 'active',
      },
      {
        id: authB.user!.id,
        auth_user_id: authB.user!.id,
        full_name: 'Account B',
        email: `iso-b-${suffix}@ripplebite.test`,
        role: 'provider',
        organisation_id: orgB.id,
        account_status: 'active',
      },
    ]);

    const userA: User = {
      id: authA.user!.id,
      name: 'Account A',
      email: `iso-a-${suffix}@ripplebite.test`,
      phone: '+91 9000000001',
      role: 'provider',
      organisationId: orgA.id,
      avatarInitials: 'AA',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    const userB: User = {
      id: authB.user!.id,
      name: 'Account B',
      email: `iso-b-${suffix}@ripplebite.test`,
      phone: '+91 9000000002',
      role: 'provider',
      organisationId: orgB.id,
      avatarInitials: 'AB',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    const now = Date.now();
    const createRes = await repo.createDonation(userA, {
      title: `Account A Private Batch ${suffix}`,
      description: 'Private surplus batch for Account A',
      foodCategory: 'prepared_meals',
      servingsAvailable: 40,
      preparedAt: new Date(now - 30 * 60 * 1000).toISOString(),
      pickupDeadline: new Date(now + 3 * 60 * 60 * 1000).toISOString(),
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: '10 MG Road, Bengaluru',
      area: 'MG Road',
      city: 'Bengaluru',
      urgency: 'standard',
      latitude: 12.9716,
      longitude: 77.5946,
    });
    expect(createRes.error).toBeUndefined();
    expect(createRes.ok).toBe(true);
    expect(createRes.donationId).toBeTruthy();
    const listingId = createRes.donationId!;
    createdListingIds.push(listingId);

    const bootA = await repo.getBootstrap(userA);
    const bootB = await repo.getBootstrap(userB);

    expect(bootA.store.donations.some((d) => d.id === listingId)).toBe(true);
    expect(bootB.store.donations.some((d) => d.id === listingId)).toBe(false);

    const editRes = await repo.editDonation(userB, listingId, {
      title: 'Tampered Title',
      description: 'Tampered description',
      servingsAvailable: 40,
      pickupDeadline: new Date(now + 3 * 60 * 60 * 1000).toISOString(),
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: '10 MG Road, Bengaluru',
      urgency: 'standard',
    });
    expect(editRes.ok).toBe(false);

    const cancelRes = await repo.cancelDonation(userB, listingId);
    expect(cancelRes.ok).toBe(false);
  }, 30000);
});
