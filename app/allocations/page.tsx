'use client';

import { useState } from 'react';
import Link from 'next/link';
import { GitBranch, Truck, XCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { ALLOCATION_STATUS_LABELS, formatShortDateTime } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

export default function AllocationsPage() {
  const { store, cancelDonationAllocation } = useAppState();
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleCancel = async (allocationId: string, ngoName: string) => {
    const res = await cancelDonationAllocation(allocationId);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Could not cancel allocation.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Cancelled allocation for ${ngoName}. Servings and NGO capacity were restored.`,
    });
  };

  return (
    <AppShell
      pageTitle="Allocations"
      pageSubtitle="Full and partial serving allocations across recipient NGOs"
      allowedRoles={['provider', 'ngo', 'admin']}
      breadcrumbs={[{ label: 'Allocations' }]}
      headerActions={
        <Link href="/matches">
          <Button variant="primary" size="sm">
            Open Ripple Intelligence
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

      {store.allocations.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No allocations recorded"
          description="Accept a match recommendation in Ripple Intelligence to create an allocation."
        />
      ) : (
        <div className="space-y-3">
          {store.allocations.map((a) => {
            const canCancel =
              a.status === 'accepted' || a.status === 'collection_assigned';

            return (
              <Card key={a.id}>
                <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-[#202923]">{a.ngoName}</span>
                      <Badge
                        variant={
                          a.status === 'completed' || a.status === 'delivered'
                            ? 'success'
                            : a.status === 'cancelled' || a.status === 'declined'
                            ? 'neutral'
                            : 'forest'
                        }
                      >
                        {ALLOCATION_STATUS_LABELS[a.status]}
                      </Badge>
                    </div>
                    <div className="text-xs text-[#6B766F] mt-1">
                      Batch: {a.donationTitle} · Match score {a.matchScore}/100 · Created{' '}
                      {formatShortDateTime(a.createdAt)}
                    </div>
                    {a.declinedReason ? (
                      <div className="text-xs text-[#6B766F] mt-1">
                        Reason: {a.declinedReason}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-base font-semibold text-[#174B3A]">
                        {a.allocatedServings} servings
                      </div>
                    </div>
                    {canCancel ? (
                      <>
                        <Link href="/collections">
                          <Button variant="secondary" size="sm">
                            <Truck className="w-3.5 h-3.5" />
                            Track
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(a.id, a.ngoName)}
                          className="text-[#B91C1C] hover:bg-red-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </Button>
                      </>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
