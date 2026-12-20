'use client';

import Link from 'next/link';
import { ArrowRight, GitBranch, HeartHandshake, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { ALLOCATION_STATUS_LABELS, DONATION_STATUS_LABELS } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function NgoDashboardPage() {
  const { store, currentOrganisation } = useAppState();

  const openDonations = store.donations.filter(
    (d) =>
      d.servingsRemaining > 0 &&
      d.status !== 'cancelled' &&
      d.status !== 'expired'
  );
  const myAllocations = store.allocations.filter((a) =>
    currentOrganisation ? a.ngoId === currentOrganisation.id : true
  );

  const totalCap = currentOrganisation?.totalCapacityServings ?? 80;
  const availCap = currentOrganisation?.availableCapacityServings ?? 50;
  const usedCap = Math.max(0, totalCap - availCap);
  const pct = totalCap > 0 ? Math.min(100, Math.round((usedCap / totalCap) * 100)) : 0;

  return (
    <AppShell
      pageTitle="Claim fresh food before it spoils."
      pageSubtitle="Browse real-time surplus batches nearby, reserve partial quantities matching your shelter capacity, and verify delivery."
      eyebrow={currentOrganisation ? `${currentOrganisation.name} · NGO Portal` : 'NGO & Shelter Portal'}
      handnote="Verified shelters · instant dispatch"
      allowedRoles={['ngo', 'admin']}
      headerActions={
        <Link href="/matches">
          <Button variant="primary" size="md">
            <Sparkles className="w-4 h-4" />
            View Recommended Matches
          </Button>
        </Link>
      }
    >
      {/* Active Shelter Capacity Card (HTML .surface-card--mint + .capacity-track) */}
      <Card className="bg-[#DDEFE3] mb-6">
        <CardContent className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#0F3D2E]">Active Shelter Capacity</div>
              <h2 className="font-display text-xl text-[#14201A]">
                {currentOrganisation?.name ?? 'Recipient NGO'} ·{' '}
                {currentOrganisation?.area ?? 'Bengaluru'}
              </h2>
            </div>
            <Badge variant="forest">{availCap} servings capacity available</Badge>
          </div>
          <div className="h-2.5 rounded-full bg-[rgba(15,61,46,0.12)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2BB5A0] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs font-medium text-[#0F3D2E] flex-wrap gap-2">
            <span>
              {usedCap} of {totalCap} total capacity allocated ({pct}%)
            </span>
            <Link href="/profile" className="underline hover:text-[#14201A]">
              Edit shelter capacity
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-[#0F3D2E]" />
              <h2 className="font-display text-xl text-[#14201A]">Available Surplus Nearby</h2>
            </div>
            <Link href="/donations" className="text-xs font-semibold text-[#0F3D2E] hover:underline">
              Discover all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {openDonations.map((d) => (
              <div
                key={d.id}
                className="bg-white border border-[rgba(20,32,26,0.08)] rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <Link
                    href={`/donations/${d.id}`}
                    className="text-sm font-semibold text-[#14201A] hover:underline"
                  >
                    {d.title}
                  </Link>
                  <div className="text-xs text-[#5E6B62] mt-0.5">
                    {d.providerName} · {d.servingsRemaining} servings remaining
                  </div>
                </div>
                <Badge variant="orange">{DONATION_STATUS_LABELS[d.status]}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#0F3D2E]" />
              <h2 className="font-display text-xl text-[#14201A]">My Allocations</h2>
            </div>
            <Link href="/allocations" className="text-xs font-semibold text-[#0F3D2E] hover:underline">
              All allocations <ArrowRight className="inline w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {myAllocations.map((a) => (
              <div
                key={a.id}
                className="bg-white border border-[rgba(20,32,26,0.08)] rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-[#14201A]">{a.donationTitle}</div>
                  <div className="text-xs text-[#5E6B62] mt-0.5">
                    {a.allocatedServings} servings · Match score {a.matchScore}/100
                  </div>
                </div>
                <Badge
                  variant={
                    a.status === 'completed' || a.status === 'delivered' ? 'success' : 'forest'
                  }
                >
                  {ALLOCATION_STATUS_LABELS[a.status]}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
