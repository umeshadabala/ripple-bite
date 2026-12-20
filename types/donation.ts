import type { FoodCategory } from './organisation';

export type StorageType = 'hot_held' | 'chilled' | 'ambient' | 'frozen';

export type DonationStatus =
  | 'published'
  | 'matching'
  | 'partially_allocated'
  | 'accepted'
  | 'collection_assigned'
  | 'collected'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'failed_delivery';

export type UrgencyLevel = 'critical' | 'high' | 'standard';

export interface Donation {
  id: string;
  providerOrganisationId: string;
  providerName: string;
  title: string;
  description: string;
  foodCategory: FoodCategory;
  customCategory?: string | null;
  pickupInstructions?: string;
  servingsAvailable: number;
  servingsRemaining: number;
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
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
}
