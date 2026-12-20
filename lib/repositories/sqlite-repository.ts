import { buildStoreFromDb, getActiveDb } from '@/lib/db/repository';
import {
  txAcceptAllocation,
  txCancelAllocation,
  txCancelDonation,
  txCreateDonation,
  txEditDonation,
  txEvaluateAndStoreMatches,
  txTransitionCollection,
} from '@/lib/db/transactions';
import { resetDemoDatabase } from '@/db/seed-demo';
import { generateId } from '@/lib/utils/format';
import type { ActivityLogInput, IRippleRepository } from './types';
import type { CollectionStatus, User } from '@/types';
import type { CreateDonationInput, EditDonationInput } from '@/lib/services/donation-service';
import type { CreateOrganisationInput } from '@/lib/services/organisation-service';

export class SqliteRepository implements IRippleRepository {
  readonly dataMode = 'sqlite' as const;

  private db() {
    return getActiveDb('demo');
  }

  async getBootstrap(authUser: User | null) {
    const db = this.db();
    const res = buildStoreFromDb(db, authUser);
    return {
      ...res,
      dataMode: 'sqlite' as const,
    };
  }

  async createDonation(user: User, input: CreateDonationInput) {
    const db = this.db();
    const res = txCreateDonation(db, user, input);
    if (res.ok && res.donationId) {
      await this.logActivity({
        actorProfileId: user.id,
        action: 'donation.created',
        entityType: 'donation',
        entityId: res.donationId,
        metadata: { servings: input.servingsAvailable },
      });
    }
    return res;
  }

  async editDonation(user: User, donationId: string, input: EditDonationInput) {
    const db = this.db();
    const res = txEditDonation(db, user, donationId, input);
    if (res.ok) {
      await this.logActivity({
        actorProfileId: user.id,
        action: 'donation.updated',
        entityType: 'donation',
        entityId: donationId,
      });
    }
    return res;
  }

  async cancelDonation(user: User, donationId: string) {
    const db = this.db();
    const res = txCancelDonation(db, user, donationId);
    if (res.ok) {
      await this.logActivity({
        actorProfileId: user.id,
        action: 'donation.cancelled',
        entityType: 'donation',
        entityId: donationId,
      });
    }
    return res;
  }

  async evaluateMatches(donationId: string) {
    const db = this.db();
    return txEvaluateAndStoreMatches(db, donationId);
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
    const db = this.db();
    const res = txAcceptAllocation(db, user, params);
    if (res.ok && res.allocationId) {
      await this.logActivity({
        actorProfileId: user.id,
        action: 'allocation.accepted',
        entityType: 'allocation',
        entityId: res.allocationId,
        metadata: { servings: params.requestedServings, ngoId: params.ngoId },
      });
    }
    return res;
  }

  async declineAllocation(params: {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  }) {
    const db = this.db();
    const don = db.get<{ title: string; provider_organisation_id: string }>(
      'SELECT title, provider_organisation_id FROM donations WHERE id = ?',
      [params.donationId]
    );
    const ngo = db.get<{ name: string }>('SELECT name FROM organisations WHERE id = ?', [
      params.ngoId,
    ]);
    if (!don || !ngo) return { ok: false, error: 'Donation or NGO not found.' };

    const now = new Date().toISOString();
    db.run(
      `INSERT INTO allocations (
        id, donation_id, donation_title, provider_organisation_id, ngo_id, ngo_name,
        allocated_servings, status, match_score, match_reasons_json, declined_reason, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 0, 'declined', ?, '[]', ?, ?, ?)`,
      [
        generateId(),
        params.donationId,
        don.title,
        don.provider_organisation_id,
        params.ngoId,
        ngo.name,
        params.matchScore,
        params.reason ?? 'Declined by recipient organisation',
        now,
        now,
      ]
    );
    return { ok: true };
  }

  async cancelAllocation(user: User, allocationId: string) {
    const db = this.db();
    const res = txCancelAllocation(db, user, allocationId);
    if (res.ok) {
      await this.logActivity({
        actorProfileId: user.id,
        action: 'allocation.cancelled',
        entityType: 'allocation',
        entityId: allocationId,
      });
    }
    return res;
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
    const db = this.db();
    const res = txTransitionCollection(db, user, params);
    if (res.ok) {
      await this.logActivity({
        actorProfileId: user.id,
        action: `collection.${params.nextStatus}`,
        entityType: 'collection',
        entityId: params.collectionId,
      });
    }
    return res;
  }

  async createOrganisation(user: User, input: CreateOrganisationInput) {
    if (user.role !== 'admin') {
      return { ok: false, error: 'Admin role required.' };
    }
    const db = this.db();
    const now = new Date().toISOString();
    const id = generateId();
    db.run(
      `INSERT INTO organisations (
        id, name, type, description, contact_name, contact_phone, contact_email,
        address, area, city, latitude, longitude, verified, accepted_categories_json,
        total_capacity_servings, available_capacity_servings, reliability_score, active,
        operating_hours, is_simulated, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 85, 1, ?, 1, ?, ?)`,
      [
        id,
        input.name,
        input.type,
        input.description,
        input.contactName,
        input.contactPhone,
        input.contactEmail,
        input.address,
        input.area,
        input.city,
        input.latitude,
        input.longitude,
        JSON.stringify(input.acceptedCategories),
        input.totalCapacityServings,
        input.availableCapacityServings,
        input.operatingHours,
        now,
        now,
      ]
    );
    await this.logActivity({
      actorProfileId: user.id,
      action: 'organisation.created',
      entityType: 'organisation',
      entityId: id,
    });
    return { ok: true, id };
  }

  async toggleOrganisationFlag(
    user: User,
    orgId: string,
    action: 'toggle_active' | 'toggle_verified'
  ) {
    if (user.role !== 'admin') {
      return { ok: false, error: 'Admin role required.' };
    }
    const db = this.db();
    const now = new Date().toISOString();
    if (action === 'toggle_active') {
      db.run(
        'UPDATE organisations SET active = CASE WHEN active = 1 THEN 0 ELSE 1 END, updated_at = ? WHERE id = ?',
        [now, orgId]
      );
    } else {
      db.run(
        'UPDATE organisations SET verified = CASE WHEN verified = 1 THEN 0 ELSE 1 END, updated_at = ? WHERE id = ?',
        [now, orgId]
      );
    }
    await this.logActivity({
      actorProfileId: user.id,
      action: `organisation.${action}`,
      entityType: 'organisation',
      entityId: orgId,
    });
    return { ok: true };
  }

  async markNotificationsRead(params: { notificationId?: string; all?: boolean }) {
    const db = this.db();
    if (params.all) {
      db.run('UPDATE notifications SET is_read = 1');
    } else if (params.notificationId) {
      db.run('UPDATE notifications SET is_read = 1 WHERE id = ?', [params.notificationId]);
    }
  }

  async logActivity(entry: ActivityLogInput) {
    const db = this.db();
    const exists = db.get<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='activity_logs'"
    );
    if (!exists) return;
    db.run(
      `INSERT INTO activity_logs (id, actor_profile_id, action, entity_type, entity_id, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        generateId(),
        entry.actorProfileId,
        entry.action,
        entry.entityType,
        entry.entityId,
        JSON.stringify(entry.metadata ?? {}),
        new Date().toISOString(),
      ]
    );
  }

  async resetDemoData(user: User) {
    if (user.role !== 'admin' || !user.isDemoAccount) {
      return { ok: false, error: 'Only an authenticated Demo Admin can reset demo data.' };
    }
    const db = this.db();
    resetDemoDatabase(db);
    return { ok: true };
  }
}
