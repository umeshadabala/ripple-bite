# API Reference — Ripple-Bite

All endpoints live under `app/api/` and route through `getRepository()` (`SqliteRepository` or `SupabaseRepository`) with server-side RBAC (`assertPermission`).

## Table of Contents
- [Bootstrap & Authentication](#bootstrap--authentication)
- [Donations & Matching](#donations--matching)
- [Allocations & Collections](#allocations--collections)
- [Organisations, Profile, Upload & Admin](#organisations-profile-upload--admin)

## Bootstrap & Authentication

| Method & Path | Auth / Permission | Purpose |
| --- | --- | --- |
| `GET /api/bootstrap` | Public (scoped) | Returns `{ environmentMode, dataMode, appEnv, currentUser, store, realtimeConfig }`. Live unauthenticated requests receive empty operational arrays. |
| `POST /api/auth/demo` | Demo mode only | Signs into a demo user (`{ role }` or `{ userId }`). Returns `403` when `DATA_MODE=supabase`. |
| `POST /api/auth/register` | Public (rate-limited) | Registers `provider`, `ngo`, or `volunteer` (`admin` blocked). |
| `POST /api/auth/login` | Public (rate-limited) | Authenticates email/password and sets session cookie. |
| `POST /api/auth/logout` | Authenticated | Deletes session / signs out of Supabase Auth. |
| `POST /api/auth/recover` | Public (rate-limited) | Triggers password recovery (`{ email }`). |

## Donations & Matching

| Method & Path | Permission | Purpose |
| --- | --- | --- |
| `POST /api/donations` | `donation:create` | Creates and publishes a surplus food listing (Zod-validated). |
| `PATCH /api/donations` | `donation:edit_own` | Updates permitted fields on own listing (`{ donationId, input }`). |
| `DELETE /api/donations` | `donation:cancel_own` | Cancels eligible listing and restores allocated NGO capacity. |
| `POST /api/matches` | `matching:evaluate` | Evaluates and persists Ripple Intelligence `matching_records` for `{ donationId }`. |

## Allocations & Collections

| Method & Path | Permission | Purpose |
| --- | --- | --- |
| `POST /api/allocations` | `allocation:accept` | Atomically accepts full/partial servings (`{ donationId, ngoId, requestedServings, matchScore, matchReasons }`). |
| `PATCH /api/allocations` | `allocation:decline` | Records declined match recommendation. |
| `DELETE /api/allocations` | `allocation:cancel_own` | Cancels eligible allocation and restores remaining servings & NGO capacity. |
| `PATCH /api/collections` | `collection:*` | Validates and executes collection state transitions (`assigned -> accepted -> pickup_in_progress -> collected -> delivery_in_progress -> delivered -> completed` or `failed`/`cancelled`). |

## Organisations, Profile, Upload & Admin

| Method & Path | Permission | Purpose |
| --- | --- | --- |
| `POST / PATCH /api/organisations` | `organisation:manage_all` | Admin creation and active/verified toggles. |
| `PATCH /api/profile` | Authenticated | Updates user/volunteer details and linked organisation profile. |
| `PATCH /api/notifications` | Authenticated | Marks notifications read (`{ notificationId }` or `{ all: true }`). |
| `POST /api/upload` | Authenticated | Validates JPEG/PNG/WebP (`<= 2 MB`) and stores in `/public/uploads/demo/` or Supabase Storage. |
| `POST /api/admin/demo-reset` | `admin:demo_reset` (rate-limited) | Resets SQLite demo DB. Returns `403` in `supabase` / `production` mode. |
