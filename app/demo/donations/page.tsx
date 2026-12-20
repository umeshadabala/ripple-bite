'use client';

import React, { useState } from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import type { DemoDonation } from '@/lib/demo/sandbox-data';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoDonationsPage() {
  const {
    state,
    createDonation,
    markReadyForPickup,
    cancelDonation,
    requestDonation,
  } = useDemo();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DemoDonation['category']>('Prepared Meals');
  const [servings, setServings] = useState('60');
  const [pickupLocation, setPickupLocation] = useState('Indiranagar 100ft Road');
  const [search, setSearch] = useState('');

  const filtered = state.donations.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.providerName.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(servings);
    if (!title.trim() || !Number.isFinite(qty) || qty <= 0) return;
    createDonation({
      title: title.trim(),
      category,
      servings: qty,
      pickupLocation: pickupLocation.trim() || 'Bengaluru',
      expiresAt: 'Today, 9:00 PM',
    });
    setTitle('');
    setServings('60');
  };

  return (
    <DemoShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#0F3D2E]">Sample Donations</h1>
          <input
            type="search"
            placeholder="Search sample donations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#0F3D2E]/20 bg-[#FFFDF8] text-sm w-full sm:w-64"
          />
        </div>

        {(state.persona === 'provider' || state.persona === 'admin') && (
          <form
            onSubmit={handleCreate}
            className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
          >
            <input
              type="text"
              placeholder="Food title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#0F3D2E]/20 bg-white text-sm"
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DemoDonation['category'])}
              className="px-3 py-2 rounded-lg border border-[#0F3D2E]/20 bg-white text-sm"
            >
              <option value="Prepared Meals">Prepared Meals</option>
              <option value="Bakery">Bakery</option>
              <option value="Produce">Produce</option>
              <option value="Packaged">Packaged</option>
            </select>
            <input
              type="number"
              min={1}
              placeholder="Servings"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#0F3D2E]/20 bg-white text-sm"
              required
            />
            <input
              type="text"
              placeholder="Pickup location"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#0F3D2E]/20 bg-white text-sm"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F3D2E] text-[#FBF6EC] text-sm font-semibold"
            >
              Publish Sample Batch
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-[#0F3D2E]">{d.title}</h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#DDEFE3] text-[#0F3D2E] font-medium">
                  {d.status}
                </span>
              </div>
              <p className="text-xs text-[#5E6B62]">
                {d.providerName} · {d.category} · {d.servings} servings
              </p>
              <p className="text-xs text-[#5E6B62]">
                {d.pickupLocation}, {d.city} · Expires: {d.expiresAt}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {state.persona === 'provider' && d.status === 'available' && (
                  <button
                    type="button"
                    onClick={() => markReadyForPickup(d.id)}
                    className="px-3 py-1 rounded bg-[#2BB5A0] text-[#14201A] text-xs font-semibold"
                  >
                    Mark Ready
                  </button>
                )}
                {state.persona === 'provider' &&
                  d.status !== 'cancelled' &&
                  d.status !== 'delivered' && (
                    <button
                      type="button"
                      onClick={() => cancelDonation(d.id)}
                      className="px-3 py-1 rounded bg-[#D64545] text-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                {state.persona === 'recipient' &&
                  (d.status === 'available' || d.status === 'ready_for_pickup') && (
                    <button
                      type="button"
                      onClick={() => requestDonation(d.id, d.servings)}
                      className="px-3 py-1 rounded bg-[#0F3D2E] text-[#FBF6EC] text-xs font-semibold"
                    >
                      Request {d.servings} Servings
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
