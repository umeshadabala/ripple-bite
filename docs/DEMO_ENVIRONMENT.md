# Demo Environment — Ripple-Bite

## Purpose

The **Demo Environment** (`APP_ENV=development`, `DATA_MODE=sqlite`) connects exclusively to `SQLITE_DATABASE_PATH` (`./data/demo.sqlite`) for hackathon presentations and judge exploration.

## Seeded Demo Dataset (`db/seed-demo.ts`)

- **Providers:** Green Leaf Restaurant (Demo), Fresh Oven Bakery (Demo), City Convention Catering (Demo).
- **NGOs:** Hope Foundation (Demo, 50 cap), Community Kitchen (Demo, 40 cap), Helping Hands (Demo, 30 cap), Namma Shelter Network (Demo, 25 cap).
- **Volunteers:** Karthik Rao, Divya Sharma.
- **Custom Input Support:** Judges can also create custom organisations, custom donations, partial allocations, and collection updates directly in the SQLite demo database.

## Demo Reset

Only an authenticated Demo Administrator (`user.role === 'admin' && user.isDemoAccount`) in `sqlite` mode can invoke `POST /api/admin/demo-reset` (or run `npm run db:reset:demo` locally). Both abort with `SECURITY_ABORT` in `supabase` / `production` mode.
