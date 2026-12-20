# Database Setup — Ripple-Bite

## 1. Demo SQLite Setup (Local)

1. Copy `.env.example` to `.env.local`:
   ```bash
   APP_ENV=development
   DATA_MODE=sqlite
   SQLITE_DATABASE_PATH=./data/demo.sqlite
   ```
2. Run migrations and seed:
   ```bash
   npm run db:seed:demo
   ```

## 2. Live Supabase Setup (Production)

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Run `db/supabase/migrations/001_supabase_schema.sql` in the Supabase **SQL Editor**.
3. Configure server-side environment variables:
   ```env
   APP_ENV=production
   DATA_MODE=supabase
   SUPABASE_URL=https://<project>.supabase.co
   SUPABASE_ANON_KEY=<publishable-or-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<secret-or-service-role-key>
   AUTH_SESSION_SECRET=<32+-char-random-secret>
   ```
4. Never expose `SUPABASE_SERVICE_ROLE_KEY` to client-side code or commit `.env.local`.
