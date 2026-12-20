# Changelog

## [0.2.0] - 2026-12-20
### Added
- Hybrid database architecture: SQLite (`DATA_MODE=sqlite`) for Demo and Supabase PostgreSQL/Auth/Storage/Realtime (`DATA_MODE=supabase`) for Live Production.
- Server-side RBAC permission matrix (`lib/permissions/rbac.ts`), sliding-window rate limiting (`lib/security/rate-limit.ts`), and `activity_logs` auditing.
- Complete public website (`/`, `/about`, `/how-it-works`, `/providers`, `/ngos`, `/volunteers`, `/intelligence`, `/contact`, `/login`, `/signup`) aligned to the canonical Cream/Forest/Mint/Tangerine design system.
- Custom-input donation fields (custom categories, pickup instructions, coordinates) and editable user/organisation profiles (`/profile`).
- File upload endpoint (`/api/upload`) supporting local demo uploads and Supabase Storage buckets.
- Comprehensive Vitest suites (6 files, 14 tests) and full technical documentation.

## [0.1.0] - 2026-12-20
### Added
- Initial Next.js 16 + TypeScript + Tailwind CSS v4 Ripple-Bite foundation, Ripple Intelligence scoring engine, and Bengaluru demo scenario.
