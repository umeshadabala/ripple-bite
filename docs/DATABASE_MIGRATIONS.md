# Database Migrations — Ripple-Bite

## 1. Demo SQLite Migrations (`db/migrations/`)
- `001_initial.sql`: Core relational schema (`users`, `sessions`, `organisations`, `organisation_memberships`, `donations`, `matching_records`, `allocations`, `collections`, `impact_records`, `notifications`).
- `002_custom_fields.sql`: Custom category, pickup instructions, and volunteer/user profile fields.
- `003_activity_logs_and_storage.sql`: `activity_logs` audit table, `image_url`, `avatar_url`, and query indexes.

Run manually via:
```bash
npm run db:seed:demo
npm run db:reset:demo
```

## 2. Live Production Supabase Migrations (`db/supabase/migrations/`)
- `001_supabase_schema.sql`: PostgreSQL tables (`profiles`, `organisations`, `volunteer_profiles`, `food_listings`, `matching_records`, `allocations`, `collections`, `notifications`, `activity_logs`, `impact_records`), `accept_food_allocation` transactional RPC (`FOR UPDATE` row locking), RLS policies, Storage buckets (`food-images`, `org-images`, `avatars`), and `supabase_realtime` publication.
