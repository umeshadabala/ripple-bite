import { createClient } from '@supabase/supabase-js';
import { afterAll, describe, expect, it } from 'vitest';
import { SupabaseRepository } from '@/lib/repositories/supabase-repository';
import type { User } from '@/types';

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  '';

const HAS_LIVE_CREDS = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

describe.skipIf(!HAS_LIVE_CREDS)('Live Supabase Production Integration', () => {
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
  });

  it('executes full live Supabase lifecycle: auth -> org -> listing -> match -> RPC allocation -> collection -> impact', async () => {
    const client = adminClient!;
    const suffix = Date.now().toString(36);

    // 1. Create dedicated test Supabase Auth users (provider, ngo, volunteer)
    const { data: provAuth, error: pErr } = await client.auth.admin.createUser({
      email: `test-prov-${suffix}@ripplebite.test`,
      password: 'TestPassword123!',
      email_confirm: true,
    });
    expect(pErr).toBeNull();
    createdAuthUserIds.push(provAuth.user!.id);

    const { data: ngoAuth, error: nErr } = await client.auth.admin.createUser({
      email: `test-ngo-${suffix}@ripplebite.test`,
      password: 'TestPassword123!',
      email_confirm: true,
    });
    expect(nErr).toBeNull();
    createdAuthUserIds.push(ngoAuth.user!.id);

    const { data: volAuth, error: vErr } = await client.auth.admin.createUser({
      email: `test-vol-${suffix}@ripplebite.test`,
      password: 'TestPassword123!',
      email_confirm: true,
    });
    expect(vErr).toBeNull();
    createdAuthUserIds.push(volAuth.user!.id);

    // 2. Create test organisations
    const { data: provOrg, error: poErr } = await client
      .from('organisations')
      .insert({
        name: `Test Provider ${suffix}`,
        organisation_type: 'provider',
        contact_email: `test-prov-${suffix}@ripplebite.test`,
        address: '100 Feet Road, Indiranagar',
        area: 'Indiranagar',
        city: 'Bengaluru',
        latitude: 12.9716,
        longitude: 77.6412,
        verification_status: 'verified',
      })
      .select('id')
      .single();
    expect(poErr).toBeNull();
    createdOrgIds.push(String(provOrg!.id));

    const { data: ngoOrg, error: noErr } = await client
      .from('organisations')
      .insert({
        name: `Test NGO ${suffix}`,
        organisation_type: 'ngo',
        contact_email: `test-ngo-${suffix}@ripplebite.test`,
        address: '4th Block, Koramangala',
        area: 'Koramangala',
        city: 'Bengaluru',
        latitude: 12.9352,
        longitude: 77.6245,
        accepted_categories: ['prepared_meals'],
        total_capacity_servings: 60,
        available_capacity_servings: 60,
        verification_status: 'verified',
        active: true,
      })
      .select('id')
      .single();
    expect(noErr).toBeNull();
    createdOrgIds.push(String(ngoOrg!.id));

    // 3. Create corresponding profiles
    const { data: provProfile } = await client
      .from('profiles')
      .insert({
        auth_user_id: provAuth.user!.id,
        full_name: 'Test Provider User',
        email: `test-prov-${suffix}@ripplebite.test`,
        role: 'provider',
        organisation_id: provOrg!.id,
      })
      .select('id')
      .single();

    const { data: ngoProfile } = await client
      .from('profiles')
      .insert({
        auth_user_id: ngoAuth.user!.id,
        full_name: 'Test NGO User',
        email: `test-ngo-${suffix}@ripplebite.test`,
        role: 'ngo',
        organisation_id: ngoOrg!.id,
      })
      .select('id')
      .single();

    const { data: volProfile } = await client
      .from('profiles')
      .insert({
        auth_user_id: volAuth.user!.id,
        full_name: 'Test Volunteer User',
        email: `test-vol-${suffix}@ripplebite.test`,
        role: 'volunteer',
      })
      .select('id')
      .single();

    const providerUser: User = {
      id: String(provProfile!.id),
      name: 'Test Provider User',
      email: `test-prov-${suffix}@ripplebite.test`,
      role: 'provider',
      organisationId: String(provOrg!.id),
      phone: '',
      avatarInitials: 'TP',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    const ngoUser: User = {
      id: String(ngoProfile!.id),
      name: 'Test NGO User',
      email: `test-ngo-${suffix}@ripplebite.test`,
      role: 'ngo',
      organisationId: String(ngoOrg!.id),
      phone: '',
      avatarInitials: 'TN',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    const volUser: User = {
      id: String(volProfile!.id),
      name: 'Test Volunteer User',
      email: `test-vol-${suffix}@ripplebite.test`,
      role: 'volunteer',
      organisationId: null,
      phone: '',
      avatarInitials: 'TV',
      isDemoAccount: false,
      createdAt: new Date().toISOString(),
    };

    // 4. Create & edit food listing
    const deadline = new Date(Date.now() + 4 * 3600 * 1000).toISOString();
    const createRes = await repo.createDonation(providerUser, {
      title: `Live Test Biryani ${suffix}`,
      description: 'Live Supabase integration test batch.',
      foodCategory: 'prepared_meals',
      servingsAvailable: 80,
      preparedAt: new Date().toISOString(),
      pickupDeadline: deadline,
      storageType: 'hot_held',
      allergens: ['Dairy'],
      pickupAddress: '100 Feet Road, Indiranagar',
      area: 'Indiranagar',
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.6412,
      urgency: 'high',
    });
    expect(createRes.ok).toBe(true);
    const listingId = createRes.donationId!;
    createdListingIds.push(listingId);

    // 5. Evaluate Ripple Intelligence
    const recs = await repo.evaluateMatches(listingId);
    const ngoRec = recs.find((r) => r.organisationId === String(ngoOrg!.id));
    expect(ngoRec?.eligible).toBe(true);

    // 6. Accept partial allocation (45 of 80) via PostgreSQL RPC
    const allocRes = await repo.acceptAllocation(ngoUser, {
      donationId: listingId,
      ngoId: String(ngoOrg!.id),
      requestedServings: 45,
      matchScore: ngoRec!.breakdown.totalScore,
      matchReasons: ngoRec!.reasons,
    });
    expect(allocRes.ok).toBe(true);

    // Over-allocation (> 35 remaining) must fail
    const overRes = await repo.acceptAllocation(ngoUser, {
      donationId: listingId,
      ngoId: String(ngoOrg!.id),
      requestedServings: 50,
      matchScore: 80,
      matchReasons: ['Over'],
    });
    expect(overRes.ok).toBe(false);

    // 7. Volunteer & NGO collection lifecycle
    const volBoot = await repo.getBootstrap(volUser);
    const col = volBoot.store.collections.find(
      (c) => c.allocationId === allocRes.allocationId
    )!;
    expect(col).toBeDefined();

    expect(
      (await repo.transitionCollection(volUser, { collectionId: col.id, nextStatus: 'accepted' })).ok
    ).toBe(true);
    expect(
      (
        await repo.transitionCollection(volUser, {
          collectionId: col.id,
          nextStatus: 'pickup_in_progress',
        })
      ).ok
    ).toBe(true);
    expect(
      (await repo.transitionCollection(volUser, { collectionId: col.id, nextStatus: 'collected' }))
        .ok
    ).toBe(true);
    expect(
      (
        await repo.transitionCollection(volUser, {
          collectionId: col.id,
          nextStatus: 'delivery_in_progress',
        })
      ).ok
    ).toBe(true);
    expect(
      (await repo.transitionCollection(volUser, { collectionId: col.id, nextStatus: 'delivered' }))
        .ok
    ).toBe(true);
    expect(
      (
        await repo.transitionCollection(ngoUser, {
          collectionId: col.id,
          nextStatus: 'completed',
          measuredWeightKg: 18,
        })
      ).ok
    ).toBe(true);

    // 8. Verify impact record created in Supabase
    const ngoBoot = await repo.getBootstrap(ngoUser);
    expect(
      ngoBoot.store.impactRecords.some((i) => i.allocationId === allocRes.allocationId)
    ).toBe(true);
  }, 30000);
});
