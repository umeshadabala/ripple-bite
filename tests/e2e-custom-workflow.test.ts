import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAllDbConnections } from '@/lib/db/client';
import { clearMigrationCache } from '@/db/migrate';
import { buildStoreFromDb, getActiveDb, mapDbDonations } from '@/lib/db/repository';
import {
  txAcceptAllocation,
  txCreateDonation,
  txEvaluateAndStoreMatches,
  txTransitionCollection,
} from '@/lib/db/transactions';
import { computeImpactSummary } from '@/lib/services/impact-service';
import { generateId } from '@/lib/utils/format';

const TEST_DIR = path.resolve(process.cwd(), 'data/test-e2e');
const DEMO_DB_PATH = path.join(TEST_DIR, 'demo-e2e.db');

describe('End-to-End Custom Input Demo Workflow (Section 20)', () => {
  beforeEach(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });

    process.env.RIPPLE_ENV = 'demo';
    process.env.DEMO_DATABASE_URL = `file:${DEMO_DB_PATH}`;
    process.env.LIVE_DATABASE_URL = `file:${path.join(TEST_DIR, 'live-unused.db')}`;
    process.env.AUTH_SESSION_SECRET = 'e2e-test-secret-key';
  });

  afterAll(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('executes custom provider -> custom 75-serving donation -> match -> partial allocation -> volunteer -> NGO verify -> impact', () => {
    const db = getActiveDb('demo');
    const demoUsers = buildStoreFromDb(db, null).store.users;
    const providerUser = demoUsers.find((u) => u.role === 'provider')!;
    const ngoUser = demoUsers.find((u) => u.role === 'ngo')!;
    const volunteerUser = demoUsers.find((u) => u.role === 'volunteer')!;

    // Create a custom provider organisation
    const customOrgId = generateId();
    const now = new Date().toISOString();
    db.run(
      `INSERT INTO organisations (
        id, name, type, description, contact_name, contact_phone, contact_email,
        address, area, city, latitude, longitude, verified, accepted_categories_json,
        total_capacity_servings, available_capacity_servings, reliability_score, active,
        operating_hours, is_simulated, created_at, updated_at
      ) VALUES (?, ?, 'provider', ?, 'Chef Maya', '+91 80 5555 0000', 'maya@demo.local',
        '7th Cross, HSR Layout', 'HSR Layout', 'Bengaluru', 12.9116, 77.6389, 1, ?, 200, 200, 90, 1, '10:00-22:00', 1, ?, ?)`,
      [
        customOrgId,
        'HSR Spice Collective (Custom Demo)',
        'Custom provider created during E2E test',
        JSON.stringify(['prepared_meals']),
        now,
        now,
      ]
    );

    const customProviderUser = { ...providerUser, organisationId: customOrgId };

    // Create custom 75-serving donation with custom category and pickup instructions
    const deadline = new Date(Date.now() + 5 * 3600 * 1000).toISOString();
    const createRes = txCreateDonation(db, customProviderUser, {
      title: 'Custom Festival Puliyogare & Curd Rice',
      description: 'Freshly packed 75 servings in sealed food-grade containers.',
      foodCategory: 'prepared_meals',
      customCategory: 'Festive Meals',
      pickupInstructions: 'Call Chef Maya at gate 2',
      servingsAvailable: 75,
      preparedAt: now,
      pickupDeadline: deadline,
      storageType: 'hot_held',
      allergens: ['Dairy', 'Peanuts'],
      pickupAddress: '7th Cross, HSR Layout',
      area: 'HSR Layout',
      city: 'Bengaluru',
      latitude: 12.9116,
      longitude: 77.6389,
      urgency: 'high',
    });
    expect(createRes.ok).toBe(true);
    const donationId = createRes.donationId!;

    const createdDon = mapDbDonations(db).find((d) => d.id === donationId)!;
    expect(createdDon.customCategory).toBe('Festive Meals');
    expect(createdDon.pickupInstructions).toBe('Call Chef Maya at gate 2');
    expect(createdDon.servingsRemaining).toBe(75);

    // Evaluate Ripple Intelligence
    const recs = txEvaluateAndStoreMatches(db, donationId);
    const hopeMatch = recs.find((r) => r.organisationId === 'org-ngo-1')!;
    expect(hopeMatch.eligible).toBe(true);

    // NGO accepts partial allocation of 35 servings
    const allocRes = txAcceptAllocation(db, ngoUser, {
      donationId,
      ngoId: 'org-ngo-1',
      requestedServings: 35,
      matchScore: hopeMatch.breakdown.totalScore,
      matchReasons: hopeMatch.reasons,
    });
    expect(allocRes.ok).toBe(true);
    expect(mapDbDonations(db).find((d) => d.id === donationId)?.servingsRemaining).toBe(40);

    // Volunteer accepts, picks up, delivers; NGO verifies
    const col = buildStoreFromDb(db, volunteerUser).store.collections.find(
      (c) => c.allocationId === allocRes.allocationId
    )!;
    expect(
      txTransitionCollection(db, volunteerUser, {
        collectionId: col.id,
        nextStatus: 'accepted',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(db, volunteerUser, {
        collectionId: col.id,
        nextStatus: 'pickup_in_progress',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(db, volunteerUser, {
        collectionId: col.id,
        nextStatus: 'collected',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(db, volunteerUser, {
        collectionId: col.id,
        nextStatus: 'delivery_in_progress',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(db, volunteerUser, {
        collectionId: col.id,
        nextStatus: 'delivered',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(db, ngoUser, {
        collectionId: col.id,
        nextStatus: 'completed',
        measuredWeightKg: 14.5,
      }).ok
    ).toBe(true);

    // Verify impact incremented by 35 (85 baseline + 35 = 120)
    const impact = computeImpactSummary(buildStoreFromDb(db, providerUser).store);
    expect(impact.verifiedServings).toBe(120);
  });
});
