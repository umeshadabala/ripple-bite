'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Settings, Shield } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { createOrganisationSchema } from '@/lib/validations/schemas';
import { ORGANISATION_TYPE_LABELS } from '@/lib/utils/format';
import type { OrganisationType } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function AdminDashboardPage() {
  const {
    store,
    impactSummary,
    addOrganisation,
    toggleOrgActive,
    toggleOrgVerified,
  } = useAppState();

  const [showAddOrg, setShowAddOrg] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<OrganisationType>('ngo');
  const [orgArea, setOrgArea] = useState('Indiranagar');
  const [orgAddress, setOrgAddress] = useState('12th Main Road, Indiranagar');
  const [orgCapacity, setOrgCapacity] = useState('40');
  const [orgError, setOrgError] = useState<string | null>(null);

  const handleAddOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: orgName.trim(),
      type: orgType,
      description: `Simulated ${ORGANISATION_TYPE_LABELS[orgType]} in ${orgArea}, Bengaluru.`,
      contactName: 'Demo Coordinator',
      contactPhone: '+91 80 4100 0999 (Demo)',
      contactEmail: 'org.demo@ripplebite.local',
      address: orgAddress.trim(),
      area: orgArea.trim(),
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.6412,
      acceptedCategories: ['prepared_meals' as const, 'bakery_pastry' as const],
      totalCapacityServings: Number(orgCapacity),
      availableCapacityServings: Number(orgCapacity),
      operatingHours: '09:00 – 21:00 IST',
    };
    const parsed = createOrganisationSchema.safeParse(payload);
    if (!parsed.success) {
      setOrgError(parsed.error.issues[0]?.message ?? 'Invalid organisation details.');
      return;
    }
    const res = await addOrganisation(parsed.data);
    if (!res.ok) {
      setOrgError(res.error ?? 'Failed to add organisation.');
      return;
    }
    setOrgName('');
    setOrgError(null);
    setShowAddOrg(false);
  };

  return (
    <AppShell
      pageTitle="Platform Admin Dashboard"
      pageSubtitle="Simulated Bengaluru network overview, organisation management, and demo controls"
      allowedRoles={['admin']}
      breadcrumbs={[{ label: 'Admin Dashboard' }]}
      headerActions={
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowAddOrg((v) => !v)}
          >
            <Plus className="w-4 h-4" />
            Add Demo Organisation
          </Button>
          <Link href="/settings">
            <Button variant="secondary" size="sm">
              <Settings className="w-4 h-4" />
              Demo Controls
            </Button>
          </Link>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Demo Organisations</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {store.organisations.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Total Donations</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {impactSummary.totalDonationsPublished}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Allocations</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {store.allocations.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Verified Rescued (Demo)</div>
            <div className="text-2xl font-semibold text-[#174B3A] mt-1">
              {impactSummary.verifiedServings} servings
            </div>
          </CardContent>
        </Card>
      </div>

      {showAddOrg ? (
        <Card className="mb-6 border-[#174B3A]">
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">
              Register Simulated Organisation
            </h2>
          </CardHeader>
          <CardContent>
            {orgError ? (
              <div className="mb-3 text-xs text-[#B91C1C] bg-red-50 border border-red-200 px-3 py-2 rounded">
                {orgError}
              </div>
            ) : null}
            <form onSubmit={handleAddOrg} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-[#202923] mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g., Seva Community Kitchen (Demo)"
                  className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-[#202923] mb-1">Type</label>
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value as OrganisationType)}
                  className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md bg-white"
                >
                  {Object.entries(ORGANISATION_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#202923] mb-1">Bengaluru Area</label>
                <input
                  type="text"
                  required
                  value={orgArea}
                  onChange={(e) => setOrgArea(e.target.value)}
                  className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-[#202923] mb-1">
                  Capacity (servings)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={orgCapacity}
                  onChange={(e) => setOrgCapacity(e.target.value)}
                  className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-[#202923] mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={orgAddress}
                  onChange={(e) => setOrgAddress(e.target.value)}
                  className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div className="sm:col-span-2 flex gap-2 pt-1">
                <Button type="submit" variant="primary" size="sm">
                  Save Organisation
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowAddOrg(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#174B3A]" />
            <h2 className="text-sm font-semibold text-[#202923]">
              Simulated Organisations Registry
            </h2>
          </div>
          <Badge variant="neutral">Illustrative Demo Data</Badge>
        </CardHeader>
        <CardContent className="divide-y divide-[#E2E7E3] p-0">
          {store.organisations.map((org) => (
            <div
              key={org.id}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-[#202923]">{org.name}</span>
                  <Badge variant={org.type === 'provider' ? 'orange' : 'forest'}>
                    {ORGANISATION_TYPE_LABELS[org.type]}
                  </Badge>
                  {!org.active ? <Badge variant="neutral">Inactive</Badge> : null}
                  {!org.verified ? <Badge variant="warning">Unverified</Badge> : null}
                </div>
                <div className="text-xs text-[#6B766F] mt-0.5">
                  {org.address}, {org.city} · Reliability {org.reliabilityScore}% · Capacity{' '}
                  {org.availableCapacityServings}/{org.totalCapacityServings}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toggleOrgActive(org.id)}
                >
                  {org.active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleOrgVerified(org.id)}
                >
                  {org.verified ? 'Unverify' : 'Verify'}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
