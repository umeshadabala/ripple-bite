'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, MapPin, Truck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { COLLECTION_STATUS_LABELS, formatShortDateTime } from '@/lib/utils/format';
import type { CollectionStatus, CollectionTask } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { LocationMap } from '@/components/shared/location-map';

export default function CollectionsPage() {
  const { store, currentUser, updateCollectionTask } = useAppState();
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    store.collections[0]?.id ?? ''
  );
  const [notesInput, setNotesInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [discrepancyInput, setDiscrepancyInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const selectedTask =
    store.collections.find((c) => c.id === selectedTaskId) ?? store.collections[0] ?? null;

  const isVolunteerOrAdmin =
    currentUser?.role === 'volunteer' || currentUser?.role === 'admin';
  const isNgoOrAdmin = currentUser?.role === 'ngo' || currentUser?.role === 'admin';

  const handleTransition = async (
    task: CollectionTask,
    nextStatus: CollectionStatus,
    includeWeight = false
  ) => {
    const parsedWeight =
      includeWeight && weightInput.trim() !== '' ? Number(weightInput) : null;
    if (parsedWeight !== null && (Number.isNaN(parsedWeight) || parsedWeight < 0)) {
      setFeedback({ type: 'err', text: 'Measured weight must be a non-negative number.' });
      return;
    }

    const res = await updateCollectionTask({
      collectionId: task.id,
      nextStatus,
      notes: notesInput.trim() || task.notes,
      measuredWeightKg: includeWeight ? parsedWeight : undefined,
      discrepancyReport:
        discrepancyInput.trim() !== '' ? discrepancyInput.trim() : undefined,
    });

    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Transition failed.' });
      return;
    }

    setFeedback({
      type: 'ok',
      text: `Updated "${task.ngoName}" task to ${COLLECTION_STATUS_LABELS[nextStatus]}.`,
    });
    setNotesInput('');
    setWeightInput('');
    setDiscrepancyInput('');
  };

  return (
    <AppShell
      pageTitle="Collections & Delivery Verification"
      pageSubtitle="Coordinate pickup, transit, delivery handoff, and verified impact recording"
      allowedRoles={['provider', 'ngo', 'volunteer', 'admin']}
      breadcrumbs={[{ label: 'Collections' }]}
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

      {store.collections.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No collection tasks scheduled"
          description="Collection tasks are generated automatically when an NGO accepts an allocation."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Task List */}
          <div className="lg:col-span-2 space-y-3">
            {store.collections.map((c) => {
              const isSelected = selectedTask?.id === c.id;
              return (
                <Card
                  key={c.id}
                  className={isSelected ? 'border-[#174B3A] ring-1 ring-[#174B3A]' : undefined}
                >
                  <CardContent className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setSelectedTaskId(c.id)}
                            className="text-sm font-semibold text-[#202923] hover:text-[#174B3A] text-left cursor-pointer"
                          >
                            {c.donationTitle}
                          </button>
                          <Badge
                            variant={
                              c.collectionStatus === 'completed' ||
                              c.collectionStatus === 'delivered'
                                ? 'success'
                                : c.collectionStatus === 'failed' ||
                                  c.collectionStatus === 'cancelled'
                                ? 'neutral'
                                : 'orange'
                            }
                          >
                            {COLLECTION_STATUS_LABELS[c.collectionStatus]}
                          </Badge>
                        </div>
                        <div className="text-xs text-[#6B766F]">
                          Pickup: <strong className="text-[#202923]">{c.providerName}</strong> (
                          {c.pickupAddress})
                        </div>
                        <div className="text-xs text-[#6B766F]">
                          Dropoff: <strong className="text-[#202923]">{c.ngoName}</strong> (
                          {c.deliveryAddress})
                        </div>
                        {c.notes ? (
                          <div className="text-xs text-[#174B3A] pt-1">Note: {c.notes}</div>
                        ) : null}
                        {c.discrepancyReport ? (
                          <div className="text-xs text-[#B91C1C] pt-1">
                            Discrepancy: {c.discrepancyReport}
                          </div>
                        ) : null}
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <div className="text-base font-semibold text-[#202923]">
                          {c.servingsCount} servings
                        </div>
                        <div className="text-[11px] text-[#6B766F]">
                          {c.actualDeliveryAt
                            ? `Delivered ${formatShortDateTime(c.actualDeliveryAt)}`
                            : `Scheduled ${formatShortDateTime(c.scheduledPickupAt)}`}
                        </div>
                      </div>
                    </div>

                    {/* Role-Scoped Status Actions */}
                    <div className="pt-2 border-t border-[#E2E7E3] flex flex-wrap items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedTaskId(c.id)}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Inspect Map &amp; Details
                      </Button>

                      {isVolunteerOrAdmin && c.collectionStatus === 'assigned' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleTransition(c, 'accepted')}
                        >
                          Accept Assignment
                        </Button>
                      ) : null}

                      {isVolunteerOrAdmin &&
                      (c.collectionStatus === 'assigned' ||
                        c.collectionStatus === 'accepted') ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleTransition(c, 'pickup_in_progress')}
                        >
                          Start Pickup
                        </Button>
                      ) : null}

                      {isVolunteerOrAdmin &&
                      c.collectionStatus === 'pickup_in_progress' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleTransition(c, 'collected')}
                        >
                          Confirm Pickup (Collected)
                        </Button>
                      ) : null}

                      {isVolunteerOrAdmin && c.collectionStatus === 'collected' ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleTransition(c, 'delivery_in_progress')}
                        >
                          Start Delivery
                        </Button>
                      ) : null}

                      {isVolunteerOrAdmin &&
                      (c.collectionStatus === 'collected' ||
                        c.collectionStatus === 'delivery_in_progress') ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleTransition(c, 'delivered')}
                        >
                          Mark Delivered
                        </Button>
                      ) : null}

                      {isNgoOrAdmin && c.collectionStatus === 'delivered' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleTransition(c, 'completed', true)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirm &amp; Verify Delivery
                        </Button>
                      ) : null}

                      {(isVolunteerOrAdmin || isNgoOrAdmin) &&
                      c.collectionStatus !== 'completed' &&
                      c.collectionStatus !== 'failed' &&
                      c.collectionStatus !== 'cancelled' &&
                      c.collectionStatus !== 'pending' &&
                      c.collectionStatus !== 'assigned' &&
                      c.collectionStatus !== 'accepted' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTransition(c, 'failed')}
                          className="text-[#B91C1C] hover:bg-red-50"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Mark Failed
                        </Button>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Map & Verification Panel */}
          {selectedTask ? (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold text-[#202923]">
                    Pickup &amp; Destination Corridor
                  </h2>
                </CardHeader>
                <CardContent>
                  <LocationMap
                    pickupLat={selectedTask.pickupLat}
                    pickupLng={selectedTask.pickupLng}
                    pickupLabel={selectedTask.providerName}
                    deliveryLat={selectedTask.deliveryLat}
                    deliveryLng={selectedTask.deliveryLng}
                    deliveryLabel={selectedTask.ngoName}
                    heightClassName="h-56"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold text-[#202923]">
                    Notes &amp; Verification Inputs
                  </h2>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div>
                    <label
                      htmlFor="col-notes"
                      className="block font-medium text-[#202923] mb-1"
                    >
                      Collection / Handoff Notes
                    </label>
                    <input
                      id="col-notes"
                      type="text"
                      value={notesInput}
                      onChange={(e) => setNotesInput(e.target.value)}
                      placeholder="Optional handoff note..."
                      className="w-full h-8 px-2.5 border border-[#CBD3CD] rounded-md"
                    />
                  </div>
                  {isNgoOrAdmin ? (
                    <>
                      <div>
                        <label
                          htmlFor="col-weight"
                          className="block font-medium text-[#202923] mb-1"
                        >
                          Measured Weight (kg, optional)
                        </label>
                        <input
                          id="col-weight"
                          type="number"
                          step="0.1"
                          min="0"
                          value={weightInput}
                          onChange={(e) => setWeightInput(e.target.value)}
                          placeholder="Leave blank if not weighed"
                          className="w-full h-8 px-2.5 border border-[#CBD3CD] rounded-md"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="col-discrepancy"
                          className="block font-medium text-[#202923] mb-1"
                        >
                          Discrepancy Report (optional)
                        </label>
                        <input
                          id="col-discrepancy"
                          type="text"
                          value={discrepancyInput}
                          onChange={(e) => setDiscrepancyInput(e.target.value)}
                          placeholder="Report missing trays or temperature issue..."
                          className="w-full h-8 px-2.5 border border-[#CBD3CD] rounded-md"
                        />
                      </div>
                    </>
                  ) : null}
                  <p className="text-[11px] text-[#6B766F]">
                    Only deliveries confirmed as <strong>Completed &amp; Verified</strong> count
                    toward rescued-food impact metrics.
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
