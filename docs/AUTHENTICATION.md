# Authentication & Authorisation — Ripple-Bite

## Live Authentication

- **Registration (`POST /api/auth/register`):** Hashes passwords with Node `crypto.scryptSync` + 16-byte random salt (`lib/auth/password.ts`) and creates organisation + membership records for providers and NGOs.
- **Login (`POST /api/auth/login`):** Verifies password hash via `crypto.timingSafeEqual` and issues an HMAC-SHA256 signed HTTP-only `SameSite=Lax` cookie (`ripple_bite_sid`) backed by the `sessions` table.
- **Password Recovery (`POST /api/auth/recover`):** Stores a time-limited `recovery_token` without leaking email existence.
- **Logout (`POST /api/auth/logout`):** Deletes the server session record and clears the cookie.

## Demo Authentication

- `POST /api/auth/demo` is enabled **only** when `db.target === 'demo'` and creates sessions scoped to `environment_target = 'demo'`.

## Server-Side RBAC & Organisation Isolation

- `buildStoreFromDb()` and all mutation routes enforce role and organisation-membership boundaries on the server.
