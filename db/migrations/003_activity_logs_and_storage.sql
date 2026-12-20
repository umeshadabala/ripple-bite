-- Migration 003: Activity audit logs, listing image_url, and user avatar_url

ALTER TABLE donations ADD COLUMN image_url TEXT;
ALTER TABLE users ADD COLUMN avatar_url TEXT;

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  actor_profile_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_status_deadline ON donations(status, pickup_deadline);
CREATE INDEX IF NOT EXISTS idx_allocations_ngo_status ON allocations(ngo_id, status);
CREATE INDEX IF NOT EXISTS idx_collections_status ON collections(collection_status);
