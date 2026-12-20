# API Reference — Ripple-Bite

All routes execute server-side against the active database resolved by `getActiveDb()`.

## Bootstrap & Auth
- `GET /api/bootstrap` — Returns `{ environmentMode, appEnv, currentUser, store }` scoped to the active DB and user permissions.
- `POST /api/auth/demo` — Signs into a demo role/user (`403` when not in `demo` mode).
- `POST /api/auth/register` — Registers a new user (with `scrypt` password hash) and optional organisation.
- `POST /api/auth/login` — Authenticates email/password and sets HTTP-only signed cookie.
- `POST /api/auth/logout` — Deletes server session and clears cookie.
- `POST /api/auth/recover` — Generates time-limited password recovery token.
- `PATCH /api/profile` — Updates user/volunteer details and linked organisation profile.

## Operations
- `POST / PATCH / DELETE /api/donations` — Create, edit, or cancel donations.
- `POST /api/matches` — Evaluates and persists Ripple Intelligence `matching_records`.
- `POST / PATCH / DELETE /api/allocations` — Accept, decline, or cancel allocations (transaction-safe).
- `PATCH /api/collections` — Validates and applies collection status transitions and NGO verification.
- `POST / PATCH /api/organisations` — Admin organisation creation and active/verified toggles.
- `PATCH /api/notifications` — Marks notifications as read.
- `POST /api/admin/demo-reset` — Demo-admin-only reset (`403` on live DB or non-admin).
