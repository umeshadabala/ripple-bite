'use client';

import React from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoDeliveriesPage() {
  const { state, acceptDelivery, advanceDelivery } = useDemo();

  return (
    <DemoShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Simulated Deliveries</h1>
        <div className="space-y-3">
          {state.deliveries.map((del) => (
            <div
              key={del.id}
              className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-[#0F3D2E]">{del.donationTitle}</p>
                <p className="text-xs text-[#5E6B62]">
                  {del.pickupLocation} → {del.dropoffLocation}
                </p>
                <p className="text-xs text-[#14201A] mt-1">
                  Status: <strong>{del.status}</strong>{' '}
                  {del.volunteerName ? `· ${del.volunteerName}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                {del.status === 'unassigned' && (
                  <button
                    type="button"
                    onClick={() => acceptDelivery(del.id)}
                    className="px-3 py-1.5 rounded bg-[#0F3D2E] text-[#FBF6EC] text-xs font-semibold"
                  >
                    Accept Delivery
                  </button>
                )}
                {(del.status === 'assigned' || del.status === 'picked_up') && (
                  <button
                    type="button"
                    onClick={() => advanceDelivery(del.id)}
                    className="px-3 py-1.5 rounded bg-[#2BB5A0] text-[#14201A] text-xs font-semibold"
                  >
                    {del.status === 'assigned' ? 'Mark Picked Up' : 'Mark Completed'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DemoShell>
  );
}
