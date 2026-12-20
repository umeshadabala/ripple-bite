import type { Allocation, CollectionTask, StoreSchema } from '@/types';
import { isRecipientOrganisationType } from '@/types';
import { generateId, isDeadlineExpired } from '@/lib/utils/format';

export function listAllocations(
  store: StoreSchema,
  filter?: { donationId?: string; ngoId?: string }
): Allocation[] {
  return store.allocations
    .filter((a) => {
      if (filter?.donationId && a.donationId !== filter.donationId) return false;
      if (filter?.ngoId && a.ngoId !== filter.ngoId) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function acceptAllocation(
  store: StoreSchema,
  params: {
    donationId: string;
    ngoId: string;
    requestedServings: number;
    acceptedByUserId: string;
    matchScore: number;
    matchReasons: string[];
  }
): { ok: boolean; store: StoreSchema; allocation?: Allocation; error?: string } {
  const donation = store.donations.find((d) => d.id === params.donationId);
  const ngo = store.organisations.find(
    (o) => o.id === params.ngoId && isRecipientOrganisationType(o.type)
  );

  if (!donation || !ngo) {
    return { ok: false, store, error: 'Donation or recipient organisation not found.' };
  }

  if (!ngo.active || !ngo.verified) {
    return { ok: false, store, error: 'Recipient organisation must be active and verified.' };
  }

  if (donation.status === 'cancelled' || donation.status === 'expired') {
    return { ok: false, store, error: `Cannot allocate a ${donation.status} donation.` };
  }

  if (isDeadlineExpired(donation.pickupDeadline)) {
    return { ok: false, store, error: 'Pickup deadline for this donation has expired.' };
  }

  if (!Number.isInteger(params.requestedServings) || params.requestedServings <= 0) {
    return { ok: false, store, error: 'Requested servings must be a positive whole number.' };
  }

  const duplicateActive = store.allocations.some(
    (a) =>
      a.donationId === donation.id &&
      a.ngoId === ngo.id &&
      a.status !== 'declined' &&
      a.status !== 'cancelled' &&
      a.status !== 'failed'
  );
  if (duplicateActive) {
    return {
      ok: false,
      store,
      error: `${ngo.name} already has an active allocation for this donation.`,
    };
  }

  if (params.requestedServings > donation.servingsRemaining) {
    return {
      ok: false,
      store,
      error: `Only ${donation.servingsRemaining} servings remain available.`,
    };
  }

  if (params.requestedServings > ngo.availableCapacityServings) {
    return {
      ok: false,
      store,
      error: `${ngo.name} only has ${ngo.availableCapacityServings} servings of available capacity.`,
    };
  }

  const now = new Date().toISOString();
  const nextRemaining = donation.servingsRemaining - params.requestedServings;
  const nextDonationStatus =
    nextRemaining === 0 ? ('accepted' as const) : ('partially_allocated' as const);

  const allocation: Allocation = {
    id: generateId(),
    donationId: donation.id,
    donationTitle: donation.title,
    providerOrganisationId: donation.providerOrganisationId,
    ngoId: ngo.id,
    ngoName: ngo.name,
    allocatedServings: params.requestedServings,
    status: 'collection_assigned',
    matchScore: params.matchScore,
    matchReasons: params.matchReasons,
    acceptedByUserId: params.acceptedByUserId,
    acceptedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  const collection: CollectionTask = {
    id: generateId(),
    allocationId: allocation.id,
    donationId: donation.id,
    donationTitle: donation.title,
    providerName: donation.providerName,
    ngoId: ngo.id,
    ngoName: ngo.name,
    servingsCount: params.requestedServings,
    volunteerId: 'user-volunteer-1',
    volunteerName: 'Karthik Rao',
    collectionStatus: 'assigned',
    pickupAddress: `${donation.pickupAddress}, ${donation.city}`,
    pickupLat: donation.latitude,
    pickupLng: donation.longitude,
    deliveryAddress: `${ngo.address}, ${ngo.city}`,
    deliveryLat: ngo.latitude,
    deliveryLng: ngo.longitude,
    scheduledPickupAt: donation.pickupDeadline,
    actualPickupAt: null,
    actualDeliveryAt: null,
    pickupConfirmation: false,
    deliveryConfirmation: false,
    discrepancyReport: null,
    notes: '',
    createdAt: now,
    updatedAt: now,
  };

  const nextStore: StoreSchema = {
    ...store,
    donations: store.donations.map((d) =>
      d.id === donation.id
        ? {
            ...d,
            servingsRemaining: nextRemaining,
            status: nextDonationStatus,
            updatedAt: now,
          }
        : d
    ),
    organisations: store.organisations.map((o) =>
      o.id === ngo.id
        ? {
            ...o,
            availableCapacityServings: o.availableCapacityServings - params.requestedServings,
            updatedAt: now,
          }
        : o
    ),
    allocations: [allocation, ...store.allocations],
    collections: [collection, ...store.collections],
    notifications: [
      {
        id: generateId(),
        targetRoles: ['provider', 'ngo', 'volunteer', 'admin'],
        title: `${params.requestedServings} servings allocated to ${ngo.name}`,
        message: `${nextRemaining} servings remaining on "${donation.title}". Collection task assigned.`,
        type: 'allocation_accepted',
        read: false,
        linkHref: '/collections',
        createdAt: now,
      },
      ...store.notifications,
    ],
  };

  return { ok: true, store: nextStore, allocation };
}

export function declineAllocationRecommendation(
  store: StoreSchema,
  params: {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  }
): StoreSchema {
  const donation = store.donations.find((d) => d.id === params.donationId);
  const ngo = store.organisations.find((o) => o.id === params.ngoId);
  if (!donation || !ngo) return store;

  const now = new Date().toISOString();
  const declined: Allocation = {
    id: generateId(),
    donationId: donation.id,
    donationTitle: donation.title,
    providerOrganisationId: donation.providerOrganisationId,
    ngoId: ngo.id,
    ngoName: ngo.name,
    allocatedServings: 0,
    status: 'declined',
    matchScore: params.matchScore,
    matchReasons: [],
    acceptedByUserId: null,
    acceptedAt: null,
    declinedReason: params.reason ?? 'Declined by recipient organisation',
    createdAt: now,
    updatedAt: now,
  };

  return {
    ...store,
    allocations: [declined, ...store.allocations],
  };
}

export function cancelAllocation(
  store: StoreSchema,
  allocationId: string
): { ok: boolean; store: StoreSchema; error?: string } {
  const alloc = store.allocations.find((a) => a.id === allocationId);
  if (!alloc) return { ok: false, store, error: 'Allocation not found.' };

  if (
    alloc.status === 'collected' ||
    alloc.status === 'delivered' ||
    alloc.status === 'completed'
  ) {
    return {
      ok: false,
      store,
      error: 'Cannot cancel an allocation after food has been collected.',
    };
  }
  if (alloc.status === 'cancelled' || alloc.status === 'declined') {
    return { ok: false, store, error: 'Allocation is already closed.' };
  }

  const now = new Date().toISOString();

  return {
    ok: true,
    store: {
      ...store,
      allocations: store.allocations.map((a) =>
        a.id === allocationId ? { ...a, status: 'cancelled' as const, updatedAt: now } : a
      ),
      collections: store.collections.map((c) =>
        c.allocationId === allocationId
          ? { ...c, collectionStatus: 'cancelled' as const, updatedAt: now }
          : c
      ),
      donations: store.donations.map((d) => {
        if (d.id !== alloc.donationId) return d;
        const nextRemaining = Math.min(
          d.servingsAvailable,
          d.servingsRemaining + alloc.allocatedServings
        );
        const nextStatus =
          nextRemaining === d.servingsAvailable
            ? ('published' as const)
            : ('partially_allocated' as const);
        return {
          ...d,
          servingsRemaining: nextRemaining,
          status: d.status === 'cancelled' ? 'cancelled' : nextStatus,
          updatedAt: now,
        };
      }),
      organisations: store.organisations.map((o) =>
        o.id === alloc.ngoId
          ? {
              ...o,
              availableCapacityServings: Math.min(
                o.totalCapacityServings,
                o.availableCapacityServings + alloc.allocatedServings
              ),
              updatedAt: now,
            }
          : o
      ),
    },
  };
}
