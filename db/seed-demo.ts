import type { DbConnection } from '@/lib/db/client';
import { runMigrations } from '@/db/migrate';

function assertDemoTarget(db: DbConnection): void {
  if (db.target !== 'demo') {
    throw new Error(
      `SECURITY_ABORT: Demo seed/reset is strictly forbidden on "${db.target}" database.`
    );
  }
}

export function seedDemoDatabaseIfEmpty(db: DbConnection): boolean {
  assertDemoTarget(db);
  runMigrations(db);

  const countRow = db.get<{ cnt: number }>('SELECT COUNT(*) as cnt FROM users');
  if (countRow && countRow.cnt > 0) {
    return false;
  }

  insertDemoSeedRecords(db);
  return true;
}

export function resetDemoDatabase(db: DbConnection): void {
  assertDemoTarget(db);
  runMigrations(db);

  db.transaction(() => {
    db.run('DELETE FROM activity_logs');
    db.run('DELETE FROM notifications');
    db.run('DELETE FROM impact_records');
    db.run('DELETE FROM collections');
    db.run('DELETE FROM allocations');
    db.run('DELETE FROM matching_records');
    db.run('DELETE FROM donations');
    db.run('DELETE FROM organisation_memberships');
    db.run('DELETE FROM sessions');
    db.run('DELETE FROM organisations');
    db.run('DELETE FROM users');
    insertDemoSeedRecords(db);
  });
}

function insertDemoSeedRecords(db: DbConnection): void {
  const now = Date.now();
  const hoursFromNow = (h: number) => new Date(now + h * 3600 * 1000).toISOString();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
  const created = hoursAgo(72);

  // 1. Demo Users
  const users = [
    ['user-provider-1', 'Aarav Menon', 'provider.demo@ripplebite.local', 'provider', '+91 80 4100 0101 (Demo)', 'AM'],
    ['user-ngo-1', 'Priya Nair', 'ngo.demo@ripplebite.local', 'ngo', '+91 80 4100 0201 (Demo)', 'PN'],
    ['user-volunteer-1', 'Karthik Rao', 'volunteer.demo@ripplebite.local', 'volunteer', '+91 80 4100 0301 (Demo)', 'KR'],
    ['user-volunteer-2', 'Divya Sharma', 'volunteer2.demo@ripplebite.local', 'volunteer', '+91 80 4100 0302 (Demo)', 'DS'],
    ['user-admin-1', 'Meera Krishnan', 'admin.demo@ripplebite.local', 'admin', '+91 80 4100 0401 (Demo)', 'MK'],
  ] as const;

  for (const [id, name, email, role, phone, initials] of users) {
    db.run(
      `INSERT INTO users (id, name, email, password_hash, auth_provider, account_status, role, phone, avatar_initials, is_demo_account, created_at, updated_at)
       VALUES (?, ?, ?, NULL, 'demo', 'active', ?, ?, ?, 1, ?, ?)`,
      [id, name, email, role, phone, initials, created, created]
    );
  }

  // 2. Demo Organisations (Providers + NGOs)
  const orgs = [
    [
      'org-provider-1',
      'Green Leaf Restaurant (Demo)',
      'provider',
      'Simulated Bengaluru restaurant partner contributing surplus freshly prepared meals after service.',
      'Aarav Menon',
      '+91 80 4100 0101 (Demo)',
      'provider.demo@ripplebite.local',
      '100 Feet Road, Indiranagar',
      'Indiranagar',
      'Bengaluru',
      12.9716,
      77.6412,
      1,
      JSON.stringify(['prepared_meals', 'bakery_pastry']),
      300,
      300,
      95,
      1,
      '11:00 - 23:00 IST',
    ],
    [
      'org-provider-2',
      'Fresh Oven Bakery (Demo)',
      'provider',
      'Simulated neighbourhood bakery contributing end-of-day breads and pastries.',
      'Suresh Iyer',
      '+91 80 4100 0102 (Demo)',
      'bakery.demo@ripplebite.local',
      'CMH Road, Indiranagar',
      'Indiranagar',
      'Bengaluru',
      12.9784,
      77.6408,
      1,
      JSON.stringify(['bakery_pastry']),
      120,
      120,
      92,
      1,
      '07:00 - 21:00 IST',
    ],
    [
      'org-provider-3',
      'City Convention Catering (Demo)',
      'provider',
      'Simulated event catering kitchen recovering surplus packaged meals.',
      'Neha Kulkarni',
      '+91 80 4100 0103 (Demo)',
      'catering.demo@ripplebite.local',
      'MG Road',
      'MG Road',
      'Bengaluru',
      12.9756,
      77.6066,
      1,
      JSON.stringify(['prepared_meals', 'packaged_dry']),
      400,
      400,
      94,
      1,
      '08:00 - 22:00 IST',
    ],
    [
      'org-ngo-1',
      'Hope Foundation (Demo)',
      'ngo',
      'Simulated community shelter and meal distribution centre serving Koramangala.',
      'Priya Nair',
      '+91 80 4100 0201 (Demo)',
      'hope.demo@ripplebite.local',
      '4th Block, Koramangala',
      'Koramangala',
      'Bengaluru',
      12.9352,
      77.6245,
      1,
      JSON.stringify(['prepared_meals', 'fresh_produce', 'packaged_dry']),
      80,
      50,
      96,
      1,
      '08:00 - 22:00 IST',
    ],
    [
      'org-ngo-2',
      'Community Kitchen (Demo)',
      'community_kitchen',
      'Simulated central Bengaluru community dining programme serving daily hot meals.',
      'Rohan Deshmukh',
      '+91 80 4100 0202 (Demo)',
      'community.demo@ripplebite.local',
      'Russel Market Road, Shivajinagar',
      'Shivajinagar',
      'Bengaluru',
      12.9857,
      77.6057,
      1,
      JSON.stringify(['prepared_meals', 'bakery_pastry', 'packaged_dry']),
      60,
      40,
      92,
      1,
      '09:00 - 21:30 IST',
    ],
    [
      'org-ngo-3',
      'Helping Hands (Demo)',
      'shelter',
      'Simulated neighbourhood food recovery collective supporting Jayanagar families.',
      'Ananya Hegde',
      '+91 80 4100 0203 (Demo)',
      'helping.demo@ripplebite.local',
      '11th Main Road, Jayanagar',
      'Jayanagar',
      'Bengaluru',
      12.9308,
      77.5838,
      1,
      JSON.stringify(['prepared_meals', 'fresh_produce', 'dairy_chilled']),
      50,
      30,
      89,
      1,
      '09:00 - 21:00 IST',
    ],
    [
      'org-ngo-4',
      'Namma Shelter Network (Demo)',
      'shelter',
      'Simulated eastern corridor transit shelter accepting dry and bakery surplus.',
      'Vikram Shetty',
      '+91 80 4100 0204 (Demo)',
      'namma.demo@ripplebite.local',
      'ITPL Main Road, Whitefield',
      'Whitefield',
      'Bengaluru',
      12.9698,
      77.75,
      1,
      JSON.stringify(['bakery_pastry', 'packaged_dry']),
      45,
      25,
      86,
      1,
      '10:00 - 20:00 IST',
    ],
  ] as const;

  for (const row of orgs) {
    db.run(
      `INSERT INTO organisations (
        id, name, type, description, contact_name, contact_phone, contact_email,
        address, area, city, latitude, longitude, verified, accepted_categories_json,
        total_capacity_servings, available_capacity_servings, reliability_score, active,
        operating_hours, is_simulated, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [...row, created, created]
    );
  }

  // 3. Organisation Memberships
  db.run(
    `INSERT INTO organisation_memberships (id, user_id, organisation_id, membership_role, membership_status, permissions_json, created_at)
     VALUES (?, ?, ?, 'owner', 'active', ?, ?)`,
    ['mem-1', 'user-provider-1', 'org-provider-1', JSON.stringify(['manage_donations', 'view_matches']), created]
  );
  db.run(
    `INSERT INTO organisation_memberships (id, user_id, organisation_id, membership_role, membership_status, permissions_json, created_at)
     VALUES (?, ?, ?, 'owner', 'active', ?, ?)`,
    ['mem-2', 'user-ngo-1', 'org-ngo-1', JSON.stringify(['accept_allocations', 'verify_delivery']), created]
  );

  // 4. Demo Donations
  db.run(
    `INSERT INTO donations (
      id, provider_organisation_id, provider_name, title, description, food_category,
      servings_available, servings_allocated, servings_remaining, prepared_at, pickup_deadline,
      storage_type, allergens_json, pickup_address, area, city, latitude, longitude,
      urgency, status, is_simulated, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [
      'don-demo-120',
      'org-provider-1',
      'Green Leaf Restaurant (Demo)',
      'Surplus Prepared Veg Biryani & Dal Tadka Trays',
      'Freshly cooked surplus lunch trays sealed in food-grade stainless containers, held above 60°C.',
      'prepared_meals',
      120,
      0,
      120,
      hoursAgo(1),
      hoursFromNow(3.5),
      'hot_held',
      JSON.stringify(['Dairy (Ghee)']),
      '100 Feet Road, Indiranagar',
      'Indiranagar',
      'Bengaluru',
      12.9716,
      77.6412,
      'high',
      'published',
      hoursAgo(0.5),
      hoursAgo(0.5),
    ]
  );

  db.run(
    `INSERT INTO donations (
      id, provider_organisation_id, provider_name, title, description, food_category,
      servings_available, servings_allocated, servings_remaining, prepared_at, pickup_deadline,
      storage_type, allergens_json, pickup_address, area, city, latitude, longitude,
      urgency, status, is_simulated, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [
      'don-demo-bakery',
      'org-provider-2',
      'Fresh Oven Bakery (Demo)',
      'Artisan Bread Rolls & Muffin Assortment',
      'Unserved morning bakery trays packed in sealed food-safe boxes for same-day distribution.',
      'bakery_pastry',
      35,
      0,
      35,
      hoursAgo(3),
      hoursFromNow(6),
      'ambient',
      JSON.stringify(['Gluten', 'Dairy']),
      'CMH Road, Indiranagar',
      'Indiranagar',
      'Bengaluru',
      12.9784,
      77.6408,
      'standard',
      'published',
      hoursAgo(1.5),
      hoursAgo(1.5),
    ]
  );

  db.run(
    `INSERT INTO donations (
      id, provider_organisation_id, provider_name, title, description, food_category,
      servings_available, servings_allocated, servings_remaining, prepared_at, pickup_deadline,
      storage_type, allergens_json, pickup_address, area, city, latitude, longitude,
      urgency, status, is_simulated, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    [
      'don-demo-prev-1',
      'org-provider-1',
      'Green Leaf Restaurant (Demo)',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'Completed simulated recovery batch from previous service cycle for baseline impact reporting.',
      'prepared_meals',
      85,
      85,
      0,
      hoursAgo(27),
      hoursAgo(23.5),
      'hot_held',
      JSON.stringify(['None declared']),
      '100 Feet Road, Indiranagar',
      'Indiranagar',
      'Bengaluru',
      12.9716,
      77.6412,
      'standard',
      'completed',
      hoursAgo(27),
      hoursAgo(23),
    ]
  );

  // 5. Prior Demo Allocations, Collections & Impact Records
  db.run(
    `INSERT INTO allocations (
      id, donation_id, donation_title, provider_organisation_id, ngo_id, ngo_name,
      allocated_servings, status, match_score, match_reasons_json, accepted_by_user_id,
      accepted_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', 93, ?, 'user-ngo-1', ?, ?, ?)`,
    [
      'alloc-demo-prev-1',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'org-provider-1',
      'org-ngo-1',
      'Hope Foundation (Demo)',
      50,
      JSON.stringify(['~4.4 km straight-line distance from Indiranagar', '50-serving capacity fit']),
      hoursAgo(26),
      hoursAgo(26.5),
      hoursAgo(23),
    ]
  );

  db.run(
    `INSERT INTO allocations (
      id, donation_id, donation_title, provider_organisation_id, ngo_id, ngo_name,
      allocated_servings, status, match_score, match_reasons_json, accepted_by_user_id,
      accepted_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'completed', 88, ?, 'user-ngo-1', ?, ?, ?)`,
    [
      'alloc-demo-prev-2',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'org-provider-1',
      'org-ngo-2',
      'Community Kitchen (Demo)',
      35,
      JSON.stringify(['~4.2 km straight-line distance from Indiranagar', '35-serving partial fit']),
      hoursAgo(25.8),
      hoursAgo(26.5),
      hoursAgo(23),
    ]
  );

  db.run(
    `INSERT INTO collections (
      id, allocation_id, donation_id, donation_title, provider_name, ngo_id, ngo_name,
      servings_count, volunteer_id, volunteer_name, collection_status, pickup_address,
      pickup_lat, pickup_lng, delivery_address, delivery_lat, delivery_lng,
      scheduled_pickup_at, actual_pickup_at, actual_delivery_at, pickup_confirmation,
      delivery_confirmation, discrepancy_report, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, NULL, ?, ?, ?)`,
    [
      'col-demo-prev-1',
      'alloc-demo-prev-1',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'Green Leaf Restaurant (Demo)',
      'org-ngo-1',
      'Hope Foundation (Demo)',
      50,
      'user-volunteer-1',
      'Karthik Rao',
      '100 Feet Road, Indiranagar, Bengaluru',
      12.9716,
      77.6412,
      '4th Block, Koramangala, Bengaluru',
      12.9352,
      77.6245,
      hoursAgo(25.5),
      hoursAgo(25),
      hoursAgo(23.5),
      'Simulated delivery verified at Koramangala shelter.',
      hoursAgo(26),
      hoursAgo(23.5),
    ]
  );

  db.run(
    `INSERT INTO collections (
      id, allocation_id, donation_id, donation_title, provider_name, ngo_id, ngo_name,
      servings_count, volunteer_id, volunteer_name, collection_status, pickup_address,
      pickup_lat, pickup_lng, delivery_address, delivery_lat, delivery_lng,
      scheduled_pickup_at, actual_pickup_at, actual_delivery_at, pickup_confirmation,
      delivery_confirmation, discrepancy_report, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, NULL, ?, ?, ?)`,
    [
      'col-demo-prev-2',
      'alloc-demo-prev-2',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'Green Leaf Restaurant (Demo)',
      'org-ngo-2',
      'Community Kitchen (Demo)',
      35,
      'user-volunteer-1',
      'Karthik Rao',
      '100 Feet Road, Indiranagar, Bengaluru',
      12.9716,
      77.6412,
      'Russel Market Road, Shivajinagar, Bengaluru',
      12.9857,
      77.6057,
      hoursAgo(25.2),
      hoursAgo(24.7),
      hoursAgo(23),
      'Simulated delivery verified at Shivajinagar kitchen.',
      hoursAgo(25.8),
      hoursAgo(23),
    ]
  );

  db.run(
    `INSERT INTO impact_records (
      id, allocation_id, donation_id, donation_title, provider_organisation_id,
      recipient_organisation_id, recipient_organisation_name, verified_delivered_servings,
      measured_weight_kg, verification_status, verified_at, verification_source, verified_by_user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', ?, 'ngo_confirmation', 'user-ngo-1')`,
    [
      'imp-demo-prev-1',
      'alloc-demo-prev-1',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'org-provider-1',
      'org-ngo-1',
      'Hope Foundation (Demo)',
      50,
      20,
      hoursAgo(23.5),
    ]
  );

  db.run(
    `INSERT INTO impact_records (
      id, allocation_id, donation_id, donation_title, provider_organisation_id,
      recipient_organisation_id, recipient_organisation_name, verified_delivered_servings,
      measured_weight_kg, verification_status, verified_at, verification_source, verified_by_user_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', ?, 'ngo_confirmation', 'user-ngo-1')`,
    [
      'imp-demo-prev-2',
      'alloc-demo-prev-2',
      'don-demo-prev-1',
      'Evening Curry & Steamed Rice Packs (Prior Demo)',
      'org-provider-1',
      'org-ngo-2',
      'Community Kitchen (Demo)',
      35,
      14,
      hoursAgo(23),
    ]
  );

  // 6. Notifications
  db.run(
    `INSERT INTO notifications (id, user_id, target_roles_json, title, message, type, is_read, link_href, created_at)
     VALUES (?, NULL, ?, ?, ?, 'donation_published', 0, '/matches', ?)`,
    [
      'notif-1',
      JSON.stringify(['provider', 'ngo', 'admin']),
      '120-serving surplus batch published',
      'Green Leaf Restaurant (Demo) published Surplus Prepared Veg Biryani & Dal Tadka Trays.',
      hoursAgo(0.5),
    ]
  );
  db.run(
    `INSERT INTO notifications (id, user_id, target_roles_json, title, message, type, is_read, link_href, created_at)
     VALUES (?, NULL, ?, ?, ?, 'match_found', 0, '/matches', ?)`,
    [
      'notif-2',
      JSON.stringify(['ngo', 'admin']),
      'Ripple Intelligence ready for 120-serving batch',
      'Hope Foundation (50), Community Kitchen (40), and Helping Hands (30) are eligible.',
      hoursAgo(0.45),
    ]
  );
}
