import type {
  AllocationStatus,
  CollectionStatus,
  DonationStatus,
  FoodCategory,
  OrganisationType,
  StorageType,
  UrgencyLevel,
} from '@/types';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'rb-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const ORGANISATION_TYPE_LABELS: Record<OrganisationType, string> = {
  provider: 'Food Provider',
  ngo: 'NGO',
  community_kitchen: 'Community Kitchen',
  shelter: 'Shelter',
};

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  prepared_meals: 'Prepared Meals',
  bakery_pastry: 'Bakery & Pastry',
  fresh_produce: 'Fresh Produce',
  dairy_chilled: 'Dairy & Chilled',
  packaged_dry: 'Packaged & Dry',
};

export const STORAGE_TYPE_LABELS: Record<StorageType, string> = {
  hot_held: 'Hot-Held (> 60°C)',
  chilled: 'Chilled (2–5°C)',
  ambient: 'Ambient / Room Temp',
  frozen: 'Frozen (< -18°C)',
};

export const DONATION_STATUS_LABELS: Record<DonationStatus, string> = {
  published: 'Published',
  matching: 'Matching',
  partially_allocated: 'Partially Allocated',
  accepted: 'Accepted',
  collection_assigned: 'Collection Assigned',
  collected: 'Collected',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Expired',
  failed_delivery: 'Failed Delivery',
};

export const ALLOCATION_STATUS_LABELS: Record<AllocationStatus, string> = {
  recommended: 'Recommended',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  collection_assigned: 'Collection Assigned',
  collected: 'Collected',
  delivered: 'Delivered',
  completed: 'Completed',
  failed: 'Failed',
};

export const COLLECTION_STATUS_LABELS: Record<CollectionStatus, string> = {
  pending: 'Pending',
  assigned: 'Assigned',
  accepted: 'Accepted by Volunteer',
  pickup_in_progress: 'Pickup in Progress',
  collected: 'Collected',
  delivery_in_progress: 'Delivery in Progress',
  delivered: 'Delivered',
  completed: 'Completed & Verified',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  critical: 'Critical (< 2 hrs)',
  high: 'High (2–4 hrs)',
  standard: 'Standard (4+ hrs)',
};

export function formatShortDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function isDeadlineExpired(pickupDeadlineIso: string, now = Date.now()): boolean {
  const ts = new Date(pickupDeadlineIso).getTime();
  if (Number.isNaN(ts)) return false;
  return ts <= now;
}
