'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, currentOrganisation, refreshStore } = useAppState();
  const [address, setAddress] = useState(currentOrganisation?.address ?? '');
  const [area, setArea] = useState(currentOrganisation?.area ?? '');
  const [capacity, setCapacity] = useState(
    String(currentOrganisation?.availableCapacityServings ?? 50)
  );
  const [availability, setAvailability] = useState('Flexible (08:00 – 22:00)');
  const [saving, setSaving] = useState(false);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setSaving(true);
    try {
      await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: {
            name: currentUser.name,
            phone: currentUser.phone,
            address: address.trim(),
            area: area.trim(),
            city: currentOrganisation?.city ?? 'Bengaluru',
            availability,
            preferredRadiusKm: 15,
            vehicleInfo: 'Two-wheeler / Car',
          },
          ...(currentOrganisation
            ? {
                organisation: {
                  name: currentOrganisation.name,
                  description: currentOrganisation.description || 'Verified Ripple-Bite partner',
                  contactName: currentUser.name,
                  contactPhone: currentUser.phone || '+91 80 0000 0000',
                  address: address.trim() || currentOrganisation.address,
                  area: area.trim() || currentOrganisation.area,
                  city: currentOrganisation.city || 'Bengaluru',
                  acceptedCategories: currentOrganisation.acceptedCategories,
                  totalCapacityServings: Number(capacity) || 50,
                  availableCapacityServings: Number(capacity) || 50,
                  operatingHours: currentOrganisation.operatingHours || '09:00 – 21:00',
                },
              }
            : {}),
        }),
      });
      await fetch('/api/onboarding/complete', { method: 'POST' });
      await refreshStore();
      router.push(getRoleDashboardPath(currentUser.role));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      pageTitle="Complete Your Onboarding"
      pageSubtitle="Confirm your service location and capacity so Ripple Intelligence can match you accurately."
      eyebrow="Account Onboarding"
    >
      <Card className="max-w-xl">
        <CardHeader className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#0F3D2E]" />
          <h2 className="font-display text-lg text-[#14201A]">
            {currentUser?.role === 'provider'
              ? 'Food Provider Setup'
              : currentUser?.role === 'ngo'
              ? 'NGO & Shelter Capacity Setup'
              : 'Volunteer Availability Setup'}
          </h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleComplete} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#0F3D2E] mb-1">
                Service Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address"
                className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#0F3D2E] mb-1">
                Locality / Area
              </label>
              <input
                type="text"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Indiranagar"
                className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
              />
            </div>
            {currentUser?.role === 'ngo' ? (
              <div>
                <label className="block font-semibold text-[#0F3D2E] mb-1">
                  Available Serving Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                />
              </div>
            ) : null}
            {currentUser?.role === 'volunteer' ? (
              <div>
                <label className="block font-semibold text-[#0F3D2E] mb-1">
                  Preferred Availability Window
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                />
              </div>
            ) : null}

            <Button type="submit" variant="accent" size="md" disabled={saving}>
              {saving ? 'Saving...' : 'Complete Onboarding & Continue'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
