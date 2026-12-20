'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  Eye,
  PackagePlus,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { listDonations } from '@/lib/services/donation-service';
import { createDonationSchema, editDonationSchema } from '@/lib/validations/schemas';
import {
  DONATION_STATUS_LABELS,
  FOOD_CATEGORY_LABELS,
  formatShortDateTime,
  STORAGE_TYPE_LABELS,
  URGENCY_LABELS,
} from '@/lib/utils/format';
import type {
  Donation,
  DonationStatus,
  FoodCategory,
  StorageType,
  UrgencyLevel,
} from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function DonationsPage() {
  const {
    store,
    currentUser,
    currentOrganisation,
    publishDonation,
    modifyDonation,
    cancelPublishedDonation,
  } = useAppState();

  const isProviderOrAdmin =
    currentUser?.role === 'provider' || currentUser?.role === 'admin';
  const isNgo = currentUser?.role === 'ngo';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<DonationStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'deadline_asc' | 'servings_desc'>(
    isNgo ? 'deadline_asc' : 'newest'
  );
  const [availableOnly, setAvailableOnly] = useState(isNgo);

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('prepared_meals');
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [latInput, setLatInput] = useState(
    currentOrganisation?.latitude ? String(currentOrganisation.latitude) : '12.9716'
  );
  const [lngInput, setLngInput] = useState(
    currentOrganisation?.longitude ? String(currentOrganisation.longitude) : '77.6412'
  );
  const [servingsAvailable, setServingsAvailable] = useState('60');
  const [preparedAt, setPreparedAt] = useState('');
  const [pickupDeadline, setPickupDeadline] = useState('');
  const [storageType, setStorageType] = useState<StorageType>('hot_held');
  const [allergensText, setAllergensText] = useState('Dairy (Ghee)');
  const [pickupAddress, setPickupAddress] = useState(
    currentOrganisation?.address ?? '100 Feet Road, Indiranagar'
  );
  const [area, setArea] = useState(currentOrganisation?.area ?? 'Indiranagar');
  const [city, setCity] = useState(currentOrganisation?.city ?? 'Bengaluru');
  const [urgency, setUrgency] = useState<UrgencyLevel>('high');

  // Edit modal state
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editServings, setEditServings] = useState('');
  const [editDeadline, setEditDeadline] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const donations = listDonations(store, {
    search,
    category: categoryFilter,
    status: statusFilter,
    sortBy,
    availableOnly,
  });

  const buildCreatePayload = () => ({
    title: title.trim(),
    description: description.trim(),
    foodCategory,
    customCategory: useCustomCategory && customCategoryName.trim() ? customCategoryName.trim() : null,
    pickupInstructions: pickupInstructions.trim(),
    servingsAvailable: Number(servingsAvailable),
    preparedAt: new Date(preparedAt).toISOString(),
    pickupDeadline: new Date(pickupDeadline).toISOString(),
    storageType,
    allergens: allergensText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    pickupAddress: pickupAddress.trim(),
    area: area.trim(),
    city: city.trim(),
    latitude: latInput.trim() !== '' && !Number.isNaN(Number(latInput)) ? Number(latInput) : null,
    longitude: lngInput.trim() !== '' && !Number.isNaN(Number(lngInput)) ? Number(lngInput) : null,
    urgency,
  });

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createDonationSchema.safeParse(buildCreatePayload());
    if (!parsed.success) {
      setFeedback({
        type: 'err',
        text: parsed.error.issues[0]?.message ?? 'Please check the form fields.',
      });
      return;
    }
    if (new Date(parsed.data.pickupDeadline).getTime() <= Date.now()) {
      setFeedback({ type: 'err', text: 'Pickup deadline must be in the future.' });
      return;
    }
    setFeedback(null);
    setReviewMode(true);
  };

  const handleConfirmPublish = async () => {
    const res = await publishDonation(buildCreatePayload());
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Failed to publish donation.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Published "${title.trim()}" (${servingsAvailable} servings). Ripple Intelligence is ready to match recipients.`,
    });
    setTitle('');
    setDescription('');
    setReviewMode(false);
    setShowCreateForm(false);
  };

  const startEdit = (d: Donation) => {
    setEditingDonation(d);
    setEditTitle(d.title);
    setEditDescription(d.description);
    setEditServings(String(d.servingsAvailable));
    setEditDeadline(toLocalInputValue(new Date(d.pickupDeadline)));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDonation) return;
    const payload = {
      title: editTitle.trim(),
      description: editDescription.trim(),
      servingsAvailable: Number(editServings),
      pickupDeadline: new Date(editDeadline).toISOString(),
      storageType: editingDonation.storageType,
      allergens: editingDonation.allergens,
      pickupAddress: editingDonation.pickupAddress,
      urgency: editingDonation.urgency,
    };
    const parsed = editDonationSchema.safeParse(payload);
    if (!parsed.success) {
      setFeedback({
        type: 'err',
        text: parsed.error.issues[0]?.message ?? 'Invalid edit fields.',
      });
      return;
    }
    const res = await modifyDonation(editingDonation.id, parsed.data);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Could not update donation.' });
      return;
    }
    setFeedback({ type: 'ok', text: `Updated "${payload.title}".` });
    setEditingDonation(null);
  };

  const handleCancelDonation = async (d: Donation) => {
    const res = await cancelPublishedDonation(d.id);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Cannot cancel donation.' });
      return;
    }
    setFeedback({
      type: 'ok',
      text: `Cancelled "${d.title}". Open allocations were released and NGO capacity restored.`,
    });
  };

  return (
    <AppShell
      pageTitle="Surplus Donations"
      pageSubtitle={
        isNgo
          ? 'Discover available surplus food batches, inspect food safety details, and review matches'
          : 'Publish surplus food batches, edit permitted details, and track allocations'
      }
      allowedRoles={['provider', 'ngo', 'admin']}
      breadcrumbs={[{ label: 'Surplus Donations' }]}
      headerActions={
        isProviderOrAdmin ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              const nextOpen = !showCreateForm;
              if (nextOpen) {
                setPreparedAt(toLocalInputValue(new Date(Date.now() - 30 * 60 * 1000)));
                setPickupDeadline(toLocalInputValue(new Date(Date.now() + 4 * 3600 * 1000)));
              }
              setShowCreateForm(nextOpen);
              setReviewMode(false);
              setFeedback(null);
            }}
          >
            <PackagePlus className="w-4 h-4" />
            {showCreateForm ? 'Close Form' : 'Publish Surplus Donation'}
          </Button>
        ) : undefined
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

      {/* Create Donation Workflow */}
      {showCreateForm && isProviderOrAdmin ? (
        <Card className="mb-6 border-[#174B3A]">
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">
              {reviewMode ? 'Review Surplus Donation Before Publishing' : 'Create Surplus Donation'}
            </h2>
            <p className="text-xs text-[#6B766F]">
              {reviewMode
                ? 'Verify food safety, storage, and pickup deadline details.'
                : 'Enter food details, servings, storage conditions, allergens, and pickup window.'}
            </p>
          </CardHeader>
          <CardContent>
            {reviewMode ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAF7] p-4 rounded-md border border-[#E2E7E3]">
                  <div>
                    <span className="text-[#6B766F]">Title:</span>{' '}
                    <strong className="text-[#202923]">{title}</strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Category:</span>{' '}
                    <strong className="text-[#202923]">
                      {FOOD_CATEGORY_LABELS[foodCategory]}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Quantity:</span>{' '}
                    <strong className="text-[#174B3A]">{servingsAvailable} servings</strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Storage:</span>{' '}
                    <strong className="text-[#202923]">
                      {STORAGE_TYPE_LABELS[storageType]}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Pickup Deadline:</span>{' '}
                    <strong className="text-[#202923]">
                      {formatShortDateTime(new Date(pickupDeadline).toISOString())}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#6B766F]">Allergens:</span>{' '}
                    <strong className="text-[#202923]">{allergensText || 'None declared'}</strong>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[#6B766F]">Pickup Location:</span>{' '}
                    <strong className="text-[#202923]">
                      {pickupAddress}, {area}, {city}
                    </strong>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="primary" size="sm" onClick={handleConfirmPublish}>
                    Confirm &amp; Publish Donation
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setReviewMode(false)}>
                    Back to Edit
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="don-title" className="block text-xs font-medium text-[#202923] mb-1">
                    Donation Title
                  </label>
                  <input
                    id="don-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Surplus Prepared Veg Pulao & Raita Trays"
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="don-desc" className="block text-xs font-medium text-[#202923] mb-1">
                    Food &amp; Packaging Description
                  </label>
                  <textarea
                    id="don-desc"
                    required
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe meal items, container sealing, and handling notes..."
                    className="w-full p-2.5 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-cat" className="block text-xs font-medium text-[#202923] mb-1">
                    Food Category
                  </label>
                  <select
                    id="don-cat"
                    value={useCustomCategory ? 'other' : foodCategory}
                    onChange={(e) => {
                      if (e.target.value === 'other') {
                        setUseCustomCategory(true);
                        setFoodCategory('prepared_meals');
                      } else {
                        setUseCustomCategory(false);
                        setFoodCategory(e.target.value as FoodCategory);
                      }
                    }}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md bg-white"
                  >
                    {Object.entries(FOOD_CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                    <option value="other">Other (Custom Category)</option>
                  </select>
                  {useCustomCategory ? (
                    <input
                      type="text"
                      required
                      value={customCategoryName}
                      onChange={(e) => setCustomCategoryName(e.target.value)}
                      placeholder="Enter custom category (e.g., Festive Sweets)"
                      className="mt-2 w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                    />
                  ) : null}
                </div>

                <div>
                  <label htmlFor="don-servings" className="block text-xs font-medium text-[#202923] mb-1">
                    Servings Available
                  </label>
                  <input
                    id="don-servings"
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={servingsAvailable}
                    onChange={(e) => setServingsAvailable(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-prep" className="block text-xs font-medium text-[#202923] mb-1">
                    Preparation Time
                  </label>
                  <input
                    id="don-prep"
                    type="datetime-local"
                    required
                    value={preparedAt}
                    onChange={(e) => setPreparedAt(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-deadline" className="block text-xs font-medium text-[#202923] mb-1">
                    Pickup Deadline
                  </label>
                  <input
                    id="don-deadline"
                    type="datetime-local"
                    required
                    value={pickupDeadline}
                    onChange={(e) => setPickupDeadline(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-storage" className="block text-xs font-medium text-[#202923] mb-1">
                    Storage Conditions
                  </label>
                  <select
                    id="don-storage"
                    value={storageType}
                    onChange={(e) => setStorageType(e.target.value as StorageType)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md bg-white"
                  >
                    {Object.entries(STORAGE_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="don-urgency" className="block text-xs font-medium text-[#202923] mb-1">
                    Pickup Urgency
                  </label>
                  <select
                    id="don-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md bg-white"
                  >
                    {Object.entries(URGENCY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="don-allergens" className="block text-xs font-medium text-[#202923] mb-1">
                    Declared Allergens (comma-separated)
                  </label>
                  <input
                    id="don-allergens"
                    type="text"
                    value={allergensText}
                    onChange={(e) => setAllergensText(e.target.value)}
                    placeholder="e.g., Dairy, Nuts, Gluten"
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-address" className="block text-xs font-medium text-[#202923] mb-1">
                    Pickup Address
                  </label>
                  <input
                    id="don-address"
                    type="text"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-area" className="block text-xs font-medium text-[#202923] mb-1">
                    Area / Locality
                  </label>
                  <input
                    id="don-area"
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-city" className="block text-xs font-medium text-[#202923] mb-1">
                    City
                  </label>
                  <input
                    id="don-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-lat" className="block text-xs font-medium text-[#202923] mb-1">
                    Latitude (optional)
                  </label>
                  <input
                    id="don-lat"
                    type="text"
                    value={latInput}
                    onChange={(e) => setLatInput(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="don-lng" className="block text-xs font-medium text-[#202923] mb-1">
                    Longitude (optional)
                  </label>
                  <input
                    id="don-lng"
                    type="text"
                    value={lngInput}
                    onChange={(e) => setLngInput(e.target.value)}
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="don-instr" className="block text-xs font-medium text-[#202923] mb-1">
                    Additional Pickup Instructions (optional)
                  </label>
                  <input
                    id="don-instr"
                    type="text"
                    value={pickupInstructions}
                    onChange={(e) => setPickupInstructions(e.target.value)}
                    placeholder="e.g., Ask for Chef Aarav at the rear loading bay"
                    className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                  />
                </div>

                <div className="md:col-span-2 flex items-center gap-2 pt-2">
                  <Button type="submit" variant="primary" size="sm">
                    Review Donation
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      ) : null}

      {/* Edit Modal */}
      {editingDonation ? (
        <Card className="mb-6 border-[#EA580C]">
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">
              Edit Donation: {editingDonation.title}
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveEdit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#202923] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#202923] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 text-sm border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202923] mb-1">
                  Total Servings
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editServings}
                  onChange={(e) => setEditServings(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202923] mb-1">
                  Pickup Deadline
                </label>
                <input
                  type="datetime-local"
                  required
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                  className="w-full h-9 px-3 text-sm border border-[#CBD3CD] rounded-md"
                />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" variant="primary" size="sm">
                  Save Changes
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditingDonation(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Search, Filter & Sort Toolbar */}
      <div className="bg-white border border-[#E2E7E3] rounded-lg p-4 mb-5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6B766F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, provider, or area..."
            aria-label="Search surplus donations"
            className="w-full h-9 pl-9 pr-3 text-sm bg-[#F8FAF7] border border-[#CBD3CD] rounded-md text-[#202923]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as FoodCategory | 'all')}
            className="h-9 px-2.5 bg-white border border-[#CBD3CD] rounded-md"
          >
            <option value="all">All categories</option>
            {Object.entries(FOOD_CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as DonationStatus | 'all')}
            className="h-9 px-2.5 bg-white border border-[#CBD3CD] rounded-md"
          >
            <option value="all">All statuses</option>
            {Object.entries(DONATION_STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort donations"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'newest' | 'deadline_asc' | 'servings_desc')
            }
            className="h-9 px-2.5 bg-white border border-[#CBD3CD] rounded-md"
          >
            <option value="newest">Sort: Newest</option>
            <option value="deadline_asc">Sort: Earliest Deadline</option>
            <option value="servings_desc">Sort: Most Servings</option>
          </select>

          <label className="inline-flex items-center gap-1.5 px-2.5 h-9 border border-[#CBD3CD] rounded-md bg-[#F8FAF7] cursor-pointer">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />
            <span>Available only</span>
          </label>
        </div>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="No donations match your criteria"
          description="Adjust your filters or publish a new surplus donation."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setStatusFilter('all');
                setAvailableOnly(false);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {donations.map((d) => {
            const canEditOrCancel =
              isProviderOrAdmin &&
              d.status !== 'cancelled' &&
              d.status !== 'completed' &&
              d.status !== 'delivered' &&
              d.status !== 'collected' &&
              d.status !== 'expired';

            return (
              <Card key={d.id}>
                <CardContent className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/donations/${d.id}`}
                        className="text-base font-semibold text-[#202923] hover:text-[#174B3A] hover:underline"
                      >
                        {d.title}
                      </Link>
                      <Badge
                        variant={
                          d.status === 'completed' || d.status === 'delivered'
                            ? 'success'
                            : d.status === 'cancelled' || d.status === 'expired'
                            ? 'neutral'
                            : 'orange'
                        }
                      >
                        {DONATION_STATUS_LABELS[d.status]}
                      </Badge>
                      <Badge variant="neutral">
                        {d.customCategory ? d.customCategory : FOOD_CATEGORY_LABELS[d.foodCategory]}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#6B766F] max-w-2xl">{d.description}</p>
                    <div className="text-xs text-[#6B766F] flex flex-wrap gap-x-4 gap-y-1 pt-1">
                      <span>
                        <strong className="text-[#202923]">Provider:</strong> {d.providerName}
                      </span>
                      <span>
                        <strong className="text-[#202923]">Storage:</strong>{' '}
                        {STORAGE_TYPE_LABELS[d.storageType]}
                      </span>
                      <span>
                        <strong className="text-[#202923]">Allergens:</strong>{' '}
                        {d.allergens.length > 0 ? d.allergens.join(', ') : 'None declared'}
                      </span>
                      <span>
                        <strong className="text-[#202923]">Deadline:</strong>{' '}
                        {formatShortDateTime(d.pickupDeadline)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap lg:flex-col items-end justify-between gap-2 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E2E7E3]">
                    <div className="text-right">
                      <div className="text-lg font-semibold text-[#174B3A]">
                        {d.servingsRemaining} / {d.servingsAvailable}
                      </div>
                      <div className="text-[11px] text-[#6B766F]">servings remaining</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link href={`/donations/${d.id}`}>
                        <Button variant="secondary" size="sm">
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </Button>
                      </Link>
                      {d.servingsRemaining > 0 &&
                      d.status !== 'cancelled' &&
                      d.status !== 'expired' ? (
                        <Link href={`/matches?donationId=${d.id}`}>
                          <Button variant="primary" size="sm">
                            <Sparkles className="w-3.5 h-3.5" />
                            Match
                          </Button>
                        </Link>
                      ) : null}
                      {canEditOrCancel ? (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => startEdit(d)}>
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCancelDonation(d)}
                            className="text-[#B91C1C] hover:bg-red-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel
                          </Button>
                        </>
                      ) : null}
                    </div>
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
