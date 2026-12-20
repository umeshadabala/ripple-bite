# Deployment — Ripple-Bite

## Live Production Deployment (Recommended: Vercel / Node Host)

Deploy with:
- `APP_ENV=production`
- `DATA_MODE=supabase`
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_SESSION_SECRET` (32+ random characters)

Ensure `db/supabase/migrations/001_supabase_schema.sql` has been applied to your Supabase project before starting.

## Hosted SQLite Demo Deployment Note

If deploying the **Demo** environment (`DATA_MODE=sqlite`) to a cloud host, mount a **persistent disk** at `./data` (for `demo.sqlite`) and `./public/uploads/demo`. Do **not** deploy SQLite onto ephemeral serverless filesystems expecting data to persist across restarts.
