-- Ripple-Bite Relational Schema (v1)
-- Compatible with SQLite (local/zero-infra) and PostgreSQL (production).

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'local',
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'pending')),
  role TEXT NOT NULL CHECK (role IN ('provider', 'ngo', 'volunteer', 'admin')),
  phone TEXT NOT NULL DEFAULT '',
  avatar_initials TEXT NOT NULL,
  is_demo_account INTEGER NOT NULL DEFAULT 0,
  recovery_token TEXT,
  recovery_expires_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  environment_target TEXT NOT NULL CHECK (environment_target IN ('demo', 'live')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organisations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('provider', 'ngo', 'community_kitchen', 'shelter')),
  description TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  address TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  verified INTEGER NOT NULL DEFAULT 0,
  accepted_categories_json TEXT NOT NULL,
  total_capacity_servings INTEGER NOT NULL CHECK (total_capacity_servings >= 0),
  available_capacity_servings INTEGER NOT NULL CHECK (available_capacity_servings >= 0),
  reliability_score INTEGER NOT NULL DEFAULT 85 CHECK (reliability_score >= 0 AND reliability_score <= 100),
  active INTEGER NOT NULL DEFAULT 1,
  operating_hours TEXT NOT NULL,
  is_simulated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS organisation_memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  membership_role TEXT NOT NULL CHECK (membership_role IN ('owner', 'manager', 'member')),
  membership_status TEXT NOT NULL DEFAULT 'active' CHECK (membership_status IN ('active', 'invited', 'suspended')),
  permissions_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, organisation_id)
);

CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  provider_organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  food_category TEXT NOT NULL CHECK (food_category IN ('prepared_meals', 'bakery_pastry', 'fresh_produce', 'dairy_chilled', 'packaged_dry')),
  servings_available INTEGER NOT NULL CHECK (servings_available > 0),
  servings_allocated INTEGER NOT NULL DEFAULT 0 CHECK (servings_allocated >= 0),
  servings_remaining INTEGER NOT NULL CHECK (servings_remaining >= 0 AND servings_remaining <= servings_available),
  prepared_at TEXT NOT NULL,
  pickup_deadline TEXT NOT NULL,
  storage_type TEXT NOT NULL CHECK (storage_type IN ('hot_held', 'chilled', 'ambient', 'frozen')),
  allergens_json TEXT NOT NULL,
  pickup_address TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude REAL,
  longitude REAL,
  urgency TEXT NOT NULL CHECK (urgency IN ('critical', 'high', 'standard')),
  status TEXT NOT NULL CHECK (status IN ('published', 'matching', 'partially_allocated', 'accepted', 'collection_assigned', 'collected', 'delivered', 'completed', 'cancelled', 'expired', 'failed_delivery')),
  is_simulated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS matching_records (
  id TEXT PRIMARY KEY,
  donation_id TEXT NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  recipient_organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL,
  distance_score INTEGER NOT NULL,
  capacity_score INTEGER NOT NULL,
  compatibility_score INTEGER NOT NULL,
  urgency_score INTEGER NOT NULL,
  reliability_score INTEGER NOT NULL,
  distance_km REAL,
  eligible INTEGER NOT NULL,
  ineligible_reason TEXT,
  explanation_json TEXT NOT NULL,
  evaluated_at TEXT NOT NULL,
  UNIQUE(donation_id, recipient_organisation_id)
);

CREATE TABLE IF NOT EXISTS allocations (
  id TEXT PRIMARY KEY,
  donation_id TEXT NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  donation_title TEXT NOT NULL,
  provider_organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  ngo_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  ngo_name TEXT NOT NULL,
  allocated_servings INTEGER NOT NULL CHECK (allocated_servings >= 0),
  status TEXT NOT NULL CHECK (status IN ('recommended', 'accepted', 'declined', 'cancelled', 'collection_assigned', 'collected', 'delivered', 'completed', 'failed')),
  match_score INTEGER NOT NULL,
  match_reasons_json TEXT NOT NULL,
  accepted_by_user_id TEXT REFERENCES users(id),
  accepted_at TEXT,
  cancelled_at TEXT,
  declined_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Prevent duplicate active allocations for the same donation + recipient NGO
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_allocation
  ON allocations(donation_id, ngo_id)
  WHERE status NOT IN ('declined', 'cancelled', 'failed');

CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY,
  allocation_id TEXT NOT NULL UNIQUE REFERENCES allocations(id) ON DELETE CASCADE,
  donation_id TEXT NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  donation_title TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  ngo_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  ngo_name TEXT NOT NULL,
  servings_count INTEGER NOT NULL CHECK (servings_count > 0),
  volunteer_id TEXT REFERENCES users(id),
  volunteer_name TEXT,
  collection_status TEXT NOT NULL CHECK (collection_status IN ('pending', 'assigned', 'accepted', 'pickup_in_progress', 'collected', 'delivery_in_progress', 'delivered', 'completed', 'failed', 'cancelled')),
  pickup_address TEXT NOT NULL,
  pickup_lat REAL,
  pickup_lng REAL,
  delivery_address TEXT NOT NULL,
  delivery_lat REAL,
  delivery_lng REAL,
  scheduled_pickup_at TEXT NOT NULL,
  actual_pickup_at TEXT,
  actual_delivery_at TEXT,
  pickup_confirmation INTEGER NOT NULL DEFAULT 0,
  delivery_confirmation INTEGER NOT NULL DEFAULT 0,
  discrepancy_report TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS impact_records (
  id TEXT PRIMARY KEY,
  allocation_id TEXT NOT NULL UNIQUE REFERENCES allocations(id) ON DELETE CASCADE,
  donation_id TEXT NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  donation_title TEXT NOT NULL,
  provider_organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  recipient_organisation_id TEXT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  recipient_organisation_name TEXT NOT NULL,
  verified_delivered_servings INTEGER NOT NULL CHECK (verified_delivered_servings > 0),
  measured_weight_kg REAL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('verified', 'discrepancy')),
  verified_at TEXT NOT NULL,
  verification_source TEXT NOT NULL,
  verified_by_user_id TEXT NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  target_roles_json TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  link_href TEXT NOT NULL,
  created_at TEXT NOT NULL
);
