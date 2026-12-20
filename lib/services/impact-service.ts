import type { DailyImpactPoint, ImpactSummary, StoreSchema } from '@/types';
import { isRecipientOrganisationType } from '@/types';

export function computeImpactSummary(store: StoreSchema): ImpactSummary {
  const totalDonationsPublished = store.donations.length;
  const activeDonationsCount = store.donations.filter(
    (d) =>
      d.status === 'published' ||
      d.status === 'matching' ||
      d.status === 'partially_allocated' ||
      d.status === 'accepted' ||
      d.status === 'collection_assigned' ||
      d.status === 'collected'
  ).length;

  const listedServings = store.donations.reduce(
    (sum, d) => sum + d.servingsAvailable,
    0
  );

  const acceptedServings = store.allocations
    .filter((a) => a.status !== 'declined' && a.status !== 'cancelled' && a.status !== 'failed')
    .reduce((sum, a) => sum + a.allocatedServings, 0);

  const collectedServings = store.collections
    .filter(
      (c) =>
        c.collectionStatus === 'collected' ||
        c.collectionStatus === 'delivery_in_progress' ||
        c.collectionStatus === 'delivered' ||
        c.collectionStatus === 'completed'
    )
    .reduce((sum, c) => sum + c.servingsCount, 0);

  const deliveredServings = store.collections
    .filter(
      (c) => c.collectionStatus === 'delivered' || c.collectionStatus === 'completed'
    )
    .reduce((sum, c) => sum + c.servingsCount, 0);

  const verifiedRecords = store.impactRecords.filter(
    (r) => r.verificationStatus === 'verified'
  );
  const verifiedServings = verifiedRecords.reduce(
    (sum, r) => sum + r.servingsDelivered,
    0
  );

  const measuredEntries = verifiedRecords.filter((r) => r.measuredWeightKg !== null);
  const measuredWeightKgTotal =
    measuredEntries.length > 0
      ? Math.round(
          measuredEntries.reduce((sum, r) => sum + (r.measuredWeightKg ?? 0), 0) * 10
        ) / 10
      : null;

  const activeRecipientOrgsCount = store.organisations.filter(
    (o) => isRecipientOrganisationType(o.type) && o.active
  ).length;

  const completedCollectionsCount = store.collections.filter(
    (c) => c.collectionStatus === 'completed'
  ).length;

  return {
    totalDonationsPublished,
    activeDonationsCount,
    listedServings,
    acceptedServings,
    collectedServings,
    deliveredServings,
    verifiedServings,
    measuredWeightKgTotal,
    activeRecipientOrgsCount,
    completedCollectionsCount,
    isSimulatedDemoData: true,
  };
}

export function getImpactTrendPoints(store: StoreSchema): DailyImpactPoint[] {
  const summary = computeImpactSummary(store);
  return [
    {
      dateLabel: 'Prior Cycle (Demo)',
      listedServings: 85,
      verifiedServings: 85,
    },
    {
      dateLabel: 'Current Cycle (Live)',
      listedServings: Math.max(0, summary.listedServings - 85),
      verifiedServings: Math.max(0, summary.verifiedServings - 85),
    },
  ];
}
