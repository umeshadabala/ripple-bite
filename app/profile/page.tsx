'use client';

import { useState } from 'react';
import { CheckCircle2, UserCog } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { FOOD_CATEGORY_LABELS } from '@/lib/utils/format';
import type { FoodCategory } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function ProfilePage() {
  const { currentUser, currentOrganisation, refreshStore } = useAppState();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [address, setAddress] = useState(currentOrganisation?.address ?? '');
  const [area, setArea] = useState(currentOrganisation?.area ?? '');
  const [city, setCity] = useState(currentOrganisation?.city ?? 'Bengaluru');
  const [availability, setAvailability] = useState('Flexible (08:00 – 22:00 IST)');
  const [radiusKm, setRadiusKm] = useState('15');
  const [vehicleInfo, setVehicleInfo] = useState('Two-wheeler / Compact Car');

  const [orgName, setOrgName] = useState(currentOrganisation?.name ?? '');
  const [orgDesc, setOrgDesc] = useState(currentOrganisation?.description ?? '');
  const [orgTotalCap, setOrgTotalCap] = useState(
    String(currentOrganisation?.totalCapacityServings ?? 50)
  );
  const [orgAvailCap, setOrgAvailCap] = useState(
    String(currentOrganisation?.availableCapacityServings ?? 50)
  );
  const [orgHours, setOrgHours] = useState(
    currentOrganisation?.operatingHours ?? '09:00 – 21:00 IST'
  );
  const [orgCategories, setOrgCategories] = useState<FoodCategory[]>(
    currentOrganisation?.acceptedCategories ?? ['prepared_meals']
  );

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleCategory = (cat: FoodCategory) => {
    setOrgCategories((prev) =>
      prev.includes(cat)
        ? prev.length > 1
          ? prev.filter((c) => c !== cat)
          : prev
        : [...prev, cat]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const payload: Record<string, unknown> = {
      user: {
        name: name.trim() || currentUser?.name || 'User',
        phone: phone.trim(),
        address: address.trim(),
        area: area.trim(),
        city: city.trim(),
        availability: availability.trim(),
        preferredRadiusKm: Number(radiusKm) || 15,
        vehicleInfo: vehicleInfo.trim(),
      },
    };

    if (currentOrganisation) {
      payload.organisation = {
        name: orgName.trim() || currentOrganisation.name,
        description: orgDesc.trim() || currentOrganisation.description,
        contactName: name.trim() || currentOrganisation.contactName,
        contactPhone: phone.trim() || currentOrganisation.contactPhone,
        address: address.trim() || currentOrganisation.address,
        area: area.trim() || currentOrganisation.area,
        city: city.trim() || currentOrganisation.city,
        acceptedCategories: orgCategories,
        totalCapacityServings: Number(orgTotalCap) || currentOrganisation.totalCapacityServings,
        availableCapacityServings:
          Number(orgAvailCap) || currentOrganisation.availableCapacityServings,
        operatingHours: orgHours.trim() || currentOrganisation.operatingHours,
      };
    }

    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? 'Failed to save profile.');
      return;
    }

    await refreshStore();
    setSaved(true);
  };

  return (
    <AppShell
      pageTitle="Profile & Organisation Settings"
      pageSubtitle="Edit your contact details, volunteer preferences, or organisation capacity"
      breadcrumbs={[{ label: 'Profile' }]}
    >
      <div className="max-w-3xl space-y-5">
        {saved ? (
          <div className="bg-[#DDEFE3] border border-[#CBE3D4] text-[#0F3D2E] text-xs px-4 py-3 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile and organisation settings saved to the database.</span>
          </div>
        ) : null}
        {error ? (
          <div className="bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSave} className="space-y-5">
          <Card>
            <CardHeader className="flex items-center gap-2">
              <UserCog className="w-4 h-4 text-[#0F3D2E]" />
              <h2 className="text-sm font-semibold text-[#14201A]">User &amp; Volunteer Details</h2>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Availability Window</label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Preferred Radius (km)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium mb-1">Vehicle / Transport Info</label>
                <input
                  type="text"
                  value={vehicleInfo}
                  onChange={(e) => setVehicleInfo(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
            </CardContent>
          </Card>

          {currentOrganisation ? (
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-[#14201A]">
                  Organisation Profile ({currentOrganisation.name})
                </h2>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Organisation Name</label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Description</label>
                  <textarea
                    rows={2}
                    required
                    value={orgDesc}
                    onChange={(e) => setOrgDesc(e.target.value)}
                    className="w-full p-2.5 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Area / Locality</label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Total Capacity (servings)</label>
                  <input
                    type="number"
                    min={1}
                    value={orgTotalCap}
                    onChange={(e) => setOrgTotalCap(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Available Capacity (servings)</label>
                  <input
                    type="number"
                    min={0}
                    value={orgAvailCap}
                    onChange={(e) => setOrgAvailCap(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium mb-1">Operating Hours</label>
                  <input
                    type="text"
                    value={orgHours}
                    onChange={(e) => setOrgHours(e.target.value)}
                    className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <span className="block font-medium mb-1.5">Accepted Food Categories</span>
                  <div className="flex flex-wrap gap-2">
                    {(Object.entries(FOOD_CATEGORY_LABELS) as [FoodCategory, string][]).map(
                      ([cat, label]) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer ${
                            orgCategories.includes(cat)
                              ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                              : 'bg-white text-[#5E6B62] border-[#BFCBC2]'
                          }`}
                        >
                          {label}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Button type="submit" variant="primary" size="md">
            Save Profile Changes
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
