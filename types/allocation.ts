export type AllocationStatus =
  | 'recommended'
  | 'accepted'
  | 'declined'
  | 'cancelled'
  | 'collection_assigned'
  | 'collected'
  | 'delivered'
  | 'completed'
  | 'failed';

export interface MatchScoreBreakdown {
  distanceScore: number; // D (weight 25%)
  capacityScore: number; // C (weight 25%)
  compatibilityScore: number; // F (weight 20%)
  urgencyScore: number; // U (weight 20%)
  reliabilityScore: number; // R (weight 10%)
  totalScore: number; // 0.25D + 0.25C + 0.20F + 0.20U + 0.10R
}

export interface MatchRecommendation {
  organisationId: string;
  organisationName: string;
  organisationType: string;
  area: string;
  distanceKm: number | null;
  isApproximateDistance: true;
  availableCapacityServings: number;
  suggestedServings: number;
  breakdown: MatchScoreBreakdown;
  reasons: string[];
  eligible: boolean;
  ineligibleReason?: string;
}

export interface Allocation {
  id: string;
  donationId: string;
  donationTitle: string;
  providerOrganisationId: string;
  ngoId: string;
  ngoName: string;
  allocatedServings: number;
  status: AllocationStatus;
  matchScore: number;
  matchReasons: string[];
  acceptedByUserId: string | null;
  acceptedAt: string | null;
  declinedReason?: string;
  createdAt: string;
  updatedAt: string;
}
