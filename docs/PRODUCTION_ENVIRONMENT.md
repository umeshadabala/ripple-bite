# Production (Live) Environment — Ripple-Bite

## Configuration

```env
APP_ENV=production
DATA_MODE=supabase
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=<publishable-or-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<secret-or-service-role-key>
AUTH_SESSION_SECRET=<32+-char-random-secret>
```

## Safeguards

- `APP_ENV=production` refuses `DATA_MODE=sqlite` and never falls back to demo data.
- Demo authentication (`POST /api/auth/demo`) and demo reset (`POST /api/admin/demo-reset`) return `403 Forbidden`.
- Demo banners and demo role-switchers are omitted from the UI when `environmentMode === 'live'`.
- Live allocations execute via the PostgreSQL `accept_food_allocation` RPC with `FOR UPDATE` row locking.
- Supabase Realtime subscribes to `food_listings`, `allocations`, `collections`, and `notifications` for authenticated live users.
