import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getHybridConfig } from '@/lib/config/env';
import { getMatchRecommendationsForDonation } from '@/lib/services/matching-service';
import { VALID_COLLECTION_TRANSITIONS } from '@/lib/services/collection-service';
import { isDeadlineExpired } from '@/lib/utils/format';
import type { ActivityLogInput, IRippleRepository } from './types';
import type {
  Allocation,
  AppNotification,
  CollectionStatus,
  CollectionTask,
  Donation,
  FoodCategory,
  ImpactRecord,
  Organisation,
  User,
  UserRole,
} from '@/types';
import type { CreateDonationInput, EditDonationInput } from '@/lib/services/donation-service';
import type { CreateOrganisationInput } from '@/lib/services/organisation-service';

export class SupabaseRepository implements IRippleRepository {
  readonly dataMode = 'supabase' as const;

  private getAdminClient(): SupabaseClient {
    const cfg = getHybridConfig('live');
    return createClient(cfg.supabaseUrl, cfg.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  async getBootstrap(authUser: User | null) {
    const cfg = getHybridConfig('live');
    if (!authUser) {
      return {
        environmentMode: 'live' as const,
        dataMode: 'supabase' as const,
        appEnv: cfg.appEnv,
        store: {
          version: 2,
          lastUpdatedAt: new Date().toISOString(),
          isSimulatedDemo: true as const,
          users: [],
          organisations: [],
          donations: [],
          allocations: [],
          collections: [],
          impactRecords: [],
          notifications: [],
        },
      };
    }

    const client = this.getAdminClient();
    const [orgsRes, listingsRes, allocsRes, colsRes, impactRes, notifRes] =
      await Promise.all([
        client.from('organisations').select('*').order('created_at', { ascending: false }),
        client.from('food_listings').select('*').order('created_at', { ascending: false }),
        client.from('allocations').select('*').order('created_at', { ascending: false }),
        client.from('collections').select('*').order('created_at', { ascending: false }),
        client.from('impact_records').select('*').order('verified_at', { ascending: false }),
        client.from('notifications').select('*').order('created_at', { ascending: false }).limit(50),
      ]);

    const organisations: Organisation[] = (orgsRes.data ?? []).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      type: r.organisation_type as Organisation['type'],
      description: String(r.description ?? ''),
      contactName: String(r.contact_email ?? ''),
      contactPhone: String(r.contact_phone ?? ''),
      contactEmail: String(r.contact_email ?? ''),
      address: String(r.address ?? ''),
      area: String(r.area ?? ''),
      city: String(r.city ?? ''),
      latitude: r.latitude !== null ? Number(r.latitude) : null,
      longitude: r.longitude !== null ? Number(r.longitude) : null,
      verified: r.verification_status === 'verified',
      acceptedCategories: (r.accepted_categories ?? []) as FoodCategory[],
      totalCapacityServings: Number(r.total_capacity_servings ?? 0),
      availableCapacityServings: Number(r.available_capacity_servings ?? 0),
      reliabilityScore: Number(r.reliability_score ?? 85),
      active: Boolean(r.active),
      operatingHours: String(r.operating_hours ?? ''),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));

    const orgNameById = new Map(organisations.map((o) => [o.id, o.name]));

    let donations: Donation[] = (listingsRes.data ?? []).map((r) => ({
      id: String(r.id),
      providerOrganisationId: String(r.provider_organisation_id),
      providerName: orgNameById.get(String(r.provider_organisation_id)) ?? 'Provider',
      title: String(r.title),
      description: String(r.description),
      foodCategory: r.food_category as FoodCategory,
      customCategory: r.custom_category ? String(r.custom_category) : null,
      pickupInstructions: String(r.special_instructions ?? ''),
      servingsAvailable: Number(r.servings_available),
      servingsRemaining: Number(r.servings_remaining),
      preparedAt: String(r.prepared_at),
      pickupDeadline: String(r.pickup_deadline),
      storageType: r.storage_type as Donation['storageType'],
      allergens: (r.allergens ?? []) as string[],
      pickupAddress: String(r.pickup_address),
      area: String(r.area ?? ''),
      city: String(r.city ?? ''),
      latitude: r.latitude !== null ? Number(r.latitude) : null,
      longitude: r.longitude !== null ? Number(r.longitude) : null,
      urgency: r.urgency as Donation['urgency'],
      status: r.status as Donation['status'],
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));

    const donById = new Map(donations.map((d) => [d.id, d]));

    let allocations: Allocation[] = (allocsRes.data ?? []).map((r) => {
      const don = donById.get(String(r.food_listing_id));
      return {
        id: String(r.id),
        donationId: String(r.food_listing_id),
        donationTitle: don?.title ?? 'Food Listing',
        providerOrganisationId: don?.providerOrganisationId ?? '',
        ngoId: String(r.ngo_organisation_id),
        ngoName: orgNameById.get(String(r.ngo_organisation_id)) ?? 'NGO',
        allocatedServings: Number(r.servings_allocated),
        status: r.status as Allocation['status'],
        matchScore: Number(r.matching_score ?? 0),
        matchReasons: (r.matching_explanation ?? []) as string[],
        acceptedByUserId: r.accepted_by_profile_id ? String(r.accepted_by_profile_id) : null,
        acceptedAt: r.accepted_at ? String(r.accepted_at) : null,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    });

    const allocById = new Map(allocations.map((a) => [a.id, a]));

    let collections: CollectionTask[] = (colsRes.data ?? []).map((r) => {
      const alloc = allocById.get(String(r.allocation_id));
      const don = alloc ? donById.get(alloc.donationId) : undefined;
      const ngo = alloc ? organisations.find((o) => o.id === alloc.ngoId) : undefined;
      return {
        id: String(r.id),
        allocationId: String(r.allocation_id),
        donationId: alloc?.donationId ?? '',
        donationTitle: alloc?.donationTitle ?? 'Collection',
        providerName: don?.providerName ?? 'Provider',
        ngoId: alloc?.ngoId ?? '',
        ngoName: alloc?.ngoName ?? 'NGO',
        servingsCount: alloc?.allocatedServings ?? 0,
        volunteerId: r.volunteer_id ? String(r.volunteer_id) : null,
        volunteerName: r.volunteer_id ? 'Assigned Volunteer' : null,
        collectionStatus: r.status as CollectionStatus,
        pickupAddress: String(r.pickup_address),
        pickupLat: don?.latitude ?? null,
        pickupLng: don?.longitude ?? null,
        deliveryAddress: String(r.delivery_address),
        deliveryLat: ngo?.latitude ?? null,
        deliveryLng: ngo?.longitude ?? null,
        scheduledPickupAt: String(r.scheduled_pickup_at),
        actualPickupAt: r.actual_pickup_at ? String(r.actual_pickup_at) : null,
        actualDeliveryAt: r.actual_delivery_at ? String(r.actual_delivery_at) : null,
        pickupConfirmation: Boolean(r.pickup_confirmation),
        deliveryConfirmation: Boolean(r.delivery_confirmation),
        discrepancyReport: r.discrepancy_report ? String(r.discrepancy_report) : null,
        notes: String(r.notes ?? ''),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    });

    let impactRecords: ImpactRecord[] = (impactRes.data ?? [])
      .filter((r) => Number(r.servings_verified ?? 0) > 0)
      .map((r) => {
        const alloc = allocById.get(String(r.allocation_id));
        return {
          id: String(r.id),
          allocationId: String(r.allocation_id),
          donationId: alloc?.donationId ?? '',
          donationTitle: alloc?.donationTitle ?? 'Verified Rescue',
          providerOrganisationId: alloc?.providerOrganisationId ?? '',
          recipientOrganisationId: String(r.organisation_id),
          recipientOrganisationName: orgNameById.get(String(r.organisation_id)) ?? 'NGO',
          servingsDelivered: Number(r.servings_verified),
          measuredWeightKg: r.measured_weight_kg !== null ? Number(r.measured_weight_kg) : null,
          verificationStatus: 'verified' as const,
          verifiedAt: String(r.verified_at ?? r.created_at),
          verifiedByUserId: '',
        };
      });

    const notifications: AppNotification[] = (notifRes.data ?? []).map((r) => ({
      id: String(r.id),
      targetRoles: (r.target_roles ?? []) as UserRole[],
      title: String(r.title),
      message: String(r.message),
      type: r.notification_type as AppNotification['type'],
      read: r.read_at !== null,
      linkHref: String(r.link_href ?? '/'),
      createdAt: String(r.created_at),
    }));

    // Enforce RBAC isolation by role
    if (authUser.role === 'provider') {
      if (!authUser.organisationId) {
        donations = [];
        allocations = [];
        collections = [];
        impactRecords = [];
      } else {
        donations = donations.filter((d) => d.providerOrganisationId === authUser.organisationId);
        allocations = allocations.filter(
          (a) => a.providerOrganisationId === authUser.organisationId
        );
        const allocIds = new Set(allocations.map((a) => a.id));
        collections = collections.filter((c) => allocIds.has(c.allocationId));
        impactRecords = impactRecords.filter(
          (i) => i.providerOrganisationId === authUser.organisationId
        );
      }
    } else if (authUser.role === 'ngo') {
      if (!authUser.organisationId) {
        allocations = [];
        collections = [];
        impactRecords = [];
      } else {
        allocations = allocations.filter((a) => a.ngoId === authUser.organisationId);
        collections = collections.filter((c) => c.ngoId === authUser.organisationId);
        impactRecords = impactRecords.filter(
          (i) => i.recipientOrganisationId === authUser.organisationId
        );
      }
    } else if (authUser.role === 'volunteer') {
      donations = [];
      allocations = [];
      collections = collections.filter(
        (c) => c.volunteerId === authUser.id || c.volunteerId === null
      );
    }

    return {
      environmentMode: 'live' as const,
      dataMode: 'supabase' as const,
      appEnv: cfg.appEnv,
      store: {
        version: 2,
        lastUpdatedAt: new Date().toISOString(),
        isSimulatedDemo: true as const,
        users: [authUser],
        organisations,
        donations,
        allocations,
        collections,
        impactRecords,
        notifications,
      },
    };
  }

  async createDonation(user: User, input: CreateDonationInput) {
    if (!user.organisationId) {
      return { ok: false, error: 'Provider organisation is required.' };
    }
    if (isDeadlineExpired(input.pickupDeadline)) {
      return { ok: false, error: 'Pickup deadline must be in the future.' };
    }

    const client = this.getAdminClient();
    const { data, error } = await client
      .from('food_listings')
      .insert({
        provider_organisation_id: user.organisationId,
        title: input.title,
        description: input.description,
        food_category: input.foodCategory,
        custom_category: input.customCategory ?? null,
        servings_available: input.servingsAvailable,
        servings_remaining: input.servingsAvailable,
        prepared_at: input.preparedAt,
        pickup_deadline: input.pickupDeadline,
        storage_type: input.storageType,
        allergens: input.allergens,
        pickup_address: input.pickupAddress,
        area: input.area,
        city: input.city,
        latitude: input.latitude,
        longitude: input.longitude,
        special_instructions: input.pickupInstructions ?? '',
        urgency: input.urgency,
        status: 'published',
      })
      .select('id')
      .single();

    if (error || !data) {
      return { ok: false, error: error?.message ?? 'Failed to publish food listing.' };
    }

    await this.logActivity({
      actorProfileId: user.id,
      action: 'donation.created',
      entityType: 'food_listing',
      entityId: String(data.id),
    });

    return { ok: true, donationId: String(data.id) };
  }

  async editDonation(user: User, donationId: string, input: EditDonationInput) {
    const client = this.getAdminClient();
    const { data: existing } = await client
      .from('food_listings')
      .select('provider_organisation_id, servings_available, servings_remaining, status')
      .eq('id', donationId)
      .single();

    if (!existing) return { ok: false, error: 'Food listing not found.' };
    if (user.role !== 'admin' && existing.provider_organisation_id !== user.organisationId) {
      return { ok: false, error: 'Unauthorized.' };
    }

    const allocated = Number(existing.servings_available) - Number(existing.servings_remaining);
    if (input.servingsAvailable < allocated) {
      return { ok: false, error: `${allocated} servings are already allocated.` };
    }

    const { error } = await client
      .from('food_listings')
      .update({
        title: input.title,
        description: input.description,
        servings_available: input.servingsAvailable,
        servings_remaining: input.servingsAvailable - allocated,
        pickup_deadline: input.pickupDeadline,
        storage_type: input.storageType,
        allergens: input.allergens,
        pickup_address: input.pickupAddress,
        urgency: input.urgency,
        updated_at: new Date().toISOString(),
      })
      .eq('id', donationId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  async cancelDonation(user: User, donationId: string) {
    const client = this.getAdminClient();
    const { data: existing } = await client
      .from('food_listings')
      .select('provider_organisation_id, status')
      .eq('id', donationId)
      .single();

    if (!existing) return { ok: false, error: 'Food listing not found.' };
    if (user.role !== 'admin' && existing.provider_organisation_id !== user.organisationId) {
      return { ok: false, error: 'Unauthorized.' };
    }
    if (['collected', 'delivered', 'completed', 'cancelled'].includes(existing.status)) {
      return { ok: false, error: `Cannot cancel listing in "${existing.status}" status.` };
    }

    const { error } = await client
      .from('food_listings')
      .update({ status: 'cancelled', servings_remaining: 0, updated_at: new Date().toISOString() })
      .eq('id', donationId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  async evaluateMatches(donationId: string) {
    const boot = await this.getBootstrap({
      id: 'system',
      name: 'System',
      email: '',
      role: 'admin',
      organisationId: null,
      phone: '',
      avatarInitials: 'SY',
      isDemoAccount: false,
      createdAt: '',
    });
    const donation = boot.store.donations.find((d) => d.id === donationId);
    if (!donation) return [];
    return getMatchRecommendationsForDonation(boot.store, donation);
  }

  async acceptAllocation(
    user: User,
    params: {
      donationId: string;
      ngoId: string;
      requestedServings: number;
      matchScore: number;
      matchReasons: string[];
    }
  ) {
    const client = this.getAdminClient();
    const { data, error } = await client.rpc('accept_food_allocation', {
      p_listing_id: params.donationId,
      p_ngo_id: params.ngoId,
      p_servings: params.requestedServings,
      p_actor_profile_id: user.id,
      p_match_score: params.matchScore,
      p_match_reasons: params.matchReasons,
    });

    if (error) return { ok: false, error: error.message };
    return { ok: true, allocationId: String(data) };
  }

  async declineAllocation(params: {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  }) {
    const client = this.getAdminClient();
    const { error } = await client.from('allocations').insert({
      food_listing_id: params.donationId,
      ngo_organisation_id: params.ngoId,
      servings_allocated: 0,
      matching_score: params.matchScore,
      status: 'declined',
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  async cancelAllocation(user: User, allocationId: string) {
    const client = this.getAdminClient();
    const { data: alloc } = await client
      .from('allocations')
      .select('id, ngo_organisation_id, status')
      .eq('id', allocationId)
      .single();
    if (!alloc) return { ok: false, error: 'Allocation not found.' };
    if (user.role !== 'admin' && alloc.ngo_organisation_id !== user.organisationId) {
      return { ok: false, error: 'Unauthorized.' };
    }
    const { error } = await client
      .from('allocations')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', allocationId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  async transitionCollection(
    user: User,
    params: {
      collectionId: string;
      nextStatus: CollectionStatus;
      notes?: string;
      measuredWeightKg?: number | null;
      discrepancyReport?: string | null;
    }
  ) {
    const client = this.getAdminClient();
    const { data: col } = await client
      .from('collections')
      .select('*, allocations(food_listing_id, ngo_organisation_id, servings_allocated)')
      .eq('id', params.collectionId)
      .single();
    if (!col) return { ok: false, error: 'Collection not found.' };

    const allowed = VALID_COLLECTION_TRANSITIONS[col.status as CollectionStatus] ?? [];
    if (!allowed.includes(params.nextStatus)) {
      return {
        ok: false,
        error: `Invalid transition from "${col.status}" to "${params.nextStatus}".`,
      };
    }

    const now = new Date().toISOString();
    const { error } = await client
      .from('collections')
      .update({
        status: params.nextStatus,
        actual_pickup_at: params.nextStatus === 'collected' ? now : col.actual_pickup_at,
        actual_delivery_at:
          params.nextStatus === 'delivered' || params.nextStatus === 'completed'
            ? now
            : col.actual_delivery_at,
        pickup_confirmation: params.nextStatus === 'collected' ? true : col.pickup_confirmation,
        delivery_confirmation:
          params.nextStatus === 'completed' ? true : col.delivery_confirmation,
        discrepancy_report: params.discrepancyReport ?? col.discrepancy_report,
        notes: params.notes ?? col.notes,
        updated_at: now,
      })
      .eq('id', params.collectionId);

    if (error) return { ok: false, error: error.message };

    if (params.nextStatus === 'completed' && col.allocations) {
      const alloc = col.allocations as {
        ngo_organisation_id: string;
        servings_allocated: number;
      };
      await client.from('impact_records').upsert(
        {
          organisation_id: alloc.ngo_organisation_id,
          allocation_id: col.allocation_id,
          servings_verified: alloc.servings_allocated,
          measured_weight_kg: params.measuredWeightKg ?? null,
          verified_at: now,
        },
        { onConflict: 'allocation_id' }
      );
    }

    await this.logActivity({
      actorProfileId: user.id,
      action: `collection.${params.nextStatus}`,
      entityType: 'collection',
      entityId: params.collectionId,
    });

    return { ok: true };
  }

  async createOrganisation(user: User, input: CreateOrganisationInput) {
    if (user.role !== 'admin') return { ok: false, error: 'Admin role required.' };
    const client = this.getAdminClient();
    const { data, error } = await client
      .from('organisations')
      .insert({
        name: input.name,
        organisation_type: input.type,
        description: input.description,
        contact_email: input.contactEmail,
        contact_phone: input.contactPhone,
        address: input.address,
        area: input.area,
        city: input.city,
        latitude: input.latitude,
        longitude: input.longitude,
        accepted_categories: input.acceptedCategories,
        total_capacity_servings: input.totalCapacityServings,
        available_capacity_servings: input.availableCapacityServings,
        operating_hours: input.operatingHours,
        verification_status: 'verified',
      })
      .select('id')
      .single();

    if (error || !data) return { ok: false, error: error?.message ?? 'Failed to create org.' };
    return { ok: true, id: String(data.id) };
  }

  async toggleOrganisationFlag(
    user: User,
    orgId: string,
    action: 'toggle_active' | 'toggle_verified'
  ) {
    if (user.role !== 'admin') return { ok: false, error: 'Admin role required.' };
    const client = this.getAdminClient();
    const { data: org } = await client
      .from('organisations')
      .select('active, verification_status')
      .eq('id', orgId)
      .single();
    if (!org) return { ok: false, error: 'Organisation not found.' };

    const update =
      action === 'toggle_active'
        ? { active: !org.active }
        : { verification_status: org.verification_status === 'verified' ? 'pending' : 'verified' };
    await client.from('organisations').update(update).eq('id', orgId);
    return { ok: true };
  }

  async markNotificationsRead(params: { notificationId?: string; all?: boolean }) {
    const client = this.getAdminClient();
    const now = new Date().toISOString();
    if (params.all) {
      await client.from('notifications').update({ read_at: now }).is('read_at', null);
    } else if (params.notificationId) {
      await client.from('notifications').update({ read_at: now }).eq('id', params.notificationId);
    }
  }

  async logActivity(entry: ActivityLogInput) {
    const client = this.getAdminClient();
    await client.from('activity_logs').insert({
      actor_profile_id: entry.actorProfileId,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId,
      metadata: entry.metadata ?? {},
    });
  }

  async resetDemoData(): Promise<{ ok: boolean; error?: string }> {
    throw new Error('SECURITY_ABORT: Demo reset is strictly forbidden on Supabase production.');
  }
}
