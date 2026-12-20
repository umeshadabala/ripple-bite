import type { Donation, MatchScoreBreakdown, Organisation } from '@/types';
import { FOOD_CATEGORY_LABELS, formatShortDateTime } from '@/lib/utils/format';

export function buildMatchReasons(
  donation: Donation,
  ngo: Organisation,
  distanceKm: number | null,
  breakdown: MatchScoreBreakdown,
  suggestedServings: number
): string[] {
  const reasons: string[] = [];

  if (distanceKm !== null) {
    reasons.push(
      `~${distanceKm} km straight-line distance from ${donation.area} to ${ngo.area} (approx.; no live road routing)`
    );
  } else {
    reasons.push(
      `Coordinates unavailable for exact distance; matched within ${ngo.city} service area`
    );
  }

  reasons.push(
    `Can absorb ${suggestedServings} of ${donation.servingsRemaining} remaining servings (${ngo.availableCapacityServings} available capacity)`
  );

  reasons.push(
    `Compatible with ${FOOD_CATEGORY_LABELS[donation.foodCategory]} and ${breakdown.reliabilityScore}% demo reliability`
  );

  reasons.push(
    `Pickup feasible before ${formatShortDateTime(donation.pickupDeadline)} (${donation.urgency} urgency)`
  );

  return reasons;
}
