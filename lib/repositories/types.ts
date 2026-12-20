import type {
  CollectionStatus,
  MatchRecommendation,
  StoreSchema,
  User,
} from '@/types';
import type { CreateDonationInput, EditDonationInput } from '@/lib/services/donation-service';
import type { CreateOrganisationInput } from '@/lib/services/organisation-service';

export interface ActivityLogInput {
  actorProfileId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

export interface IRippleRepository {
  readonly dataMode: 'sqlite' | 'supabase';
  getBootstrap(authUser: User | null): Promise<{
    environmentMode: 'demo' | 'live';
    dataMode: 'sqlite' | 'supabase';
    appEnv: string;
    store: StoreSchema;
  }>;
  createDonation(
    user: User,
    input: CreateDonationInput
  ): Promise<{ ok: boolean; donationId?: string; error?: string }>;
  editDonation(
    user: User,
    donationId: string,
    input: EditDonationInput
  ): Promise<{ ok: boolean; error?: string }>;
  cancelDonation(user: User, donationId: string): Promise<{ ok: boolean; error?: string }>;
  evaluateMatches(donationId: string): Promise<MatchRecommendation[]>;
  acceptAllocation(
    user: User,
    params: {
      donationId: string;
      ngoId: string;
      requestedServings: number;
      matchScore: number;
      matchReasons: string[];
    }
  ): Promise<{ ok: boolean; allocationId?: string; error?: string }>;
  declineAllocation(params: {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  }): Promise<{ ok: boolean; error?: string }>;
  cancelAllocation(user: User, allocationId: string): Promise<{ ok: boolean; error?: string }>;
  transitionCollection(
    user: User,
    params: {
      collectionId: string;
      nextStatus: CollectionStatus;
      notes?: string;
      measuredWeightKg?: number | null;
      discrepancyReport?: string | null;
    }
  ): Promise<{ ok: boolean; error?: string }>;
  createOrganisation(
    user: User,
    input: CreateOrganisationInput
  ): Promise<{ ok: boolean; id?: string; error?: string }>;
  toggleOrganisationFlag(
    user: User,
    orgId: string,
    action: 'toggle_active' | 'toggle_verified'
  ): Promise<{ ok: boolean; error?: string }>;
  markNotificationsRead(params: { notificationId?: string; all?: boolean }): Promise<void>;
  logActivity(entry: ActivityLogInput): Promise<void>;
  resetDemoData(user: User): Promise<{ ok: boolean; error?: string }>;
}
