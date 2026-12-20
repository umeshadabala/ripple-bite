import type { Allocation } from './allocation';
import type { CollectionTask } from './collection';
import type { Donation } from './donation';
import type { AppNotification } from './notification';
import type { Organisation } from './organisation';
import type { User } from './user';

export interface ImpactRecord {
  id: string;
  allocationId: string;
  donationId: string;
  donationTitle: string;
  providerOrganisationId: string;
  recipientOrganisationId: string;
  recipientOrganisationName: string;
  servingsDelivered: number;
  measuredWeightKg: number | null; // Optional; never invented
  verificationStatus: 'verified' | 'discrepancy';
  verifiedAt: string;
  verifiedByUserId: string;
}

export interface ImpactSummary {
  totalDonationsPublished: number;
  activeDonationsCount: number;
  listedServings: number;
  acceptedServings: number;
  collectedServings: number;
  deliveredServings: number;
  verifiedServings: number;
  measuredWeightKgTotal: number | null;
  activeRecipientOrgsCount: number;
  completedCollectionsCount: number;
  isSimulatedDemoData: true;
}

export interface DailyImpactPoint {
  dateLabel: string;
  listedServings: number;
  verifiedServings: number;
}

export interface StoreSchema {
  version: number;
  lastUpdatedAt: string;
  isSimulatedDemo: true;
  users: User[];
  organisations: Organisation[];
  donations: Donation[];
  allocations: Allocation[];
  collections: CollectionTask[];
  impactRecords: ImpactRecord[];
  notifications: AppNotification[];
}
