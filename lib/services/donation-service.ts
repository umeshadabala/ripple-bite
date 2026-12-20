import type {
  Donation,
  DonationStatus,
  FoodCategory,
  Organisation,
  StorageType,
  StoreSchema,
  UrgencyLevel,
} from '@/types';
import { generateId, isDeadlineExpired } from '@/lib/utils/format';

export interface DonationFilter {
  status?: DonationStatus | 'all';
  category?: FoodCategory | 'all';
  providerOrganisationId?: string;
  search?: string;
  sortBy?: 'newest' | 'deadline_asc' | 'servings_desc';
  availableOnly?: boolean;
}

export interface CreateDonationInput {
  title: string;
  description: string;
  foodCategory: FoodCategory;
  customCategory?: string | null;
  pickupInstructions?: string;
  servingsAvailable: number;
  preparedAt: string;
  pickupDeadline: string;
  storageType: StorageType;
  allergens: string[];
  pickupAddress: string;
  area: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  urgency: UrgencyLevel;
}

export interface EditDonationInput {
  title: string;
  description: string;
  servingsAvailable: number;
  pickupDeadline: string;
  storageType: StorageType;
  allergens: string[];
  pickupAddress: string;
  urgency: UrgencyLevel;
}

export function syncExpiredDonations(
  store: StoreSchema,
  now = Date.now()
): StoreSchema {
  let changed = false;
  const nowIso = new Date(now).toISOString();

  const donations = store.donations.map((d) => {
    const canExpire =
      d.status === 'published' ||
      d.status === 'matching' ||
      d.status === 'partially_allocated';
    if (canExpire && isDeadlineExpired(d.pickupDeadline, now)) {
      changed = true;
      return { ...d, status: 'expired' as const, updatedAt: nowIso };
    }
    return d;
  });

  return changed ? { ...store, donations } : store;
}

export function listDonations(store: StoreSchema, filter?: DonationFilter): Donation[] {
  const filtered = store.donations.filter((d) => {
    if (filter?.availableOnly) {
      const open =
        (d.status === 'published' ||
          d.status === 'matching' ||
          d.status === 'partially_allocated') &&
        d.servingsRemaining > 0 &&
        !isDeadlineExpired(d.pickupDeadline);
      if (!open) return false;
    }
    if (filter?.status && filter.status !== 'all' && d.status !== filter.status) {
      return false;
    }
    if (filter?.category && filter.category !== 'all' && d.foodCategory !== filter.category) {
      return false;
    }
    if (
      filter?.providerOrganisationId &&
      d.providerOrganisationId !== filter.providerOrganisationId
    ) {
      return false;
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      const hit =
        d.title.toLowerCase().includes(q) ||
        d.providerName.toLowerCase().includes(q) ||
        d.area.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const sortBy = filter?.sortBy ?? 'newest';
  return filtered.sort((a, b) => {
    if (sortBy === 'deadline_asc') {
      return new Date(a.pickupDeadline).getTime() - new Date(b.pickupDeadline).getTime();
    }
    if (sortBy === 'servings_desc') {
      return b.servingsRemaining - a.servingsRemaining;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function getDonationById(store: StoreSchema, id: string): Donation | null {
  return store.donations.find((d) => d.id === id) ?? null;
}

export function createDonation(
  store: StoreSchema,
  provider: Organisation,
  input: CreateDonationInput
): { ok: boolean; store: StoreSchema; donation?: Donation; error?: string } {
  if (input.servingsAvailable <= 0 || !Number.isInteger(input.servingsAvailable)) {
    return { ok: false, store, error: 'Servings available must be a positive whole number.' };
  }
  if (isDeadlineExpired(input.pickupDeadline)) {
    return { ok: false, store, error: 'Pickup deadline must be in the future.' };
  }

  const now = new Date().toISOString();
  const donation: Donation = {
    id: generateId(),
    providerOrganisationId: provider.id,
    providerName: provider.name,
    title: input.title,
    description: input.description,
    foodCategory: input.foodCategory,
    servingsAvailable: input.servingsAvailable,
    servingsRemaining: input.servingsAvailable,
    preparedAt: input.preparedAt,
    pickupDeadline: input.pickupDeadline,
    storageType: input.storageType,
    allergens: input.allergens,
    pickupAddress: input.pickupAddress,
    area: input.area,
    city: input.city,
    latitude: input.latitude,
    longitude: input.longitude,
    urgency: input.urgency,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  };

  const nextStore: StoreSchema = {
    ...store,
    donations: [donation, ...store.donations],
    notifications: [
      {
        id: generateId(),
        targetRoles: ['provider', 'ngo', 'admin'],
        title: `${donation.servingsAvailable}-serving donation published`,
        message: `${provider.name} published "${donation.title}".`,
        type: 'donation_published',
        read: false,
        linkHref: '/matches',
        createdAt: now,
      },
      ...store.notifications,
    ],
  };

  return { ok: true, store: nextStore, donation };
}

export function editDonation(
  store: StoreSchema,
  donationId: string,
  input: EditDonationInput
): { ok: boolean; store: StoreSchema; error?: string } {
  const existing = store.donations.find((d) => d.id === donationId);
  if (!existing) {
    return { ok: false, store, error: 'Donation not found.' };
  }
  if (
    existing.status === 'cancelled' ||
    existing.status === 'completed' ||
    existing.status === 'delivered' ||
    existing.status === 'expired'
  ) {
    return {
      ok: false,
      store,
      error: `Cannot edit a donation in "${existing.status}" status.`,
    };
  }

  const alreadyAllocated = existing.servingsAvailable - existing.servingsRemaining;
  if (input.servingsAvailable < alreadyAllocated) {
    return {
      ok: false,
      store,
      error: `${alreadyAllocated} servings are already allocated; total cannot be lower.`,
    };
  }

  const now = new Date().toISOString();
  const nextRemaining = input.servingsAvailable - alreadyAllocated;
  const nextStatus: DonationStatus =
    nextRemaining === 0 && alreadyAllocated > 0
      ? 'accepted'
      : alreadyAllocated > 0
      ? 'partially_allocated'
      : existing.status;

  return {
    ok: true,
    store: {
      ...store,
      donations: store.donations.map((d) =>
        d.id === donationId
          ? {
              ...d,
              ...input,
              servingsRemaining: nextRemaining,
              status: nextStatus,
              updatedAt: now,
            }
          : d
      ),
    },
  };
}

export function cancelDonation(
  store: StoreSchema,
  donationId: string
): { ok: boolean; store: StoreSchema; error?: string } {
  const existing = store.donations.find((d) => d.id === donationId);
  if (!existing) {
    return { ok: false, store, error: 'Donation not found.' };
  }
  if (
    existing.status === 'collected' ||
    existing.status === 'delivered' ||
    existing.status === 'completed'
  ) {
    return {
      ok: false,
      store,
      error: 'Cannot cancel a donation that has already been collected or delivered.',
    };
  }
  if (existing.status === 'cancelled') {
    return { ok: false, store, error: 'Donation is already cancelled.' };
  }

  const now = new Date().toISOString();

  // Restore NGO capacity for active allocations on this donation
  const activeAllocs = store.allocations.filter(
    (a) =>
      a.donationId === donationId &&
      (a.status === 'accepted' || a.status === 'collection_assigned')
  );
  const capacityRestoreByNgo = new Map<string, number>();
  for (const alloc of activeAllocs) {
    capacityRestoreByNgo.set(
      alloc.ngoId,
      (capacityRestoreByNgo.get(alloc.ngoId) ?? 0) + alloc.allocatedServings
    );
  }

  return {
    ok: true,
    store: {
      ...store,
      donations: store.donations.map((d) =>
        d.id === donationId
          ? { ...d, status: 'cancelled' as const, servingsRemaining: 0, updatedAt: now }
          : d
      ),
      allocations: store.allocations.map((a) =>
        a.donationId === donationId &&
        (a.status === 'accepted' || a.status === 'collection_assigned')
          ? { ...a, status: 'cancelled' as const, updatedAt: now }
          : a
      ),
      collections: store.collections.map((c) =>
        c.donationId === donationId &&
        c.collectionStatus !== 'collected' &&
        c.collectionStatus !== 'delivered' &&
        c.collectionStatus !== 'completed'
          ? { ...c, collectionStatus: 'cancelled' as const, updatedAt: now }
          : c
      ),
      organisations: store.organisations.map((o) => {
        const restore = capacityRestoreByNgo.get(o.id);
        if (!restore) return o;
        return {
          ...o,
          availableCapacityServings: Math.min(
            o.totalCapacityServings,
            o.availableCapacityServings + restore
          ),
          updatedAt: now,
        };
      }),
    },
  };
}
