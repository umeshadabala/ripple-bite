import type { Donation, Organisation } from '@/types';
import { isRecipientOrganisationType } from '@/types';
import { haversineDistanceKm, isDeadlineExpired } from '@/lib/utils/format';

export interface EligibilityResult {
  eligible: boolean;
  distanceKm: number | null;
  reason?: string;
}

const MAX_MATCH_DISTANCE_KM = 25;

export function evaluateOrganisationEligibility(
  donation: Donation,
  org: Organisation,
  now = Date.now()
): EligibilityResult {
  const hasCoords =
    donation.latitude !== null &&
    donation.longitude !== null &&
    org.latitude !== null &&
    org.longitude !== null;

  const distanceKm = hasCoords
    ? haversineDistanceKm(
        donation.latitude as number,
        donation.longitude as number,
        org.latitude as number,
        org.longitude as number
      )
    : null;

  if (!isRecipientOrganisationType(org.type)) {
    return {
      eligible: false,
      distanceKm,
      reason: 'Organisation is not a recipient NGO, community kitchen, or shelter.',
    };
  }

  if (!org.active) {
    return { eligible: false, distanceKm, reason: 'Organisation is currently inactive.' };
  }

  if (!org.verified) {
    return {
      eligible: false,
      distanceKm,
      reason: 'Organisation has not completed verification checks.',
    };
  }

  if (donation.status === 'cancelled' || donation.status === 'expired') {
    return {
      eligible: false,
      distanceKm,
      reason: `Donation is ${donation.status} and cannot be matched.`,
    };
  }

  if (isDeadlineExpired(donation.pickupDeadline, now)) {
    return {
      eligible: false,
      distanceKm,
      reason: 'Pickup deadline has already passed.',
    };
  }

  if (donation.servingsRemaining <= 0) {
    return {
      eligible: false,
      distanceKm,
      reason: 'Donation has no remaining unallocated servings.',
    };
  }

  if (org.availableCapacityServings <= 0) {
    return {
      eligible: false,
      distanceKm,
      reason: 'No available serving capacity.',
    };
  }

  if (!org.acceptedCategories.includes(donation.foodCategory)) {
    return {
      eligible: false,
      distanceKm,
      reason: `Does not accept ${donation.foodCategory.replace('_', ' ')} donations.`,
    };
  }

  if (distanceKm !== null && distanceKm > MAX_MATCH_DISTANCE_KM) {
    return {
      eligible: false,
      distanceKm,
      reason: `Exceeds ${MAX_MATCH_DISTANCE_KM} km approximate straight-line recovery radius (~${distanceKm} km).`,
    };
  }

  return { eligible: true, distanceKm };
}
