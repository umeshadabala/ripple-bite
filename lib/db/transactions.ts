import type { DbConnection } from '@/lib/db/client';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { getMatchRecommendationsForDonation } from '@/lib/services/matching-service';
import { VALID_COLLECTION_TRANSITIONS } from '@/lib/services/collection-service';
import type { CreateDonationInput, EditDonationInput } from '@/lib/services/donation-service';
import { mapDbDonations, mapDbOrganisations } from '@/lib/db/repository';
import { generateId, isDeadlineExpired } from '@/lib/utils/format';
import { isRecipientOrganisationType, type CollectionStatus, type User, type UserRole } from '@/types';

export function txRegisterLiveUser(
  db: DbConnection,
  input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    organisationName?: string;
    organisationType?: 'provider' | 'ngo' | 'community_kitchen' | 'shelter';
    address?: string;
    area?: string;
    city?: string;
  }
): { ok: boolean; user?: User; error?: string } {
  const existing = db.get<{ id: string }>('SELECT id FROM users WHERE email = ?', [
    input.email.toLowerCase(),
  ]);
  if (existing) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const now = new Date().toISOString();
  const userId = generateId();
  const initials = input.name
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2) || 'RB';

  const passwordHash = hashPassword(input.password);
  let organisationId: string | null = null;

  db.transaction(() => {
    db.run(
      `INSERT INTO users (id, name, email, password_hash, auth_provider, account_status, role, phone, avatar_initials, is_demo_account, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'local', 'active', ?, ?, ?, 0, ?, ?)`,
      [
        userId,
        input.name,
        input.email.toLowerCase(),
        passwordHash,
        input.role,
        input.phone ?? '',
        initials,
        now,
        now,
      ]
    );

    if (
      (input.role === 'provider' || input.role === 'ngo') &&
      input.organisationName
    ) {
      organisationId = generateId();
      const orgType =
        input.role === 'provider'
          ? 'provider'
          : input.organisationType ?? 'ngo';

      db.run(
        `INSERT INTO organisations (
          id, name, type, description, contact_name, contact_phone, contact_email,
          address, area, city, latitude, longitude, verified, accepted_categories_json,
          total_capacity_servings, available_capacity_servings, reliability_score, active,
          operating_hours, is_simulated, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1, ?, 100, 100, 85, 1, '09:00 - 21:00', 0, ?, ?)`,
        [
          organisationId,
          input.organisationName,
          orgType,
          `Registered ${orgType} organisation`,
          input.name,
          input.phone ?? '',
          input.email.toLowerCase(),
          input.address ?? 'Address pending',
          input.area ?? 'Bengaluru',
          input.city ?? 'Bengaluru',
          JSON.stringify(['prepared_meals', 'bakery_pastry', 'packaged_dry']),
          now,
          now,
        ]
      );

      db.run(
        `INSERT INTO organisation_memberships (id, user_id, organisation_id, membership_role, membership_status, permissions_json, created_at)
         VALUES (?, ?, ?, 'owner', 'active', ?, ?)`,
        [generateId(), userId, organisationId, JSON.stringify(['all']), now]
      );
    }
  });

  return {
    ok: true,
    user: {
      id: userId,
      name: input.name,
      email: input.email.toLowerCase(),
      role: input.role,
      organisationId,
      phone: input.phone ?? '',
      avatarInitials: initials,
      isDemoAccount: false,
      createdAt: now,
    },
  };
}

export function txAuthenticateLiveUser(
  db: DbConnection,
  email: string,
  password: string
): { ok: boolean; userId?: string; error?: string } {
  const row = db.get<{
    id: string;
    password_hash: string | null;
    account_status: string;
    is_demo_account: number;
  }>('SELECT id, password_hash, account_status, is_demo_account FROM users WHERE email = ?', [
    email.toLowerCase(),
  ]);

  if (!row || row.is_demo_account === 1) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  if (row.account_status !== 'active') {
    return { ok: false, error: 'Account is not active.' };
  }
  if (!verifyPassword(password, row.password_hash)) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  return { ok: true, userId: row.id };
}

export function txCreateDonation(
  db: DbConnection,
  user: User,
  input: CreateDonationInput
): { ok: boolean; donationId?: string; error?: string } {
  if (user.role !== 'provider' && user.role !== 'admin') {
    return { ok: false, error: 'Only providers or admins can publish donations.' };
  }
  if (!Number.isInteger(input.servingsAvailable) || input.servingsAvailable <= 0) {
    return { ok: false, error: 'Servings available must be a positive integer.' };
  }
  if (isDeadlineExpired(input.pickupDeadline)) {
    return { ok: false, error: 'Pickup deadline must be in the future.' };
  }

  const org = user.organisationId
    ? db.get<{ id: string; name: string }>(
        'SELECT id, name FROM organisations WHERE id = ?',
        [user.organisationId]
      )
    : db.get<{ id: string; name: string }>(
        "SELECT id, name FROM organisations WHERE type = 'provider' LIMIT 1"
      );

  if (!org) {
    return { ok: false, error: 'No provider organisation linked to this user.' };
  }

  const now = new Date().toISOString();
  const id = generateId();

  db.transaction(() => {
    db.run(
      `INSERT INTO donations (
        id, provider_organisation_id, provider_name, title, description, food_category,
        custom_category, pickup_instructions, servings_available, servings_allocated, servings_remaining,
        prepared_at, pickup_deadline, storage_type, allergens_json, pickup_address, area, city,
        latitude, longitude, urgency, status, is_simulated, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)`,
      [
        id,
        org.id,
        org.name,
        input.title,
        input.description,
        input.foodCategory,
        input.customCategory ?? null,
        input.pickupInstructions ?? '',
        input.servingsAvailable,
        input.servingsAvailable,
        input.preparedAt,
        input.pickupDeadline,
        input.storageType,
        JSON.stringify(input.allergens),
        input.pickupAddress,
        input.area,
        input.city,
        input.latitude,
        input.longitude,
        input.urgency,
        db.target === 'demo' ? 1 : 0,
        now,
        now,
      ]
    );

    db.run(
      `INSERT INTO notifications (id, user_id, target_roles_json, title, message, type, is_read, link_href, created_at)
       VALUES (?, NULL, ?, ?, ?, 'donation_published', 0, '/matches', ?)`,
      [
        generateId(),
        JSON.stringify(['provider', 'ngo', 'admin']),
        `${input.servingsAvailable}-serving donation published`,
        `${org.name} published "${input.title}".`,
        now,
      ]
    );
  });

  return { ok: true, donationId: id };
}

export function txEditDonation(
  db: DbConnection,
  user: User,
  donationId: string,
  input: EditDonationInput
): { ok: boolean; error?: string } {
  const row = db.get<{
    id: string;
    provider_organisation_id: string;
    servings_available: number;
    servings_allocated: number;
    status: string;
  }>('SELECT id, provider_organisation_id, servings_available, servings_allocated, status FROM donations WHERE id = ?', [
    donationId,
  ]);

  if (!row) return { ok: false, error: 'Donation not found.' };
  if (user.role !== 'admin' && row.provider_organisation_id !== user.organisationId) {
    return { ok: false, error: 'Unauthorized to edit another organisation’s donation.' };
  }
  if (['cancelled', 'completed', 'delivered', 'expired'].includes(row.status)) {
    return { ok: false, error: `Cannot edit donation in "${row.status}" status.` };
  }
  if (input.servingsAvailable < row.servings_allocated) {
    return {
      ok: false,
      error: `${row.servings_allocated} servings are already allocated.`,
    };
  }

  const nextRemaining = input.servingsAvailable - row.servings_allocated;
  const nextStatus =
    nextRemaining === 0 && row.servings_allocated > 0
      ? 'accepted'
      : row.servings_allocated > 0
      ? 'partially_allocated'
      : row.status;

  db.run(
    `UPDATE donations SET title = ?, description = ?, servings_available = ?, servings_remaining = ?,
      pickup_deadline = ?, storage_type = ?, allergens_json = ?, pickup_address = ?, urgency = ?, status = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.title,
      input.description,
      input.servingsAvailable,
      nextRemaining,
      input.pickupDeadline,
      input.storageType,
      JSON.stringify(input.allergens),
      input.pickupAddress,
      input.urgency,
      nextStatus,
      new Date().toISOString(),
      donationId,
    ]
  );

  return { ok: true };
}

export function txCancelDonation(
  db: DbConnection,
  user: User,
  donationId: string
): { ok: boolean; error?: string } {
  const row = db.get<{
    id: string;
    provider_organisation_id: string;
    status: string;
  }>('SELECT id, provider_organisation_id, status FROM donations WHERE id = ?', [donationId]);

  if (!row) return { ok: false, error: 'Donation not found.' };
  if (user.role !== 'admin' && row.provider_organisation_id !== user.organisationId) {
    return { ok: false, error: 'Unauthorized to cancel another organisation’s donation.' };
  }
  if (['collected', 'delivered', 'completed', 'cancelled'].includes(row.status)) {
    return { ok: false, error: `Cannot cancel donation in "${row.status}" status.` };
  }

  const now = new Date().toISOString();

  db.transaction(() => {
    const activeAllocs = db.all<{ id: string; ngo_id: string; allocated_servings: number }>(
      `SELECT id, ngo_id, allocated_servings FROM allocations
       WHERE donation_id = ? AND status IN ('accepted', 'collection_assigned')`,
      [donationId]
    );

    for (const a of activeAllocs) {
      db.run(
        `UPDATE organisations SET available_capacity_servings = MIN(total_capacity_servings, available_capacity_servings + ?), updated_at = ? WHERE id = ?`,
        [a.allocated_servings, now, a.ngo_id]
      );
      db.run(
        `UPDATE allocations SET status = 'cancelled', cancelled_at = ?, updated_at = ? WHERE id = ?`,
        [now, now, a.id]
      );
      db.run(
        `UPDATE collections SET collection_status = 'cancelled', updated_at = ?
         WHERE allocation_id = ? AND collection_status NOT IN ('collected', 'delivered', 'completed')`,
        [now, a.id]
      );
    }

    db.run(
      `UPDATE donations SET status = 'cancelled', servings_remaining = 0, updated_at = ? WHERE id = ?`,
      [now, donationId]
    );
  });

  return { ok: true };
}

export function txEvaluateAndStoreMatches(db: DbConnection, donationId: string) {
  const donations = mapDbDonations(db);
  const donation = donations.find((d) => d.id === donationId);
  if (!donation) return [];

  const organisations = mapDbOrganisations(db);
  const recs = getMatchRecommendationsForDonation(
    {
      version: 2,
      lastUpdatedAt: new Date().toISOString(),
      isSimulatedDemo: true,
      users: [],
      organisations,
      donations,
      allocations: [],
      collections: [],
      impactRecords: [],
      notifications: [],
    },
    donation
  );

  const now = new Date().toISOString();
  db.transaction(() => {
    for (const rec of recs) {
      db.run(
        `INSERT INTO matching_records (
          id, donation_id, recipient_organisation_id, overall_score, distance_score,
          capacity_score, compatibility_score, urgency_score, reliability_score,
          distance_km, eligible, ineligible_reason, explanation_json, evaluated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(donation_id, recipient_organisation_id) DO UPDATE SET
          overall_score = excluded.overall_score,
          distance_score = excluded.distance_score,
          capacity_score = excluded.capacity_score,
          compatibility_score = excluded.compatibility_score,
          urgency_score = excluded.urgency_score,
          reliability_score = excluded.reliability_score,
          distance_km = excluded.distance_km,
          eligible = excluded.eligible,
          ineligible_reason = excluded.ineligible_reason,
          explanation_json = excluded.explanation_json,
          evaluated_at = excluded.evaluated_at`,
        [
          generateId(),
          donation.id,
          rec.organisationId,
          rec.breakdown.totalScore,
          rec.breakdown.distanceScore,
          rec.breakdown.capacityScore,
          rec.breakdown.compatibilityScore,
          rec.breakdown.urgencyScore,
          rec.breakdown.reliabilityScore,
          rec.distanceKm,
          rec.eligible ? 1 : 0,
          rec.ineligibleReason ?? null,
          JSON.stringify(rec.reasons),
          now,
        ]
      );
    }
  });

  return recs;
}

export function txAcceptAllocation(
  db: DbConnection,
  user: User,
  params: {
    donationId: string;
    ngoId: string;
    requestedServings: number;
    matchScore: number;
    matchReasons: string[];
  }
): { ok: boolean; allocationId?: string; error?: string } {
  if (!['ngo', 'provider', 'admin'].includes(user.role)) {
    return { ok: false, error: 'Unauthorized role for allocation acceptance.' };
  }
  if (!Number.isInteger(params.requestedServings) || params.requestedServings <= 0) {
    return { ok: false, error: 'Requested servings must be a positive integer.' };
  }

  const now = new Date().toISOString();
  const allocationId = generateId();

  try {
    db.transaction(() => {
      const donation = db.get<{
        id: string;
        title: string;
        provider_organisation_id: string;
        provider_name: string;
        servings_available: number;
        servings_allocated: number;
        servings_remaining: number;
        pickup_deadline: string;
        pickup_address: string;
        city: string;
        latitude: number | null;
        longitude: number | null;
        status: string;
      }>('SELECT * FROM donations WHERE id = ?', [params.donationId]);

      if (!donation) {
        throw new Error('Donation not found.');
      }
      if (donation.status === 'cancelled' || donation.status === 'expired') {
        throw new Error(`Cannot allocate a ${donation.status} donation.`);
      }
      if (isDeadlineExpired(donation.pickup_deadline)) {
        throw new Error('Pickup deadline has already expired.');
      }

      const ngo = db.get<{
        id: string;
        name: string;
        type: string;
        address: string;
        city: string;
        latitude: number | null;
        longitude: number | null;
        available_capacity_servings: number;
        active: number;
        verified: number;
      }>('SELECT * FROM organisations WHERE id = ?', [params.ngoId]);

      if (!ngo || !isRecipientOrganisationType(ngo.type as Parameters<typeof isRecipientOrganisationType>[0])) {
        throw new Error('Recipient organisation not found.');
      }
      if (ngo.active !== 1 || ngo.verified !== 1) {
        throw new Error('Recipient organisation must be active and verified.');
      }

      if (params.requestedServings > donation.servings_remaining) {
        throw new Error(`Only ${donation.servings_remaining} servings remain available.`);
      }
      if (params.requestedServings > ngo.available_capacity_servings) {
        throw new Error(
          `${ngo.name} only has ${ngo.available_capacity_servings} servings of available capacity.`
        );
      }

      const nextAllocated = donation.servings_allocated + params.requestedServings;
      const nextRemaining = donation.servings_remaining - params.requestedServings;
      const nextStatus = nextRemaining === 0 ? 'accepted' : 'partially_allocated';

      db.run(
        `INSERT INTO allocations (
          id, donation_id, donation_title, provider_organisation_id, ngo_id, ngo_name,
          allocated_servings, status, match_score, match_reasons_json, accepted_by_user_id,
          accepted_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'collection_assigned', ?, ?, ?, ?, ?, ?)`,
        [
          allocationId,
          donation.id,
          donation.title,
          donation.provider_organisation_id,
          ngo.id,
          ngo.name,
          params.requestedServings,
          params.matchScore,
          JSON.stringify(params.matchReasons),
          user.id,
          now,
          now,
          now,
        ]
      );

      db.run(
        `UPDATE donations SET servings_allocated = ?, servings_remaining = ?, status = ?, updated_at = ?
         WHERE id = ?`,
        [nextAllocated, nextRemaining, nextStatus, now, donation.id]
      );

      db.run(
        `UPDATE organisations SET available_capacity_servings = available_capacity_servings - ?, updated_at = ?
         WHERE id = ?`,
        [params.requestedServings, now, ngo.id]
      );

      db.run(
        `INSERT INTO collections (
          id, allocation_id, donation_id, donation_title, provider_name, ngo_id, ngo_name,
          servings_count, volunteer_id, volunteer_name, collection_status, pickup_address,
          pickup_lat, pickup_lng, delivery_address, delivery_lat, delivery_lng,
          scheduled_pickup_at, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'user-volunteer-1', 'Karthik Rao', 'assigned', ?, ?, ?, ?, ?, ?, ?, '', ?, ?)`,
        [
          generateId(),
          allocationId,
          donation.id,
          donation.title,
          donation.provider_name,
          ngo.id,
          ngo.name,
          params.requestedServings,
          `${donation.pickup_address}, ${donation.city}`,
          donation.latitude,
          donation.longitude,
          `${ngo.address}, ${ngo.city}`,
          ngo.latitude,
          ngo.longitude,
          donation.pickup_deadline,
          now,
          now,
        ]
      );

      db.run(
        `INSERT INTO notifications (id, user_id, target_roles_json, title, message, type, is_read, link_href, created_at)
         VALUES (?, NULL, ?, ?, ?, 'allocation_accepted', 0, '/collections', ?)`,
        [
          generateId(),
          JSON.stringify(['provider', 'ngo', 'volunteer', 'admin']),
          `${params.requestedServings} servings allocated to ${ngo.name}`,
          `${nextRemaining} servings remaining on "${donation.title}".`,
          now,
        ]
      );
    });

    return { ok: true, allocationId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Allocation failed.';
    if (msg.includes('UNIQUE constraint failed')) {
      return { ok: false, error: 'Duplicate active allocation for this NGO on this donation.' };
    }
    return { ok: false, error: msg };
  }
}

export function txCancelAllocation(
  db: DbConnection,
  user: User,
  allocationId: string
): { ok: boolean; error?: string } {
  const alloc = db.get<{
    id: string;
    donation_id: string;
    ngo_id: string;
    provider_organisation_id: string;
    allocated_servings: number;
    status: string;
  }>('SELECT * FROM allocations WHERE id = ?', [allocationId]);

  if (!alloc) return { ok: false, error: 'Allocation not found.' };
  if (
    user.role !== 'admin' &&
    alloc.ngo_id !== user.organisationId &&
    alloc.provider_organisation_id !== user.organisationId
  ) {
    return { ok: false, error: 'Unauthorized to cancel this allocation.' };
  }
  if (['collected', 'delivered', 'completed', 'cancelled', 'declined'].includes(alloc.status)) {
    return { ok: false, error: `Cannot cancel allocation in "${alloc.status}" status.` };
  }

  const now = new Date().toISOString();

  db.transaction(() => {
    db.run(
      `UPDATE allocations SET status = 'cancelled', cancelled_at = ?, updated_at = ? WHERE id = ?`,
      [now, now, alloc.id]
    );
    db.run(
      `UPDATE collections SET collection_status = 'cancelled', updated_at = ? WHERE allocation_id = ?`,
      [now, alloc.id]
    );
    db.run(
      `UPDATE organisations SET available_capacity_servings = MIN(total_capacity_servings, available_capacity_servings + ?), updated_at = ? WHERE id = ?`,
      [alloc.allocated_servings, now, alloc.ngo_id]
    );
    db.run(
      `UPDATE donations SET
        servings_allocated = MAX(0, servings_allocated - ?),
        servings_remaining = MIN(servings_available, servings_remaining + ?),
        status = CASE WHEN servings_allocated - ? <= 0 THEN 'published' ELSE 'partially_allocated' END,
        updated_at = ?
       WHERE id = ? AND status != 'cancelled'`,
      [
        alloc.allocated_servings,
        alloc.allocated_servings,
        alloc.allocated_servings,
        now,
        alloc.donation_id,
      ]
    );
  });

  return { ok: true };
}

export function txTransitionCollection(
  db: DbConnection,
  user: User,
  params: {
    collectionId: string;
    nextStatus: CollectionStatus;
    notes?: string;
    measuredWeightKg?: number | null;
    discrepancyReport?: string | null;
  }
): { ok: boolean; error?: string } {
  const target = db.get<{
    id: string;
    allocation_id: string;
    donation_id: string;
    donation_title: string;
    ngo_id: string;
    ngo_name: string;
    servings_count: number;
    collection_status: CollectionStatus;
    pickup_confirmation: number;
    delivery_confirmation: number;
    actual_pickup_at: string | null;
    actual_delivery_at: string | null;
    notes: string;
  }>('SELECT * FROM collections WHERE id = ?', [params.collectionId]);

  if (!target) return { ok: false, error: 'Collection task not found.' };

  const allowed = VALID_COLLECTION_TRANSITIONS[target.collection_status] ?? [];
  if (!allowed.includes(params.nextStatus)) {
    return {
      ok: false,
      error: `Invalid transition from "${target.collection_status}" to "${params.nextStatus}".`,
    };
  }
  if (params.nextStatus === 'collected' && target.pickup_confirmation === 1) {
    return { ok: false, error: 'Pickup already confirmed.' };
  }
  if (params.nextStatus === 'completed' && target.delivery_confirmation === 1) {
    return { ok: false, error: 'Delivery verification already completed.' };
  }
  if (
    params.nextStatus === 'completed' &&
    user.role !== 'ngo' &&
    user.role !== 'admin'
  ) {
    return { ok: false, error: 'Only recipient NGOs or admins can verify delivery.' };
  }

  const now = new Date().toISOString();

  db.transaction(() => {
    db.run(
      `UPDATE collections SET
        collection_status = ?,
        actual_pickup_at = CASE WHEN ? = 'collected' AND actual_pickup_at IS NULL THEN ? ELSE actual_pickup_at END,
        actual_delivery_at = CASE WHEN ? IN ('delivered', 'completed') AND actual_delivery_at IS NULL THEN ? ELSE actual_delivery_at END,
        pickup_confirmation = CASE WHEN ? = 'collected' THEN 1 ELSE pickup_confirmation END,
        delivery_confirmation = CASE WHEN ? = 'completed' THEN 1 ELSE delivery_confirmation END,
        discrepancy_report = COALESCE(?, discrepancy_report),
        notes = ?,
        updated_at = ?
       WHERE id = ?`,
      [
        params.nextStatus,
        params.nextStatus,
        now,
        params.nextStatus,
        now,
        params.nextStatus,
        params.nextStatus,
        params.discrepancyReport ?? null,
        params.notes ?? target.notes,
        now,
        target.id,
      ]
    );

    if (params.nextStatus === 'collected' || params.nextStatus === 'delivered' || params.nextStatus === 'completed' || params.nextStatus === 'failed') {
      const allocStatus = params.nextStatus === 'failed' ? 'failed' : params.nextStatus;
      db.run('UPDATE allocations SET status = ?, updated_at = ? WHERE id = ?', [
        allocStatus,
        now,
        target.allocation_id,
      ]);
    }

    if (params.nextStatus === 'completed') {
      const don = db.get<{ provider_organisation_id: string }>(
        'SELECT provider_organisation_id FROM donations WHERE id = ?',
        [target.donation_id]
      );
      db.run(
        `INSERT OR IGNORE INTO impact_records (
          id, allocation_id, donation_id, donation_title, provider_organisation_id,
          recipient_organisation_id, recipient_organisation_name, verified_delivered_servings,
          measured_weight_kg, verification_status, verified_at, verification_source, verified_by_user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ngo_confirmation', ?)`,
        [
          generateId(),
          target.allocation_id,
          target.donation_id,
          target.donation_title,
          don?.provider_organisation_id ?? 'org-provider-1',
          target.ngo_id,
          target.ngo_name,
          target.servings_count,
          params.measuredWeightKg ?? null,
          params.discrepancyReport ? 'discrepancy' : 'verified',
          now,
          user.id,
        ]
      );

      const remainingOpen = db.get<{ cnt: number }>(
        `SELECT COUNT(*) as cnt FROM collections
         WHERE donation_id = ? AND collection_status NOT IN ('completed', 'cancelled')`,
        [target.donation_id]
      );
      const donRem = db.get<{ servings_remaining: number }>(
        'SELECT servings_remaining FROM donations WHERE id = ?',
        [target.donation_id]
      );
      if (remainingOpen?.cnt === 0 && donRem?.servings_remaining === 0) {
        db.run(`UPDATE donations SET status = 'completed', updated_at = ? WHERE id = ?`, [
          now,
          target.donation_id,
        ]);
      }
    }
  });

  return { ok: true };
}
