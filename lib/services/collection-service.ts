import type { CollectionStatus, CollectionTask, ImpactRecord, StoreSchema } from '@/types';
import { generateId } from '@/lib/utils/format';

export const VALID_COLLECTION_TRANSITIONS: Record<CollectionStatus, CollectionStatus[]> = {
  pending: ['assigned', 'cancelled'],
  assigned: ['accepted', 'pickup_in_progress', 'cancelled'],
  accepted: ['pickup_in_progress', 'cancelled'],
  pickup_in_progress: ['collected', 'failed', 'cancelled'],
  collected: ['delivery_in_progress', 'delivered', 'failed'],
  delivery_in_progress: ['delivered', 'failed'],
  delivered: ['completed', 'failed'],
  completed: [],
  failed: [],
  cancelled: [],
};

export function listCollections(store: StoreSchema): CollectionTask[] {
  return [...store.collections].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function transitionCollectionStatus(
  store: StoreSchema,
  params: {
    collectionId: string;
    nextStatus: CollectionStatus;
    actorUserId: string;
    notes?: string;
    measuredWeightKg?: number | null;
    discrepancyReport?: string | null;
  }
): { ok: boolean; store: StoreSchema; error?: string } {
  const target = store.collections.find((c) => c.id === params.collectionId);
  if (!target) {
    return { ok: false, store, error: 'Collection task not found.' };
  }

  const allowed = VALID_COLLECTION_TRANSITIONS[target.collectionStatus] ?? [];
  if (!allowed.includes(params.nextStatus)) {
    return {
      ok: false,
      store,
      error: `Invalid collection transition from "${target.collectionStatus}" to "${params.nextStatus}".`,
    };
  }

  if (params.nextStatus === 'collected' && target.pickupConfirmation) {
    return { ok: false, store, error: 'Pickup has already been confirmed.' };
  }

  if (params.nextStatus === 'completed' && target.deliveryConfirmation) {
    return { ok: false, store, error: 'Delivery verification has already been completed.' };
  }

  const now = new Date().toISOString();

  const updatedCollections = store.collections.map((c) => {
    if (c.id !== target.id) return c;
    return {
      ...c,
      collectionStatus: params.nextStatus,
      actualPickupAt:
        params.nextStatus === 'collected' && !c.actualPickupAt ? now : c.actualPickupAt,
      actualDeliveryAt:
        (params.nextStatus === 'delivered' || params.nextStatus === 'completed') &&
        !c.actualDeliveryAt
          ? now
          : c.actualDeliveryAt,
      pickupConfirmation:
        params.nextStatus === 'collected' ? true : c.pickupConfirmation,
      deliveryConfirmation:
        params.nextStatus === 'completed' ? true : c.deliveryConfirmation,
      discrepancyReport:
        params.discrepancyReport !== undefined
          ? params.discrepancyReport
          : c.discrepancyReport,
      notes: params.notes !== undefined ? params.notes : c.notes,
      updatedAt: now,
    };
  });

  const nextAllocations = store.allocations.map((a) => {
    if (a.id !== target.allocationId) return a;
    if (params.nextStatus === 'collected' || params.nextStatus === 'delivery_in_progress') {
      return { ...a, status: 'collected' as const, updatedAt: now };
    }
    if (params.nextStatus === 'delivered') {
      return { ...a, status: 'delivered' as const, updatedAt: now };
    }
    if (params.nextStatus === 'completed') {
      return { ...a, status: 'completed' as const, updatedAt: now };
    }
    if (params.nextStatus === 'failed') {
      return { ...a, status: 'failed' as const, updatedAt: now };
    }
    if (params.nextStatus === 'cancelled') {
      return { ...a, status: 'cancelled' as const, updatedAt: now };
    }
    return a;
  });

  const siblingCollections = updatedCollections.filter(
    (c) => c.donationId === target.donationId && c.collectionStatus !== 'cancelled'
  );
  const allCompleted =
    siblingCollections.length > 0 &&
    siblingCollections.every((c) => c.collectionStatus === 'completed');

  const nextDonations = store.donations.map((d) => {
    if (d.id !== target.donationId) return d;
    if (allCompleted && d.servingsRemaining === 0) {
      return { ...d, status: 'completed' as const, updatedAt: now };
    }
    if (params.nextStatus === 'delivered') {
      return { ...d, status: 'delivered' as const, updatedAt: now };
    }
    if (params.nextStatus === 'collected') {
      return { ...d, status: 'collected' as const, updatedAt: now };
    }
    if (params.nextStatus === 'failed') {
      return { ...d, status: 'failed_delivery' as const, updatedAt: now };
    }
    return d;
  });

  let nextImpactRecords = store.impactRecords;
  if (params.nextStatus === 'completed') {
    const alreadyHasImpact = store.impactRecords.some(
      (r) => r.allocationId === target.allocationId
    );
    if (!alreadyHasImpact) {
      const donation = store.donations.find((d) => d.id === target.donationId);
      const record: ImpactRecord = {
        id: generateId(),
        allocationId: target.allocationId,
        donationId: target.donationId,
        donationTitle: target.donationTitle,
        providerOrganisationId: donation?.providerOrganisationId ?? 'org-provider-1',
        recipientOrganisationId: target.ngoId,
        recipientOrganisationName: target.ngoName,
        servingsDelivered: target.servingsCount,
        measuredWeightKg:
          params.measuredWeightKg !== undefined ? params.measuredWeightKg : null,
        verificationStatus: params.discrepancyReport ? 'discrepancy' : 'verified',
        verifiedAt: now,
        verifiedByUserId: params.actorUserId,
      };
      nextImpactRecords = [record, ...store.impactRecords];
    }
  }

  const notifType =
    params.nextStatus === 'collected'
      ? 'pickup_confirmed'
      : params.nextStatus === 'completed' || params.nextStatus === 'delivered'
      ? 'delivery_confirmed'
      : params.nextStatus === 'failed'
      ? 'collection_failed'
      : 'collection_assigned';

  return {
    ok: true,
    store: {
      ...store,
      collections: updatedCollections,
      allocations: nextAllocations,
      donations: nextDonations,
      impactRecords: nextImpactRecords,
      notifications: [
        {
          id: generateId(),
          targetRoles: ['provider', 'ngo', 'volunteer', 'admin'],
          title:
            params.nextStatus === 'completed'
              ? `Delivery verified (${target.servingsCount} servings)`
              : `Collection ${params.nextStatus.replaceAll('_', ' ')}`,
          message: `${target.ngoName} — ${target.donationTitle}`,
          type: notifType,
          read: false,
          linkHref: params.nextStatus === 'completed' ? '/impact' : '/collections',
          createdAt: now,
        },
        ...store.notifications,
      ],
    },
  };
}
