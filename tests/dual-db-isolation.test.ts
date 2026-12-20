import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { closeAllDbConnections } from '@/lib/db/client';
import { clearMigrationCache } from '@/db/migrate';
import { getActiveDb, buildStoreFromDb, mapDbDonations } from '@/lib/db/repository';
import { resetDemoDatabase } from '@/db/seed-demo';
import { createSessionRecord, getUserFromSignedSession } from '@/lib/auth/session';
import {
  txAcceptAllocation,
  txAuthenticateLiveUser,
  txCreateDonation,
  txEvaluateAndStoreMatches,
  txRegisterLiveUser,
  txTransitionCollection,
} from '@/lib/db/transactions';

const TEST_DIR = path.resolve(process.cwd(), 'data/test-isolation');
const DEMO_DB_PATH = path.join(TEST_DIR, 'demo.db');
const LIVE_DB_PATH = path.join(TEST_DIR, 'live.db');

describe('Dual-Database Architecture & Isolation Tests', () => {
  beforeEach(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    fs.mkdirSync(TEST_DIR, { recursive: true });

    process.env.RIPPLE_ENV = 'development';
    process.env.RIPPLE_DEV_TARGET = 'demo';
    process.env.DEMO_DATABASE_URL = `file:${DEMO_DB_PATH}`;
    process.env.LIVE_DATABASE_URL = `file:${LIVE_DB_PATH}`;
    process.env.AUTH_SESSION_SECRET = 'test-secret-key-for-isolation-suite';
  });

  afterAll(() => {
    closeAllDbConnections();
    clearMigrationCache();
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('isolates demo and live donations, prevents cross-DB sessions, and blocks live demo-reset', () => {
    const demoDb = getActiveDb('demo');
    const liveDb = getActiveDb('live');

    // Live DB must start empty (never seeded with demo data)
    expect(mapDbDonations(liveDb).length).toBe(0);
    expect(mapDbDonations(demoDb).length).toBeGreaterThanOrEqual(3);

    // Register a real live provider & NGO
    const liveProv = txRegisterLiveUser(liveDb, {
      name: 'Live Chef',
      email: 'chef@realrestaurant.org',
      password: 'StrongPassword123!',
      role: 'provider',
      organisationName: 'Real Kitchen',
    });
    expect(liveProv.ok).toBe(true);

    const liveAuth = txAuthenticateLiveUser(
      liveDb,
      'chef@realrestaurant.org',
      'StrongPassword123!'
    );
    expect(liveAuth.ok).toBe(true);

    const futureDeadline = new Date(Date.now() + 5 * 3600 * 1000).toISOString();

    // 1-3: Create demo donation -> exists in demo DB, NOT in live DB
    const demoUsers = buildStoreFromDb(demoDb, null).store.users;
    const demoProvider = demoUsers.find((u) => u.role === 'provider')!;
    const demoDonRes = txCreateDonation(demoDb, demoProvider, {
      title: 'Demo Isolation Batch',
      description: 'Simulated demo batch for isolation check.',
      foodCategory: 'prepared_meals',
      servingsAvailable: 50,
      preparedAt: new Date().toISOString(),
      pickupDeadline: futureDeadline,
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: 'Indiranagar',
      area: 'Indiranagar',
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.6412,
      urgency: 'high',
    });
    expect(demoDonRes.ok).toBe(true);
    expect(mapDbDonations(demoDb).some((d) => d.id === demoDonRes.donationId)).toBe(true);
    expect(mapDbDonations(liveDb).some((d) => d.id === demoDonRes.donationId)).toBe(false);

    // 4-6: Create live donation -> exists in live DB, NOT in demo DB
    const liveDonRes = txCreateDonation(liveDb, liveProv.user!, {
      title: 'Live Real Batch',
      description: 'Genuine surplus batch in live database.',
      foodCategory: 'prepared_meals',
      servingsAvailable: 75,
      preparedAt: new Date().toISOString(),
      pickupDeadline: futureDeadline,
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: 'MG Road',
      area: 'MG Road',
      city: 'Bengaluru',
      latitude: 12.9756,
      longitude: 77.6066,
      urgency: 'standard',
    });
    expect(liveDonRes.ok).toBe(true);
    expect(mapDbDonations(liveDb).some((d) => d.id === liveDonRes.donationId)).toBe(true);
    expect(mapDbDonations(demoDb).some((d) => d.id === liveDonRes.donationId)).toBe(false);

    // 7-9: Trigger demo reset -> demo DB resets, live DB remains unchanged
    resetDemoDatabase(demoDb);
    expect(mapDbDonations(demoDb).some((d) => d.id === demoDonRes.donationId)).toBe(false);
    expect(mapDbDonations(liveDb).some((d) => d.id === liveDonRes.donationId)).toBe(true);

    // 10-11: Attempt to access live records using a demo session cookie -> denied
    const demoSession = createSessionRecord(demoDb, demoProvider.id);
    const liveFromDemoCookie = getUserFromSignedSession(liveDb, demoSession.signedCookie);
    expect(liveFromDemoCookie).toBeNull();

    // 12-13: Attempt to execute demo reset against live DB -> blocked
    expect(() => resetDemoDatabase(liveDb)).toThrow(/SECURITY_ABORT/);
  });

  it('enforces ACID transactions for 120-serving multi-NGO allocations and full lifecycle in DB', () => {
    const demoDb = getActiveDb('demo');
    const demoUsers = buildStoreFromDb(demoDb, null).store.users;
    const demoNgo = demoUsers.find((u) => u.role === 'ngo')!;
    const demoVol = demoUsers.find((u) => u.role === 'volunteer')!;

    const recs = txEvaluateAndStoreMatches(demoDb, 'don-demo-120');
    expect(recs.filter((r) => r.eligible).length).toBe(3);

    const a1 = txAcceptAllocation(demoDb, demoNgo, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 50,
      matchScore: 90,
      matchReasons: ['Hope 50'],
    });
    expect(a1.ok).toBe(true);

    // Duplicate active allocation for same NGO rejected
    const dup = txAcceptAllocation(demoDb, demoNgo, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 10,
      matchScore: 90,
      matchReasons: ['Dup'],
    });
    expect(dup.ok).toBe(false);

    const a2 = txAcceptAllocation(demoDb, demoNgo, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-2',
      requestedServings: 40,
      matchScore: 86,
      matchReasons: ['Community 40'],
    });
    expect(a2.ok).toBe(true);

    const a3 = txAcceptAllocation(demoDb, demoNgo, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-3',
      requestedServings: 30,
      matchScore: 80,
      matchReasons: ['Helping 30'],
    });
    expect(a3.ok).toBe(true);

    const don = mapDbDonations(demoDb).find((d) => d.id === 'don-demo-120')!;
    expect(don.servingsRemaining).toBe(0);
    expect(don.status).toBe('accepted');

    // Progress collection to verified impact
    const col = buildStoreFromDb(demoDb, demoNgo).store.collections.find(
      (c) => c.allocationId === a1.allocationId
    )!;
    expect(
      txTransitionCollection(demoDb, demoVol, {
        collectionId: col.id,
        nextStatus: 'pickup_in_progress',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(demoDb, demoVol, {
        collectionId: col.id,
        nextStatus: 'collected',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(demoDb, demoVol, {
        collectionId: col.id,
        nextStatus: 'delivered',
      }).ok
    ).toBe(true);
    expect(
      txTransitionCollection(demoDb, demoNgo, {
        collectionId: col.id,
        nextStatus: 'completed',
      }).ok
    ).toBe(true);

    const impactCount = buildStoreFromDb(demoDb, demoNgo).store.impactRecords.length;
    expect(impactCount).toBe(3); // 2 prior + 1 newly verified
  });
});
