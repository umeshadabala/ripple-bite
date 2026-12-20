import { getDbConnection, type DbConnection } from '@/lib/db/client';
import { getServerDatabaseConfig, type DatabaseTarget } from '@/lib/config/env';
import { runMigrations } from '@/db/migrate';
import { seedDemoDatabaseIfEmpty } from '@/db/seed-demo';
import type {
  Allocation,
  AppNotification,
  CollectionTask,
  Donation,
  FoodCategory,
  ImpactRecord,
  Organisation,
  StoreSchema,
  User,
  UserRole,
} from '@/types';

export function getActiveDb(overrideTarget?: DatabaseTarget): DbConnection {
  const db = getDbConnection(overrideTarget);
  runMigrations(db);
  if (db.target === 'demo') {
    seedDemoDatabaseIfEmpty(db);
  }
  return db;
}

export function mapDbOrganisations(db: DbConnection): Organisation[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM organisations ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    type: r.type as Organisation['type'],
    description: String(r.description),
    contactName: String(r.contact_name),
    contactPhone: String(r.contact_phone),
    contactEmail: String(r.contact_email),
    address: String(r.address),
    area: String(r.area),
    city: String(r.city),
    latitude: r.latitude !== null ? Number(r.latitude) : null,
    longitude: r.longitude !== null ? Number(r.longitude) : null,
    verified: Number(r.verified) === 1,
    acceptedCategories: JSON.parse(String(r.accepted_categories_json)) as FoodCategory[],
    totalCapacityServings: Number(r.total_capacity_servings),
    availableCapacityServings: Number(r.available_capacity_servings),
    reliabilityScore: Number(r.reliability_score),
    active: Number(r.active) === 1,
    operatingHours: String(r.operating_hours),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function mapDbDonations(db: DbConnection): Donation[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM donations ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    providerOrganisationId: String(r.provider_organisation_id),
    providerName: String(r.provider_name),
    title: String(r.title),
    description: String(r.description),
    foodCategory: r.food_category as FoodCategory,
    customCategory: r.custom_category ? String(r.custom_category) : null,
    pickupInstructions: r.pickup_instructions ? String(r.pickup_instructions) : '',
    servingsAvailable: Number(r.servings_available),
    servingsRemaining: Number(r.servings_remaining),
    preparedAt: String(r.prepared_at),
    pickupDeadline: String(r.pickup_deadline),
    storageType: r.storage_type as Donation['storageType'],
    allergens: JSON.parse(String(r.allergens_json)) as string[],
    pickupAddress: String(r.pickup_address),
    area: String(r.area),
    city: String(r.city),
    latitude: r.latitude !== null ? Number(r.latitude) : null,
    longitude: r.longitude !== null ? Number(r.longitude) : null,
    urgency: r.urgency as Donation['urgency'],
    status: r.status as Donation['status'],
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function mapDbAllocations(db: DbConnection): Allocation[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM allocations ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    donationId: String(r.donation_id),
    donationTitle: String(r.donation_title),
    providerOrganisationId: String(r.provider_organisation_id),
    ngoId: String(r.ngo_id),
    ngoName: String(r.ngo_name),
    allocatedServings: Number(r.allocated_servings),
    status: r.status as Allocation['status'],
    matchScore: Number(r.match_score),
    matchReasons: JSON.parse(String(r.match_reasons_json)) as string[],
    acceptedByUserId: r.accepted_by_user_id ? String(r.accepted_by_user_id) : null,
    acceptedAt: r.accepted_at ? String(r.accepted_at) : null,
    declinedReason: r.declined_reason ? String(r.declined_reason) : undefined,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function mapDbCollections(db: DbConnection): CollectionTask[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM collections ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    allocationId: String(r.allocation_id),
    donationId: String(r.donation_id),
    donationTitle: String(r.donation_title),
    providerName: String(r.provider_name),
    ngoId: String(r.ngo_id),
    ngoName: String(r.ngo_name),
    servingsCount: Number(r.servings_count),
    volunteerId: r.volunteer_id ? String(r.volunteer_id) : null,
    volunteerName: r.volunteer_name ? String(r.volunteer_name) : null,
    collectionStatus: r.collection_status as CollectionTask['collectionStatus'],
    pickupAddress: String(r.pickup_address),
    pickupLat: r.pickup_lat !== null ? Number(r.pickup_lat) : null,
    pickupLng: r.pickup_lng !== null ? Number(r.pickup_lng) : null,
    deliveryAddress: String(r.delivery_address),
    deliveryLat: r.delivery_lat !== null ? Number(r.delivery_lat) : null,
    deliveryLng: r.delivery_lng !== null ? Number(r.delivery_lng) : null,
    scheduledPickupAt: String(r.scheduled_pickup_at),
    actualPickupAt: r.actual_pickup_at ? String(r.actual_pickup_at) : null,
    actualDeliveryAt: r.actual_delivery_at ? String(r.actual_delivery_at) : null,
    pickupConfirmation: Number(r.pickup_confirmation) === 1,
    deliveryConfirmation: Number(r.delivery_confirmation) === 1,
    discrepancyReport: r.discrepancy_report ? String(r.discrepancy_report) : null,
    notes: String(r.notes),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export function mapDbImpactRecords(db: DbConnection): ImpactRecord[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM impact_records ORDER BY verified_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    allocationId: String(r.allocation_id),
    donationId: String(r.donation_id),
    donationTitle: String(r.donation_title),
    providerOrganisationId: String(r.provider_organisation_id),
    recipientOrganisationId: String(r.recipient_organisation_id),
    recipientOrganisationName: String(r.recipient_organisation_name),
    servingsDelivered: Number(r.verified_delivered_servings),
    measuredWeightKg: r.measured_weight_kg !== null ? Number(r.measured_weight_kg) : null,
    verificationStatus: r.verification_status as ImpactRecord['verificationStatus'],
    verifiedAt: String(r.verified_at),
    verifiedByUserId: String(r.verified_by_user_id),
  }));
}

export function mapDbNotifications(db: DbConnection): AppNotification[] {
  const rows = db.all<Record<string, unknown>>(
    'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50'
  );
  return rows.map((r) => ({
    id: String(r.id),
    targetRoles: JSON.parse(String(r.target_roles_json)) as UserRole[],
    title: String(r.title),
    message: String(r.message),
    type: r.type as AppNotification['type'],
    read: Number(r.is_read) === 1,
    linkHref: String(r.link_href),
    createdAt: String(r.created_at),
  }));
}

export function mapDbDemoUsers(db: DbConnection): User[] {
  if (db.target !== 'demo') return [];
  const rows = db.all<Record<string, unknown>>(
    'SELECT id, name, email, role, phone, avatar_initials, is_demo_account, created_at FROM users WHERE is_demo_account = 1'
  );
  return rows.map((r) => {
    const mem = db.get<{ organisation_id: string }>(
      "SELECT organisation_id FROM organisation_memberships WHERE user_id = ? AND membership_status = 'active' LIMIT 1",
      [String(r.id)]
    );
    return {
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      role: r.role as UserRole,
      organisationId: mem?.organisation_id ?? null,
      phone: String(r.phone),
      avatarInitials: String(r.avatar_initials),
      isDemoAccount: true,
      createdAt: String(r.created_at),
    };
  });
}

export function buildStoreFromDb(
  db: DbConnection,
  authUser: User | null
): {
  environmentMode: 'demo' | 'live';
  appEnv: string;
  store: StoreSchema;
} {
  const cfg = getServerDatabaseConfig(db.target);

  // In live mode, unauthenticated requests receive no operational records
  if (db.target === 'live' && !authUser) {
    return {
      environmentMode: 'live',
      appEnv: cfg.appEnv,
      store: {
        version: 2,
        lastUpdatedAt: new Date().toISOString(),
        isSimulatedDemo: true,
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

  const organisations = mapDbOrganisations(db);
  let donations = mapDbDonations(db);
  let allocations = mapDbAllocations(db);
  let collections = mapDbCollections(db);
  let impactRecords = mapDbImpactRecords(db);
  const notifications = mapDbNotifications(db);

  // Enforce organisation isolation in live mode for non-admin roles
  if (db.target === 'live' && authUser && authUser.role !== 'admin') {
    if (authUser.role === 'provider' && authUser.organisationId) {
      donations = donations.filter(
        (d) => d.providerOrganisationId === authUser.organisationId
      );
      allocations = allocations.filter(
        (a) => a.providerOrganisationId === authUser.organisationId
      );
      const allocIds = new Set(allocations.map((a) => a.id));
      collections = collections.filter((c) => allocIds.has(c.allocationId));
      impactRecords = impactRecords.filter(
        (i) => i.providerOrganisationId === authUser.organisationId
      );
    } else if (authUser.role === 'ngo' && authUser.organisationId) {
      allocations = allocations.filter((a) => a.ngoId === authUser.organisationId);
      collections = collections.filter((c) => c.ngoId === authUser.organisationId);
      impactRecords = impactRecords.filter(
        (i) => i.recipientOrganisationId === authUser.organisationId
      );
    } else if (authUser.role === 'volunteer') {
      donations = [];
      allocations = [];
      collections = collections.filter(
        (c) => c.volunteerId === authUser.id || c.volunteerId === null
      );
    }
  }

  return {
    environmentMode: db.target,
    appEnv: cfg.appEnv,
    store: {
      version: 2,
      lastUpdatedAt: new Date().toISOString(),
      isSimulatedDemo: true,
      users: db.target === 'demo' ? mapDbDemoUsers(db) : authUser ? [authUser] : [],
      organisations,
      donations,
      allocations,
      collections,
      impactRecords,
      notifications,
    },
  };
}
