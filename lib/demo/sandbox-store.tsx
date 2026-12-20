'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialDemoState,
  DEMO_PERSONAS,
  type DemoDonation,
  type DemoPersona,
  type DemoState,
} from './sandbox-data';

const DEMO_STORAGE_KEY = 'rb_demo_state_v1';

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  selectPersona: (persona: DemoPersona) => void;
  clearPersona: () => void;
  createDonation: (input: {
    title: string;
    category: DemoDonation['category'];
    servings: number;
    pickupLocation: string;
    expiresAt: string;
  }) => void;
  markReadyForPickup: (donationId: string) => void;
  cancelDonation: (donationId: string) => void;
  requestDonation: (donationId: string, servingsRequested: number) => void;
  cancelRequest: (requestId: string) => void;
  respondToRequest: (requestId: string, accept: boolean) => void;
  acceptDelivery: (deliveryId: string) => void;
  advanceDelivery: (deliveryId: string) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createInitialDemoState(null));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
          setState(JSON.parse(raw) as DemoState);
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const value: DemoContextValue = {
    state,
    hydrated,
    selectPersona: (persona) => setState((prev) => ({ ...prev, persona })),
    clearPersona: () => setState((prev) => ({ ...prev, persona: null })),
    createDonation: (input) =>
      setState((prev) => {
        const newDon: DemoDonation = {
          id: `demo-don-${Date.now()}`,
          title: input.title,
          providerName: DEMO_PERSONAS.provider.organisationName,
          category: input.category,
          servings: input.servings,
          pickupLocation: input.pickupLocation,
          city: 'Bengaluru',
          expiresAt: input.expiresAt,
          status: 'available',
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          donations: [newDon, ...prev.donations],
          activities: [
            {
              id: `demo-act-${Date.now()}`,
              actor: DEMO_PERSONAS.provider.name,
              message: `Published simulated donation "${input.title}" (${input.servings} servings).`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      }),
    markReadyForPickup: (donationId) =>
      setState((prev) => ({
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === donationId && d.status === 'available'
            ? { ...d, status: 'ready_for_pickup' }
            : d
        ),
      })),
    cancelDonation: (donationId) =>
      setState((prev) => ({
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === donationId ? { ...d, status: 'cancelled' } : d
        ),
      })),
    requestDonation: (donationId, servingsRequested) =>
      setState((prev) => {
        const don = prev.donations.find((d) => d.id === donationId);
        if (!don || don.status === 'cancelled' || don.status === 'delivered') return prev;
        return {
          ...prev,
          donations: prev.donations.map((d) =>
            d.id === donationId ? { ...d, status: 'requested' } : d
          ),
          requests: [
            {
              id: `demo-req-${Date.now()}`,
              donationId,
              donationTitle: don.title,
              ngoName: DEMO_PERSONAS.recipient.organisationName,
              servingsRequested: Math.min(servingsRequested, don.servings),
              status: 'pending',
              createdAt: new Date().toISOString(),
            },
            ...prev.requests,
          ],
          activities: [
            {
              id: `demo-act-${Date.now()}`,
              actor: DEMO_PERSONAS.recipient.organisationName,
              message: `Requested ${Math.min(servingsRequested, don.servings)} servings of "${don.title}".`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      }),
    cancelRequest: (requestId) =>
      setState((prev) => ({
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === requestId && r.status === 'pending' ? { ...r, status: 'cancelled' } : r
        ),
      })),
    respondToRequest: (requestId, accept) =>
      setState((prev) => {
        const req = prev.requests.find((r) => r.id === requestId);
        if (!req || req.status !== 'pending') return prev;
        const don = prev.donations.find((d) => d.id === req.donationId);
        return {
          ...prev,
          requests: prev.requests.map((r) =>
            r.id === requestId ? { ...r, status: accept ? 'accepted' : 'rejected' } : r
          ),
          donations: prev.donations.map((d) =>
            d.id === req.donationId
              ? { ...d, status: accept ? 'accepted' : 'available' }
              : d
          ),
          deliveries:
            accept && don
              ? [
                  {
                    id: `demo-del-${Date.now()}`,
                    donationId: don.id,
                    donationTitle: don.title,
                    pickupLocation: `${don.pickupLocation}, ${don.city}`,
                    dropoffLocation: `${req.ngoName}, Bengaluru`,
                    volunteerName: null,
                    status: 'unassigned',
                    updatedAt: new Date().toISOString(),
                  },
                  ...prev.deliveries,
                ]
              : prev.deliveries,
          activities: [
            {
              id: `demo-act-${Date.now()}`,
              actor: DEMO_PERSONAS.provider.name,
              message: `${accept ? 'Accepted' : 'Rejected'} request from ${req.ngoName} for "${req.donationTitle}".`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      }),
    acceptDelivery: (deliveryId) =>
      setState((prev) => ({
        ...prev,
        deliveries: prev.deliveries.map((del) =>
          del.id === deliveryId && del.status === 'unassigned'
            ? {
                ...del,
                volunteerName: DEMO_PERSONAS.volunteer.name,
                status: 'assigned',
                updatedAt: new Date().toISOString(),
              }
            : del
        ),
      })),
    advanceDelivery: (deliveryId) =>
      setState((prev) => {
        const del = prev.deliveries.find((d) => d.id === deliveryId);
        if (!del) return prev;
        const nextStatus =
          del.status === 'assigned'
            ? 'picked_up'
            : del.status === 'picked_up'
              ? 'completed'
              : del.status;
        return {
          ...prev,
          deliveries: prev.deliveries.map((d) =>
            d.id === deliveryId
              ? { ...d, status: nextStatus, updatedAt: new Date().toISOString() }
              : d
          ),
          donations: prev.donations.map((don) =>
            don.id === del.donationId
              ? {
                  ...don,
                  status: nextStatus === 'completed' ? 'delivered' : 'in_transit',
                }
              : don
          ),
          activities: [
            {
              id: `demo-act-${Date.now()}`,
              actor: DEMO_PERSONAS.volunteer.name,
              message:
                nextStatus === 'completed'
                  ? `Completed simulated delivery of "${del.donationTitle}".`
                  : `Picked up "${del.donationTitle}" for simulated delivery.`,
              timestamp: new Date().toISOString(),
            },
            ...prev.activities,
          ],
        };
      }),
    resetDemo: () =>
      setState((prev) => {
        const fresh = createInitialDemoState(prev.persona);
        try {
          window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
        } catch {
          // ignore
        }
        return fresh;
      }),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider');
  return ctx;
}
