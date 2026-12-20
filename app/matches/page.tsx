'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { getMatchRecommendationsForDonation } from '@/lib/services/matching-service';
import {
  FOOD_CATEGORY_LABELS,
  formatShortDateTime,
  ORGANISATION_TYPE_LABELS,
} from '@/lib/utils/format';
import type { OrganisationType } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

function MatchesContent() {
  const searchParams = useSearchParams();
  const initialDonationId = searchParams.get('donationId');

  const {
    store,
    acceptDonationAllocation,
    declineDonationMatch,
  } = useAppState();

  const openDonations = store.donations.filter(
    (d) =>
      d.servingsRemaining > 0 &&
      d.status !== 'cancelled' &&
      d.status !== 'expired'
  );

  const [selectedDonationId, setSelectedDonationId] = useState<string>(
    initialDonationId ?? openDonations[0]?.id ?? ''
  );
  const [customServings, setCustomServings] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const targetDonation =
    openDonations.find((d) => d.id === selectedDonationId) ?? openDonations[0] ?? null;

  const recommendations = targetDonation
    ? getMatchRecommendationsForDonation(store, targetDonation)
    : [];

  const eligibleRecs = recommendations.filter((r) => r.eligible);
  const ineligibleRecs = recommendations.filter((r) => !r.eligible);

  const allocatedCount = targetDonation
    ? targetDonation.servingsAvailable - targetDonation.servingsRemaining
    : 0;
  const progressPct = targetDonation
    ? Math.round((allocatedCount / targetDonation.servingsAvailable) * 100)
    : 0;

  const handleAccept = async (
    orgId: string,
    suggestedServings: number,
    matchScore: number,
    reasons: string[]
  ) => {
    if (!targetDonation) return;
    const rawQty = customServings[orgId];
    const requested = rawQty !== undefined ? Number(rawQty) : suggestedServings;

    const res = await acceptDonationAllocation({
      donationId: targetDonation.id,
      ngoId: orgId,
      requestedServings: requested,
      matchScore,
      matchReasons: reasons,
    });

    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Allocation rejected.' });
      return;
    }

    setFeedback({
      type: 'ok',
      text: `Allocated ${requested} servings. Remaining quantity updated and collection task assigned.`,
    });
  };

  const handleDecline = async (orgId: string, orgName: string, matchScore: number) => {
    if (!targetDonation) return;
    await declineDonationMatch({
      donationId: targetDonation.id,
      ngoId: orgId,
      matchScore,
      reason: 'Declined during matching review',
    });
    setFeedback({
      type: 'ok',
      text: `Recorded decline for ${orgName}.`,
    });
  };

  return (
    <AppShell
      pageTitle="Ripple Intelligence"
      pageSubtitle="Deterministic, explainable matching: Score = 0.25D + 0.25C + 0.20F + 0.20U + 0.10R"
      allowedRoles={['provider', 'ngo', 'admin']}
      breadcrumbs={[{ label: 'Ripple Intelligence' }]}
      headerActions={
        <Link href="/allocations">
          <Button variant="secondary" size="sm">
            View All Allocations
          </Button>
        </Link>
      }
    >
      {feedback ? (
        <div
          className={`mb-4 px-4 py-3 rounded-md text-xs border ${
            feedback.type === 'ok'
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-red-50 border-red-200 text-[#B91C1C]'
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {!targetDonation ? (
        <EmptyState
          icon={Sparkles}
          title="No unallocated surplus batches available"
          description="All active donations are fully allocated, expired, or cancelled. Publish a new donation or reset demo data in Settings."
          action={
            <Link href="/donations">
              <Button variant="primary" size="sm">
                Go to Surplus Donations
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Donation Selector & Progress */}
          <Card>
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="match-donation-select"
                  className="text-xs font-medium text-[#6B766F] uppercase tracking-wider block"
                >
                  Target Surplus Donation
                </label>
                <select
                  id="match-donation-select"
                  value={targetDonation.id}
                  onChange={(e) => {
                    setSelectedDonationId(e.target.value);
                    setFeedback(null);
                  }}
                  className="h-9 px-3 text-sm font-medium bg-white border border-[#CBD3CD] rounded-md text-[#202923]"
                >
                  {openDonations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.servingsRemaining}/{d.servingsAvailable} remaining)
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-left md:text-right">
                <div className="text-lg font-semibold text-[#174B3A]">
                  {targetDonation.servingsRemaining} / {targetDonation.servingsAvailable} servings
                  remaining
                </div>
                <div className="text-xs text-[#6B766F]">
                  {FOOD_CATEGORY_LABELS[targetDonation.foodCategory]} · Deadline{' '}
                  {formatShortDateTime(targetDonation.pickupDeadline)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="py-3">
              <div className="flex items-center justify-between text-xs text-[#6B766F] mb-1.5">
                <span>Allocation Progress ({allocatedCount} allocated)</span>
                <span>{progressPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#E8F0EC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#174B3A] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Eligible Recommendations */}
          <div>
            <h2 className="text-sm font-semibold text-[#202923] mb-3">
              Eligible Recipient Recommendations ({eligibleRecs.length})
            </h2>
            {eligibleRecs.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No eligible NGOs found for this batch"
                description="No active, verified recipient organisations match the category, capacity, and deadline constraints."
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {eligibleRecs.map((rec, idx) => {
                  const existingActive = store.allocations.find(
                    (a) =>
                      a.donationId === targetDonation.id &&
                      a.ngoId === rec.organisationId &&
                      a.status !== 'declined' &&
                      a.status !== 'cancelled' &&
                      a.status !== 'failed'
                  );
                  const qtyValue =
                    customServings[rec.organisationId] ?? String(rec.suggestedServings);

                  return (
                    <Card key={rec.organisationId}>
                      <CardHeader className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="forest">Rank #{idx + 1}</Badge>
                            <span className="text-sm font-semibold text-[#202923]">
                              {rec.organisationName}
                            </span>
                            <Badge variant="neutral">
                              {ORGANISATION_TYPE_LABELS[rec.organisationType as OrganisationType] ??
                                rec.organisationType}
                            </Badge>
                          </div>
                          <div className="text-xs text-[#6B766F] mt-1">
                            {rec.area} ·{' '}
                            {rec.distanceKm !== null
                              ? `~${rec.distanceKm} km (straight-line approx.)`
                              : 'Distance unavailable'}{' '}
                            · Capacity: {rec.availableCapacityServings} servings
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xl font-semibold text-[#174B3A]">
                            {rec.breakdown.totalScore}/100
                          </div>
                          <div className="text-[11px] text-[#6B766F]">Match Score</div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {/* Component Breakdown */}
                        <div className="grid grid-cols-5 gap-1.5 text-center text-[11px]">
                          <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded p-1.5">
                            <div className="font-semibold text-[#202923]">
                              {rec.breakdown.distanceScore}
                            </div>
                            <div className="text-[#6B766F]">Dist (25%)</div>
                          </div>
                          <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded p-1.5">
                            <div className="font-semibold text-[#202923]">
                              {rec.breakdown.capacityScore}
                            </div>
                            <div className="text-[#6B766F]">Cap (25%)</div>
                          </div>
                          <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded p-1.5">
                            <div className="font-semibold text-[#202923]">
                              {rec.breakdown.compatibilityScore}
                            </div>
                            <div className="text-[#6B766F]">Cat (20%)</div>
                          </div>
                          <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded p-1.5">
                            <div className="font-semibold text-[#202923]">
                              {rec.breakdown.urgencyScore}
                            </div>
                            <div className="text-[#6B766F]">Urg (20%)</div>
                          </div>
                          <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded p-1.5">
                            <div className="font-semibold text-[#202923]">
                              {rec.breakdown.reliabilityScore}
                            </div>
                            <div className="text-[#6B766F]">Rel (10%)</div>
                          </div>
                        </div>

                        {/* Explanations */}
                        <div>
                          <div className="text-xs font-medium text-[#202923] mb-1">
                            Match Explanations:
                          </div>
                          <ul className="text-xs text-[#6B766F] space-y-1 list-disc pl-4">
                            {rec.reasons.map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Allocation Controls */}
                        <div className="pt-3 border-t border-[#E2E7E3] flex flex-wrap items-center justify-between gap-2">
                          {existingActive ? (
                            <div className="text-xs text-[#065F46] font-medium flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                Already allocated {existingActive.allocatedServings} servings
                              </span>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                <label
                                  htmlFor={`qty-${rec.organisationId}`}
                                  className="text-xs text-[#6B766F]"
                                >
                                  Servings:
                                </label>
                                <input
                                  id={`qty-${rec.organisationId}`}
                                  type="number"
                                  min={1}
                                  max={Math.min(
                                    rec.availableCapacityServings,
                                    targetDonation.servingsRemaining
                                  )}
                                  value={qtyValue}
                                  onChange={(e) =>
                                    setCustomServings((prev) => ({
                                      ...prev,
                                      [rec.organisationId]: e.target.value,
                                    }))
                                  }
                                  className="w-20 h-8 px-2 text-xs border border-[#CBD3CD] rounded-md"
                                />
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() =>
                                    handleAccept(
                                      rec.organisationId,
                                      rec.suggestedServings,
                                      rec.breakdown.totalScore,
                                      rec.reasons
                                    )
                                  }
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Accept Allocation
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    handleDecline(
                                      rec.organisationId,
                                      rec.organisationName,
                                      rec.breakdown.totalScore
                                    )
                                  }
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Decline
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Filtered Out / Ineligible Organisations */}
          {ineligibleRecs.length > 0 ? (
            <div>
              <h2 className="text-sm font-semibold text-[#202923] mb-3">
                Filtered Out by Eligibility Rules ({ineligibleRecs.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ineligibleRecs.map((rec) => (
                  <Card key={rec.organisationId} className="bg-[#F8FAF7] opacity-85">
                    <CardContent className="py-3 flex items-start justify-between gap-3 text-xs">
                      <div>
                        <div className="font-semibold text-[#202923]">
                          {rec.organisationName}
                        </div>
                        <div className="text-[#6B766F] mt-0.5">{rec.ineligibleReason}</div>
                      </div>
                      <Badge variant="neutral">Ineligible</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}

export default function MatchesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#6B766F]">Loading Ripple Intelligence...</div>}>
      <MatchesContent />
    </Suspense>
  );
}
