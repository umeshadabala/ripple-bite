# Database Schema — Ripple-Bite

Both `DEMO_DATABASE_URL` and `LIVE_DATABASE_URL` use the exact same versioned relational schema (`db/migrations/001_initial.sql`):

1. `schema_migrations`: Tracks applied migration versions (`version`, `applied_at`).
2. `users`: Stores user ID, name, email (unique), `password_hash`, `auth_provider`, `account_status`, `role`, `is_demo_account`, recovery token fields, and timestamps.
3. `sessions`: Server-side session tokens bound to `environment_target` (`'demo' | 'live'`) and `expires_at`.
4. `organisations`: Providers, NGOs, community kitchens, and shelters with address, coordinates, verification, capacity, reliability, and `is_simulated` flag.
5. `organisation_memberships`: Links `users` to `organisations` with `membership_role`, `membership_status`, and `permissions_json` (supports multiple members per organisation).
6. `donations`: Surplus batches with `servings_available`, `servings_allocated`, `servings_remaining` (`CHECK` constraints enforce `servings_remaining >= 0` and `<= servings_available`), storage type, allergens, and status.
7. `matching_records`: Persisted Ripple Intelligence evaluations (`overall_score`, `distance_score`, `capacity_score`, `compatibility_score`, `urgency_score`, `reliability_score`, `explanation_json`, `evaluated_at`).
8. `allocations`: Links `donations` to recipient `organisations` with a partial unique index (`idx_unique_active_allocation`) preventing duplicate active allocations per `(donation_id, ngo_id)`.
9. `collections`: Logistics handoff tasks with `collection_status`, pickup/delivery addresses and coordinates, confirmation booleans, discrepancy report, and notes.
10. `impact_records`: Verified delivered servings (`verified_delivered_servings`, optional `measured_weight_kg`, `verification_status`, `verified_at`, `verification_source`).
11. `notifications`: Role- and user-targeted operational alerts.
