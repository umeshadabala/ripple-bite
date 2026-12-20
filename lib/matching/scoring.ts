import type { Donation, MatchScoreBreakdown, Organisation } from '@/types';

/**
 * Ripple Intelligence weighted scoring formula:
 * Score = 0.25*D + 0.25*C + 0.20*F + 0.20*U + 0.10*R
 *
 * - D (25%): Distance and travel suitability (straight-line Haversine approximation)
 * - C (25%): NGO available capacity fit
 * - F (20%): Food category compatibility
 * - U (20%): Pickup urgency alignment
 * - R (10%): Organisation reliability
 */
export function computeMatchScore(
  donation: Donation,
  ngo: Organisation,
  distanceKm: number | null
): MatchScoreBreakdown {
  // D: Distance suitability (0 km = 100, 25 km = 15; missing coordinates = 50 neutral)
  const distanceScore =
    distanceKm === null
      ? 50
      : Math.max(15, Math.min(100, Math.round(100 - distanceKm * 3.4)));

  // C: Capacity fit (how much of remaining servings the NGO can safely absorb)
  const absorbable = Math.min(ngo.availableCapacityServings, donation.servingsRemaining);
  const ratio = donation.servingsRemaining > 0 ? absorbable / donation.servingsRemaining : 0;
  const capacityScore = Math.max(25, Math.min(100, Math.round(35 + ratio * 65)));

  // F: Food category compatibility
  const categoryIndex = ngo.acceptedCategories.indexOf(donation.foodCategory);
  const compatibilityScore = categoryIndex === 0 ? 100 : categoryIndex > 0 ? 82 : 0;

  // U: Pickup urgency alignment
  const urgencyMultiplier =
    donation.urgency === 'critical' ? 1.0 : donation.urgency === 'high' ? 0.92 : 0.82;
  const urgencyScore = Math.max(
    0,
    Math.min(
      100,
      Math.round((distanceScore * 0.65 + ngo.reliabilityScore * 0.35) * urgencyMultiplier)
    )
  );

  // R: Organisation reliability
  const reliabilityScore = Math.max(0, Math.min(100, Math.round(ngo.reliabilityScore)));

  const totalScore = Math.round(
    distanceScore * 0.25 +
      capacityScore * 0.25 +
      compatibilityScore * 0.2 +
      urgencyScore * 0.2 +
      reliabilityScore * 0.1
  );

  return {
    distanceScore,
    capacityScore,
    compatibilityScore,
    urgencyScore,
    reliabilityScore,
    totalScore,
  };
}
