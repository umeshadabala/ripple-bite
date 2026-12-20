import { describe, expect, it } from 'vitest';
import { createSeedStore } from '@/lib/data/seed';
import { getMatchRecommendationsForDonation } from '@/lib/services/matching-service';
import { acceptAllocation, cancelAllocation } from '@/lib/services/allocation-service';

describe('Ripple Intelligence and Allocation Engine', () => {
  it('filters ineligible organisations and ranks eligible NGOs deterministically', () => {
    const store = createSeedStore();
    const donation = store.donations.find((d) => d.id === 'don-demo-120')!;
    const recs = getMatchRecommendationsForDonation(store, donation);

    const eligible = recs.filter((r) => r.eligible);
    const ineligible = recs.filter((r) => !r.eligible);

    // Hope Foundation, Community Kitchen, Helping Hands are eligible; Namma Shelter (bakery/dry only) is filtered out
    expect(eligible.length).toBe(3);
    expect(ineligible.length).toBe(1);
    expect(ineligible[0].organisationId).toBe('org-ngo-4');

    // Verify weighted formula 0.25D + 0.25C + 0.20F + 0.20U + 0.10R
    for (const rec of eligible) {
      const b = rec.breakdown;
      const expected = Math.round(
        b.distanceScore * 0.25 +
          b.capacityScore * 0.25 +
          b.compatibilityScore * 0.2 +
          b.urgencyScore * 0.2 +
          b.reliabilityScore * 0.1
      );
      expect(b.totalScore).toBe(expected);
      expect(rec.isApproximateDistance).toBe(true);
    }
  });

  it('allocates 120 servings across Hope (50), Community Kitchen (40), and Helping Hands (30)', () => {
    let store = createSeedStore();

    const r1 = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 50,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 90,
      matchReasons: ['Capacity 50'],
    });
    expect(r1.ok).toBe(true);
    store = r1.store;
    expect(store.donations.find((d) => d.id === 'don-demo-120')?.servingsRemaining).toBe(70);

    // Duplicate allocation for same NGO should be rejected
    const dup = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 10,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 90,
      matchReasons: ['Dup'],
    });
    expect(dup.ok).toBe(false);

    const r2 = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-2',
      requestedServings: 40,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 86,
      matchReasons: ['Capacity 40'],
    });
    expect(r2.ok).toBe(true);
    store = r2.store;
    expect(store.donations.find((d) => d.id === 'don-demo-120')?.servingsRemaining).toBe(30);

    // Over-allocation (> 30 remaining) must be rejected
    const over = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-3',
      requestedServings: 35,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 80,
      matchReasons: ['Over'],
    });
    expect(over.ok).toBe(false);

    const r3 = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-3',
      requestedServings: 30,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 80,
      matchReasons: ['Capacity 30'],
    });
    expect(r3.ok).toBe(true);
    store = r3.store;

    const finalDon = store.donations.find((d) => d.id === 'don-demo-120');
    expect(finalDon?.servingsRemaining).toBe(0);
    expect(finalDon?.status).toBe('accepted');

    // Cancelling one allocation restores remaining servings and NGO capacity
    const cancelRes = cancelAllocation(store, r3.allocation!.id);
    expect(cancelRes.ok).toBe(true);
    expect(
      cancelRes.store.donations.find((d) => d.id === 'don-demo-120')?.servingsRemaining
    ).toBe(30);
    expect(
      cancelRes.store.organisations.find((o) => o.id === 'org-ngo-3')
        ?.availableCapacityServings
    ).toBe(30);
  });
});
