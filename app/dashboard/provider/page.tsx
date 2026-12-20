'use client';

import Link from 'next/link';
import { ArrowRight, PackagePlus, Sparkles, Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { DONATION_STATUS_LABELS, FOOD_CATEGORY_LABELS } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StepTrack } from '@/components/shared/step-track';

export default function ProviderDashboardPage() {
  const { store, currentOrganisation, impactSummary } = useAppState();

  const providerDonations = store.donations.filter((d) =>
    currentOrganisation ? d.providerOrganisationId === currentOrganisation.id : true
  );
  const activeDonations = providerDonations.filter(
    (d) =>
      d.status !== 'delivered' &&
      d.status !== 'completed' &&
      d.status !== 'cancelled' &&
      d.status !== 'expired'
  );
  const providerCollections = store.collections.filter((c) =>
    currentOrganisation ? c.providerName === currentOrganisation.name : true
  );

  return (
    <AppShell
      pageTitle="Share extra food in 30 seconds."
      pageSubtitle="Post surplus trays or baked goods. Verified NGOs claim capacities and volunteers pick them up at zero cost."
      eyebrow={currentOrganisation ? `${currentOrganisation.name} · Provider` : 'Donor Workspace'}
      handnote="Zero cost to donors"
      allowedRoles={['provider', 'admin']}
      headerActions={
        <Link href="/donations">
          <Button variant="accent" size="md">
            <PackagePlus className="w-4 h-4" />
            Post Surplus Food
          </Button>
        </Link>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <Card className="bg-[#DDEFE3]">
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Active Surplus Batches</div>
            <div className="font-display text-3xl text-[#14201A] mt-1">
              {activeDonations.length}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Ready for NGO matching</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Remaining Unallocated</div>
            <div className="font-display text-3xl text-[#F28C38] mt-1">
              {activeDonations.reduce((s, d) => s + d.servingsRemaining, 0)}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Servings available</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Collection Tasks</div>
            <div className="font-display text-3xl text-[#14201A] mt-1">
              {providerCollections.length}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Assigned or completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Verified Meals Rescued</div>
            <div className="font-display text-3xl text-[#0F3D2E] mt-1">
              {impactSummary.verifiedServings}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">NGO-verified deliveries</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl text-[#14201A]">Live Pickup Tracker</h2>
              <p className="text-xs text-[#5E6B62]">
                Persisted in the active database environment
              </p>
            </div>
            <Link href="/donations" className="text-xs font-semibold text-[#0F3D2E] hover:underline">
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {providerDonations.length === 0 ? (
              <EmptyState
                icon={PackagePlus}
                title="No surplus food has been posted yet."
                description="Publish your first surplus batch to notify nearby verified NGOs."
                action={
                  <Link href="/donations">
                    <Button variant="accent" size="sm">
                      Post Surplus Food
                    </Button>
                  </Link>
                }
              />
            ) : (
              providerDonations.map((d) => {
              const stepIdx =
                d.status === 'completed' || d.status === 'delivered'
                  ? 3
                  : d.status === 'collected' || d.status === 'collection_assigned'
                  ? 2
                  : d.status === 'partially_allocated' || d.status === 'accepted'
                  ? 1
                  : 0;

              return (
                <div
                  key={d.id}
                  className="bg-white border border-[rgba(20,32,26,0.08)] rounded-2xl p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/donations/${d.id}`}
                          className="text-sm font-semibold text-[#14201A] hover:underline"
                        >
                          {d.title}
                        </Link>
                        <Badge
                          variant={
                            d.status === 'completed' || d.status === 'delivered'
                              ? 'success'
                              : d.status === 'cancelled' || d.status === 'expired'
                              ? 'neutral'
                              : 'orange'
                          }
                        >
                          {DONATION_STATUS_LABELS[d.status]}
                        </Badge>
                      </div>
                      <div className="text-xs text-[#5E6B62] mt-1">
                        {d.customCategory ?? FOOD_CATEGORY_LABELS[d.foodCategory]} ·{' '}
                        {d.servingsRemaining} / {d.servingsAvailable} servings remaining
                      </div>
                    </div>

                    {d.servingsRemaining > 0 && d.status !== 'cancelled' ? (
                      <Link href={`/matches?donationId=${d.id}`}>
                        <Button variant="primary" size="sm">
                          <Sparkles className="w-3.5 h-3.5" />
                          View Matches
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/donations/${d.id}`}>
                        <Button variant="secondary" size="sm">
                          Details
                        </Button>
                      </Link>
                    )}
                  </div>

                  <StepTrack currentStepIndex={stepIdx} />
                </div>
              );
              })
            )}
          </CardContent>
        </Card>

        <Card className="bg-[#DDEFE3]/60">
          <CardHeader>
            <h2 className="font-display text-xl text-[#14201A]">Quick Actions</h2>
            <p className="text-xs text-[#5E6B62]">Direct workflow shortcuts</p>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Link href="/donations" className="block">
              <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] hover:bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PackagePlus className="w-4 h-4 text-[#F28C38]" />
                  <span className="text-xs font-semibold text-[#14201A]">
                    Create Custom Donation
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#5E6B62]" />
              </div>
            </Link>
            <Link href="/matches" className="block">
              <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] hover:bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#0F3D2E]" />
                  <span className="text-xs font-semibold text-[#14201A]">
                    Ripple Intelligence Engine
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#5E6B62]" />
              </div>
            </Link>
            <Link href="/collections" className="block">
              <div className="p-3.5 rounded-2xl bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] hover:bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#2BB5A0]" />
                  <span className="text-xs font-semibold text-[#14201A]">
                    Collection &amp; Pickup Status
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#5E6B62]" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
