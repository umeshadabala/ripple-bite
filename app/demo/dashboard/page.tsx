'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, PackagePlus, Sparkles, Truck } from 'lucide-react';
import { DemoShell } from '@/components/demo/demo-shell';
import { DEMO_PERSONAS } from '@/lib/demo/sandbox-data';
import { useDemo } from '@/lib/demo/sandbox-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { StepTrack } from '@/components/shared/step-track';

export default function DemoDashboardPage() {
  const { state } = useDemo();
  const profile = state.persona ? DEMO_PERSONAS[state.persona] : DEMO_PERSONAS.provider;

  const activeDonations = state.donations.filter(
    (d) => d.status !== 'delivered' && d.status !== 'cancelled'
  );
  const totalServingsRemaining = activeDonations.reduce((s, d) => s + d.servings, 0);
  const verifiedServings = state.donations
    .filter((d) => d.status === 'delivered')
    .reduce((s, d) => s + d.servings, 0);

  return (
    <DemoShell
      pageTitle="Share extra food in 30 seconds."
      pageSubtitle="Post surplus trays or baked goods. Verified NGOs claim capacities and volunteers pick them up at zero cost."
      eyebrow={`${profile.organisationName} · ${profile.roleLabel}`}
      handnote="Zero cost to donors"
      headerActions={
        <Link href="/demo/donations">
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
              {totalServingsRemaining}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Servings available</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Collection Tasks</div>
            <div className="font-display text-3xl text-[#14201A] mt-1">
              {state.deliveries.length}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Assigned or completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Verified Meals Rescued</div>
            <div className="font-display text-3xl text-[#0F3D2E] mt-1">
              {verifiedServings}
            </div>
            <div className="text-xs text-[#0F3D2E] font-medium mt-1">Simulated deliveries</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl text-[#14201A]">Live Pickup Tracker</h2>
              <p className="text-xs text-[#5E6B62]">
                Isolated in browser sandbox storage (rb_demo_state_v1)
              </p>
            </div>
            <Link
              href="/demo/donations"
              className="text-xs font-semibold text-[#0F3D2E] hover:underline"
            >
              Manage all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.donations.length === 0 ? (
              <EmptyState
                icon={PackagePlus}
                title="No surplus food has been posted yet."
                description="Publish your first sample batch to simulate NGO matching."
                action={
                  <Link href="/demo/donations">
                    <Button variant="accent" size="sm">
                      Post Surplus Food
                    </Button>
                  </Link>
                }
              />
            ) : (
              state.donations.map((d) => {
                const stepIdx =
                  d.status === 'delivered'
                    ? 3
                    : d.status === 'in_transit'
                      ? 2
                      : d.status === 'accepted' || d.status === 'requested'
                        ? 1
                        : 0;
                return (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#FBF6EC] border border-[rgba(20,32,26,0.08)] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-[#14201A]">{d.title}</div>
                        <div className="text-xs text-[#5E6B62]">
                          {d.category} · {d.servings} servings · {d.pickupLocation}
                        </div>
                      </div>
                      <Badge variant={d.status === 'delivered' ? 'forest' : 'orange'}>
                        {d.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <StepTrack currentStepIndex={stepIdx} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg text-[#14201A] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F28C38]" />
                Quick Demo Actions
              </h2>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/demo/donations"
                className="flex items-center justify-between p-3 rounded-xl bg-[#DDEFE3]/50 hover:bg-[#DDEFE3] text-sm font-medium text-[#0F3D2E] transition"
              >
                <span>Browse & Create Donations</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/demo/requests"
                className="flex items-center justify-between p-3 rounded-xl bg-[#FBF6EC] hover:bg-[#DDEFE3]/50 text-sm font-medium text-[#14201A] transition"
              >
                <span>Review NGO Requests</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/demo/deliveries"
                className="flex items-center justify-between p-3 rounded-xl bg-[#FBF6EC] hover:bg-[#DDEFE3]/50 text-sm font-medium text-[#14201A] transition"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#2BB5A0]" />
                  Track Deliveries
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg text-[#14201A]">Activity Feed</h2>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {state.activities.slice(0, 4).map((a) => (
                <div key={a.id} className="text-xs border-b border-[rgba(20,32,26,0.06)] pb-2 last:border-0">
                  <span className="font-semibold text-[#0F3D2E]">{a.actor}: </span>
                  <span className="text-[#5E6B62]">{a.message}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DemoShell>
  );
}
