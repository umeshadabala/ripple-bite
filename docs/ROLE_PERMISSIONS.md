# Role & Permission Matrix — Ripple-Bite

Enforced server-side via `lib/permissions/rbac.ts` (`assertPermission`) and Supabase RLS (`db/supabase/migrations/001_supabase_schema.sql`).

| Permission | Provider | NGO | Volunteer | Admin |
| --- | :---: | :---: | :---: | :---: |
| `donation:create` / `edit_own` / `cancel_own` | Yes | No | No | Yes |
| `donation:discover` | No | Yes | No | Yes |
| `matching:evaluate` | Yes | Yes | No | Yes |
| `allocation:accept` / `decline` | No | Yes | No | Yes |
| `allocation:cancel_own` | Yes | Yes | No | Yes |
| `collection:accept_task` / `confirm_pickup` / `confirm_delivery` | No | No | Yes | Yes |
| `collection:verify_delivery` | No | Yes | No | Yes |
| `profile:update_own` | Yes | Yes | Yes | Yes |
| `organisation:manage_all` / `admin:view_activity` | No | No | No | Yes |
| `admin:demo_reset` (SQLite Demo only) | No | No | No | Yes |

Public registration (`/api/auth/register`) only permits `provider`, `ngo`, or `volunteer` (`PUBLIC_REGISTRATION_ROLES`).
