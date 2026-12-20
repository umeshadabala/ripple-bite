'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { getDonationById } from '@/lib/services/donation-service';
import { listAllocations } from '@/lib/services/allocation-service';
import {
  ALLOCATION_STATUS_LABELS,
  DONATION_STATUS_LABELS,
  FOOD_CATEGORY_LABELS,
  formatShortDateTime,
  STORAGE_TYPE_LABELS,
  URGENCY_LABELS,
} from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { LocationMap } from '@/components/shared/location-map';

function DonationDetailContent() {
  const params = useParams<{ id: string }>();
  const { store } = useAppState();
  const donation = getDonationById(store, params.id);
  const allocations = donation
    ? listAllocations(store, { donationId: donation.id })
    : [];

  return (
    <AppShell
      pageTitle={donation ? donation.title : 'Donation Not Found'}
      pageSubtitle={donation ? `${donation.providerName} — ${donation.area}, ${donation.city}` : undefined}
      allowedRoles={['provider', 'ngo', 'admin']}
      breadcrumbs={[
        { label: 'Surplus Donations', href: '/donations' },
        { label: donation ? 'Details' : 'Not Found' },
      ]}
      headerActions={
        <div className="flex items-center gap-2">
          <Link href="/donations">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Button>
          </Link>
          {donation && donation.servingsRemaining > 0 ? (
            <Link href={`/matches?donationId=${donation.id}`}>
              <Button variant="primary" size="sm">
                <Sparkles className="w-3.5 h-3.5" />
                Open Ripple Intelligence
              </Button>
            </Link>
          ) : null}
        </div>
      }
    >
      {!donation ? (
        <Card>
          <CardContent className="text-sm text-[#6B766F]">
            This donation record could not be found in localStorage.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#202923]">Food &amp; Safety Details</h2>
                <Badge variant="orange">{DONATION_STATUS_LABELS[donation.status]}</Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <p className="text-sm text-[#202923]">{donation.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAF7] p-4 rounded-md border border-[#E2E7E3]">
                  <div>
                    <span className="text-[#6B766F]">Category:</span>{' '}
                    <strong className="text-[#202923]">
                      {FOOD_CATEGORY_LABELS[donation.foodCategory]}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Servings Remaining:</span>{' '}
                    <strong className="text-[#174B3A]">
                      {donation.servingsRemaining} / {donation.servingsAvailable}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Storage Conditions:</span>{' '}
                    <strong className="text-[#202923]">
                      {STORAGE_TYPE_LABELS[donation.storageType]}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Urgency:</span>{' '}
                    <strong className="text-[#202923]">{URGENCY_LABELS[donation.urgency]}</strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Prepared At:</span>{' '}
                    <strong className="text-[#202923]">
                      {formatShortDateTime(donation.preparedAt)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Pickup Deadline:</span>{' '}
                    <strong className="text-[#202923]">
                      {formatShortDateTime(donation.pickupDeadline)}
                    </strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[#6B766F]">Allergens:</span>{' '}
                    <strong className="text-[#202923]">
                      {donation.allergens.length > 0
                        ? donation.allergens.join(', ')
                        : 'None declared'}
                    </strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[#6B766F]">Pickup Address:</span>{' '}
                    <strong className="text-[#202923]">
                      {donation.pickupAddress}, {donation.area}, {donation.city}
                    </strong>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-[#202923]">
                  Allocations ({allocations.length})
                </h2>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-[#E2E7E3]">
                {allocations.length === 0 ? (
                  <div className="p-4 text-xs text-[#6B766F]">
                    No allocations created for this donation yet.
                  </div>
                ) : (
                  allocations.map((a) => (
                    <div key={a.id} className="p-4 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-[#202923]">{a.ngoName}</div>
                        <div className="text-[#6B766F]">Match Score: {a.matchScore}/100</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#174B3A]">
                          {a.allocatedServings} servings
                        </span>
                        <Badge variant="forest">{ALLOCATION_STATUS_LABELS[a.status]}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-[#202923]">Pickup Location</h2>
            </CardHeader>
            <CardContent>
              <LocationMap
                pickupLat={donation.latitude}
                pickupLng={donation.longitude}
                pickupLabel={`${donation.providerName} (${donation.pickupAddress})`}
                heightClassName="h-72"
              />
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

export default function DonationDetailPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#6B766F]">Loading donation details...</div>}>
      <DonationDetailContent />
    </Suspense>
  );
}
