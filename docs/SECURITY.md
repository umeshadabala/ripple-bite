# Security — Ripple-Bite

1. **Server-Side Environment Selection (`lib/config/env.ts`):** `APP_ENV` and `DATA_MODE` are resolved strictly on the server. Browser parameters or localStorage cannot switch to the live database.
2. **Credential Protection:** `SUPABASE_SERVICE_ROLE_KEY` and `AUTH_SESSION_SECRET` are strictly server-side and never exposed to browser bundles. `.env.local` and `data/*.sqlite*` are gitignored.
3. **Role-Based Access Control (`lib/permissions/rbac.ts`):** Every API route validates the authenticated user and checks `assertPermission(user, permission)`. Public registration cannot assign `admin`.
4. **Row Level Security (RLS):** Supabase PostgreSQL tables enforce RLS policies (`db/supabase/migrations/001_supabase_schema.sql`) alongside server-side isolation.
5. **Rate Limiting & Audit Logging:** Sensitive endpoints (`/api/auth/login`, `/api/auth/register`, `/api/auth/recover`, `/api/admin/demo-reset`) enforce sliding-window rate limits, and critical mutations are logged to `activity_logs`.
6. **File Upload Validation:** `/api/upload` validates MIME type (`image/jpeg`, `image/png`, `image/webp`), extension, and size (`<= 2 MB`).
