# Ripple-Bite

**Got extra food? Let it ripple.**  
*Share More. Waste Less. Make Every Meal Matter.*

Built for **Arbiter Hacks V1**, Ripple-Bite is a surplus-food recovery, redistribution, matching, and logistics coordination platform. It connects restaurants, bakeries, and caterers with verified NGOs, community kitchens, and shelters using **Ripple Intelligence**—a deterministic, explainable matching engine.

---

## Hybrid Architecture

Ripple-Bite runs one unified Next.js codebase and business-logic layer across two completely isolated database environments selected strictly on the server:

- **Demo Environment (`DATA_MODE=sqlite`):** Persistent local SQLite database (`./data/demo.sqlite`) with repeatable SQL migrations, demo seed/reset scripts, one-click role switching, and custom-input support.
- **Live Production Environment (`DATA_MODE=supabase`):** Supabase PostgreSQL + Supabase Auth + Supabase Storage + Supabase Realtime + Row Level Security (RLS) + `accept_food_allocation` transactional RPC.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`#FBF6EC` Cream, `#14201A` Ink, `#0F3D2E` Forest, `#2BB5A0` Teal, `#F28C38` Tangerine, `#DDEFE3` Mint)
- **Databases:** Node `node:sqlite` (`DatabaseSync`) for Demo; `@supabase/supabase-js` & `@supabase/ssr` for Live Production
- **Validation, Maps & Charts:** Zod v4, Leaflet + OpenStreetMap, Recharts, Lucide React, Vitest

---

## Quick Start (Local SQLite Demo)

```bash
npm install
cp .env.example .env.local
npm run db:seed:demo
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Explore Demo** (`/login`) to sign in as Food Provider, NGO, Volunteer, or Admin.

### Verification Commands

```bash
npm run db:seed:demo  # Initialize & migrate ./data/demo.sqlite
npm run db:reset:demo # Clear & reset demo SQLite data (blocked in production)
npx tsc --noEmit      # TypeScript strict check
npm run lint          # ESLint check
npm test              # Run all 6 Vitest suites (14 tests)
npm run build         # Production build (40 routes)
```

---

## Environment Variables (`.env.example`)

| Variable | Demo Value | Production Value |
| --- | --- | --- |
| `APP_ENV` | `development` | `production` |
| `DATA_MODE` | `sqlite` | `supabase` |
| `SQLITE_DATABASE_PATH` | `./data/demo.sqlite` | *(unused)* |
| `SUPABASE_URL` | *(optional)* | `https://<project>.supabase.co` |
| `SUPABASE_ANON_KEY` | *(optional)* | Supabase Publishable / Anon Key |
| `SUPABASE_SERVICE_ROLE_KEY` | *(optional)* | Supabase Secret / Service Role Key |
| `AUTH_SESSION_SECRET` | Local dev secret | 32+ char random secret |

---

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Database Setup](docs/DATABASE_SETUP.md)
- [Database Migrations](docs/DATABASE_MIGRATIONS.md)
- [Authentication](docs/AUTHENTICATION.md)
- [Role & Permission Matrix](docs/ROLE_PERMISSIONS.md)
- [API Reference](docs/API.md)
- [Ripple Intelligence](docs/RIPPLE_INTELLIGENCE.md)
- [Demo Environment](docs/DEMO_ENVIRONMENT.md) & [Demo Guide](docs/DEMO_GUIDE.md)
- [Production Environment](docs/PRODUCTION_ENVIRONMENT.md) & [Deployment](docs/DEPLOYMENT.md)
- [Security](docs/SECURITY.md)
- [Known Limitations](docs/KNOWN_LIMITATIONS.md)
