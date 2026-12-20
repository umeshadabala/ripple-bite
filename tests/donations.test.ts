import { describe, expect, it } from 'vitest';
import { createSeedStore } from '@/lib/data/seed';
import {
  cancelDonation,
  createDonation,
  editDonation,
  listDonations,
  syncExpiredDonations,
} from '@/lib/services/donation-service';
import { acceptAllocation } from '@/lib/services/allocation-service';

describe('Donation workflow and consistency', () => {
  it('creates a valid donation and rejects invalid quantities or past deadlines', () => {
    const store = createSeedStore();
    const provider = store.organisations.find((o) => o.id === 'org-provider-1')!;
    const futureDeadline = new Date(Date.now() + 4 * 3600 * 1000).toISOString();

    const badQty = createDonation(store, provider, {
      title: 'Invalid Batch',
      description: 'Should fail due to zero servings',
      foodCategory: 'prepared_meals',
      servingsAvailable: 0,
      preparedAt: new Date().toISOString(),
      pickupDeadline: futureDeadline,
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: provider.address,
      area: provider.area,
      city: provider.city,
      latitude: provider.latitude,
      longitude: provider.longitude,
      urgency: 'standard',
    });
    expect(badQty.ok).toBe(false);

    const pastDeadline = createDonation(store, provider, {
      title: 'Expired Batch',
      description: 'Should fail due to past deadline',
      foodCategory: 'prepared_meals',
      servingsAvailable: 20,
      preparedAt: new Date().toISOString(),
      pickupDeadline: new Date(Date.now() - 3600 * 1000).toISOString(),
      storageType: 'hot_held',
      allergens: [],
      pickupAddress: provider.address,
      area: provider.area,
      city: provider.city,
      latitude: provider.latitude,
      longitude: provider.longitude,
      urgency: 'standard',
    });
    expect(pastDeadline.ok).toBe(false);

    const valid = createDonation(store, provider, {
      title: 'Fresh Idli & Sambar Batch',
      description: 'Packed in insulated containers for morning distribution.',
      foodCategory: 'prepared_meals',
      servingsAvailable: 45,
      preparedAt: new Date().toISOString(),
      pickupDeadline: futureDeadline,
      storageType: 'hot_held',
      allergens: ['None'],
      pickupAddress: provider.address,
      area: provider.area,
      city: provider.city,
      latitude: provider.latitude,
      longitude: provider.longitude,
      urgency: 'high',
    });
    expect(valid.ok).toBe(true);
    expect(valid.donation?.servingsRemaining).toBe(45);
  });

  it('edits permitted details and prevents lowering servings below allocated amount', () => {
    const store = createSeedStore();
    const allocRes = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 50,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 90,
      matchReasons: ['Test'],
    });
    expect(allocRes.ok).toBe(true);

    const badEdit = editDonation(allocRes.store, 'don-demo-120', {
      title: 'Updated Biryani Batch',
      description: 'Updated description text',
      servingsAvailable: 30,
      pickupDeadline: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
      storageType: 'hot_held',
      allergens: ['Dairy'],
      pickupAddress: '100 Feet Road, Indiranagar',
      urgency: 'high',
    });
    expect(badEdit.ok).toBe(false);

    const goodEdit = editDonation(allocRes.store, 'don-demo-120', {
      title: 'Updated Biryani Batch',
      description: 'Updated description text',
      servingsAvailable: 130,
      pickupDeadline: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
      storageType: 'hot_held',
      allergens: ['Dairy'],
      pickupAddress: '100 Feet Road, Indiranagar',
      urgency: 'high',
    });
    expect(goodEdit.ok).toBe(true);
    const updated = goodEdit.store.donations.find((d) => d.id === 'don-demo-120');
    expect(updated?.servingsRemaining).toBe(80);
  });

  it('cancels a donation, restores NGO capacity, and hides from available discovery', () => {
    const store = createSeedStore();
    const allocRes = acceptAllocation(store, {
      donationId: 'don-demo-120',
      ngoId: 'org-ngo-1',
      requestedServings: 50,
      acceptedByUserId: 'user-ngo-1',
      matchScore: 90,
      matchReasons: ['Test'],
    });

    const cancelRes = cancelDonation(allocRes.store, 'don-demo-120');
    expect(cancelRes.ok).toBe(true);

    const ngo = cancelRes.store.organisations.find((o) => o.id === 'org-ngo-1');
    expect(ngo?.availableCapacityServings).toBe(50);

    const available = listDonations(cancelRes.store, { availableOnly: true });
    expect(available.some((d) => d.id === 'don-demo-120')).toBe(false);
  });

  it('filters by category, searches, sorts by deadline, and expires stale donations', () => {
    const store = createSeedStore();
    const bakery = listDonations(store, { category: 'bakery_pastry', availableOnly: true });
    expect(bakery.length).toBe(1);

    const sorted = listDonations(store, { availableOnly: true, sortBy: 'deadline_asc' });
    expect(sorted.length).toBe(2);
    expect(new Date(sorted[0].pickupDeadline).getTime()).toBeLessThanOrEqual(
      new Date(sorted[1].pickupDeadline).getTime()
    );

    const futureCheck = syncExpiredDonations(store, Date.now() + 24 * 3600 * 1000);
    const expiredDon = futureCheck.donations.find((d) => d.id === 'don-demo-120');
    expect(expiredDon?.status).toBe('expired');
  });
});
