import { describe, expect, it } from 'vitest';
import { createSeedStore } from '@/lib/data/seed';
import { acceptAllocation } from '@/lib/services/allocation-service';
import { transitionCollectionStatus } from '@/lib/services/collection-service';
import { computeImpactSummary } from '@/lib/services/impact-service';

describe('Collection, Delivery Verification, and Impact workflow', () => {
  it('completes full lifecycle from allocation to verified impact and blocks invalid transitions', () => {
    let store = createSeedStore();
    const baselineImpact = computeImpactSummary(store);
    expect(baselineImpact.verifiedServings).toBe(85);

    const alloc = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 50,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 90,
      matchReasons: ['Test'],
    });
    expect(alloc.ok).toBe(true);
    store = alloc.store;

    const task = store.collections.find((c) => c.allocationId === alloc.allocation!.id)!;
    expect(task.collectionStatus).toBe('assigned');

    // Invalid jump: assigned -> completed should fail
    const badJump = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'completed',
      actorUserId: 'user-ngo-1',
    });
    expect(badJump.ok).toBe(false);

    // Valid progression: assigned -> pickup_in_progress -> collected -> delivery_in_progress -> delivered -> completed
    store = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'pickup_in_progress',
      actorUserId: 'user-volunteer-1',
    }).store;

    store = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'collected',
      actorUserId: 'user-volunteer-1',
    }).store;

    // Duplicate pickup confirmation blocked
    const dupPickup = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'collected',
      actorUserId: 'user-volunteer-1',
    });
    expect(dupPickup.ok).toBe(false);

    store = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'delivery_in_progress',
      actorUserId: 'user-volunteer-1',
    }).store;

    store = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'delivered',
      actorUserId: 'user-volunteer-1',
    }).store;

    // Before verification, verifiedServings must still be 85
    expect(computeImpactSummary(store).verifiedServings).toBe(85);

    const verified = transitionCollectionStatus(store, {
      collectionId: task.id,
      nextStatus: 'completed',
      actorUserId: 'user-ngo-1',
      measuredWeightKg: null,
    });
    expect(verified.ok).toBe(true);
    store = verified.store;

    const updatedImpact = computeImpactSummary(store);
    expect(updatedImpact.verifiedServings).toBe(135);
    // Optional weight was not measured for the new record, so total stays 34 kg from baseline
    expect(updatedImpact.measuredWeightKgTotal).toBe(34);
  });
});
