import type { Donation, MatchRecommendation, StoreSchema } from '@/types';
import { isRecipientOrganisationType } from '@/types';
import { evaluateOrganisationEligibility } from '@/lib/matching/eligibility';
import { buildMatchReasons } from '@/lib/matching/explanations';
import { computeMatchScore } from '@/lib/matching/scoring';

export function getMatchRecommendationsForDonation(
  store: StoreSchema,
  donation: Donation,
  now = Date.now()
): MatchRecommendation[] {
  const recipientOrgs = store.organisations.filter((o) =>
    isRecipientOrganisationType(o.type)
  );

  const recommendations: MatchRecommendation[] = recipientOrgs.map((org) => {
    const eligibility = evaluateOrganisationEligibility(donation, org, now);
    const suggestedServings = eligibility.eligible
      ? Math.min(org.availableCapacityServings, donation.servingsRemaining)
      : 0;

    const breakdown = computeMatchScore(donation, org, eligibility.distanceKm);
    const reasons = eligibility.eligible
      ? buildMatchReasons(
          donation,
          org,
          eligibility.distanceKm,
          breakdown,
          suggestedServings
        )
      : [eligibility.reason ?? 'Not eligible for this donation'];

    return {
      organisationId: org.id,
      organisationName: org.name,
      organisationType: org.type,
      area: org.area,
      distanceKm: eligibility.distanceKm,
      isApproximateDistance: true,
      availableCapacityServings: org.availableCapacityServings,
      suggestedServings,
      breakdown,
      reasons,
      eligible: eligibility.eligible,
      ineligibleReason: eligibility.reason,
    };
  });

  return recommendations.sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return b.breakdown.totalScore - a.breakdown.totalScore;
  });
}
