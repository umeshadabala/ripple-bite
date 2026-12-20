# Development Status — Ripple-Bite

## Implemented

- [x] **Design System & Public Website:** Canonical Cream/Forest/Mint/Tangerine palette (`Inter`, `Inter Tight`, `Caveat`), responsive landing hero with ripple map & floating cards, `/about`, `/how-it-works`, `/providers`, `/ngos`, `/volunteers`, `/intelligence`, `/contact`, `/login`, `/signup`.
- [x] **Hybrid Database Architecture:**
  - Demo: Persistent SQLite (`./data/demo.sqlite`) with migrations `001`–`003`, `db:seed:demo`, `db:reset:demo`, and `SqliteRepository`.
  - Live Production: Supabase PostgreSQL (`db/supabase/migrations/001_supabase_schema.sql`), `accept_food_allocation` transactional RPC, RLS, Storage buckets, Realtime, and `SupabaseRepository`.
- [x] **Authentication & RBAC:** Server-side demo sessions vs. Supabase Auth (`@supabase/ssr`), `scrypt` password hashing, `assertPermission()` matrix (`lib/permissions/rbac.ts`), rate limiting, and `activity_logs` auditing.
- [x] **End-to-End Workflows:** Custom donations (including custom categories, pickup instructions, coordinates), Ripple Intelligence (`0.25D + 0.25C + 0.20F + 0.20U + 0.10R`), ACID multi-NGO partial allocations, validated collection transitions, NGO delivery verification, verified-only impact analytics, and editable profiles.
- [x] **Automated Tests:** 6 Vitest suites (14 tests) covering donations, matching/allocations, collections/impact, dual-DB isolation, custom E2E workflow, and RBAC/rate limiting.
