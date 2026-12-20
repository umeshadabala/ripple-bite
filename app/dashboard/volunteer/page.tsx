'use client';

import Link from 'next/link';
import { Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { COLLECTION_STATUS_LABELS } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { StepTrack } from '@/components/shared/step-track';

export default function VolunteerDashboardPage() {
  const { store } = useAppState();

  const activeTasks = store.collections.filter(
    (c) =>
      c.collectionStatus !== 'completed' &&
      c.collectionStatus !== 'cancelled' &&
      c.collectionStatus !== 'failed'
  );
  const completedTasks = store.collections.filter(
    (c) => c.collectionStatus === 'completed' || c.collectionStatus === 'delivered'
  );

  return (
    <AppShell
      pageTitle="Pick up nearby. Drop off fast."
      pageSubtitle="Accept food recovery assignments, follow pickup-to-shelter corridors, and confirm verified handoffs."
      eyebrow="Volunteer Dispatch"
      handnote="Average trip ~1.4 km"
      allowedRoles={['volunteer', 'admin']}
      headerActions={
        <Link href="/collections">
          <Button variant="accent" size="md">
            <Truck className="w-4 h-4" />
            Open Collection Queue
          </Button>
        </Link>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-6">
        <Card className="bg-[#DDEFE3]">
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Pending / Active Pickups</div>
            <div className="font-display text-3xl text-[#14201A] mt-1">
              {activeTasks.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Completed Deliveries</div>
            <div className="font-display text-3xl text-[#0F3D2E] mt-1">
              {completedTasks.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#5E6B62] font-medium">Servings Delivered</div>
            <div className="font-display text-3xl text-[#F28C38] mt-1">
              {completedTasks.reduce((s, c) => s + c.servingsCount, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2 className="font-display text-xl text-[#14201A]">Assigned Collection Tasks</h2>
          <Link href="/collections" className="text-xs font-semibold text-[#0F3D2E] hover:underline">
            Manage tasks
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {store.collections.map((c) => {
            const stepIdx =
              c.collectionStatus === 'completed' || c.collectionStatus === 'delivered'
                ? 3
                : c.collectionStatus === 'collected' ||
                  c.collectionStatus === 'delivery_in_progress'
                ? 2
                : c.collectionStatus === 'accepted' ||
                  c.collectionStatus === 'pickup_in_progress'
                ? 1
                : 0;

            return (
              <div
                key={c.id}
                className="bg-white border border-[rgba(20,32,26,0.08)] rounded-2xl p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#14201A]">
                      {c.donationTitle} ({c.servingsCount} servings)
                    </div>
                    <div className="text-xs text-[#5E6B62] mt-0.5">
                      {c.providerName} → {c.ngoName}
                    </div>
                  </div>
                  <Badge
                    variant={
                      c.collectionStatus === 'completed' || c.collectionStatus === 'delivered'
                        ? 'success'
                        : 'orange'
                    }
                  >
                    {COLLECTION_STATUS_LABELS[c.collectionStatus]}
                  </Badge>
                </div>
                <StepTrack
                  currentStepIndex={stepIdx}
                  labels={['Assigned', 'En Route', 'Collected', 'Delivered']}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </AppShell>
  );
}
