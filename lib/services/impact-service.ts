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
  const byDate = new Map<string, { listed: number; verified: number }>();

  for (const d of store.donations) {
    const day = d.createdAt.slice(0, 10);
    const cur = byDate.get(day) ?? { listed: 0, verified: 0 };
    cur.listed += d.servingsAvailable;
    byDate.set(day, cur);
  }

  for (const r of store.impactRecords) {
    if (r.verificationStatus !== 'verified') continue;
    const day = r.verifiedAt.slice(0, 10);
    const cur = byDate.get(day) ?? { listed: 0, verified: 0 };
    cur.verified += r.servingsDelivered;
    byDate.set(day, cur);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateLabel, vals]) => ({
      dateLabel,
      listedServings: vals.listed,
      verifiedServings: vals.verified,
    }));
}
