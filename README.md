# Ripple-Bite

**Got extra food? Let it ripple.**  
*Share More. Waste Less. Make Every Meal Matter.*

Ripple-Bite is a full-stack surplus-food recovery, redistribution, matching, and logistics coordination platform built for **Arbiter Hacks V1**. It connects restaurants, bakeries, and caterers with verified NGOs, community kitchens, and shelters using **Ripple Intelligence**—a deterministic, explainable matching and partial-allocation engine.

---

## Table of Contents

- [Problem Statement & Why Ripple-Bite Exists](#problem-statement--why-ripple-bite-exists)
- [Our Solution & How It Works](#our-solution--how-it-works)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Complete Application Workflow](#complete-application-workflow)
- [Ripple Intelligence Matching Engine](#ripple-intelligence-matching-engine)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [System & Database Architecture](#system--database-architecture)
- [Authentication & Role-Based Permissions](#authentication--role-based-permissions)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Database Initialization & Migrations](#database-initialization--migrations)
- [Demo Setup & Sample Accounts](#demo-setup--sample-accounts)
- [Supabase Production Configuration](#supabase-production-configuration)
- [Running Tests](#running-tests)
- [Deployment Instructions](#deployment-instructions)
- [Security Considerations](#security-considerations)
- [Project Structure](#project-structure)
- [API Overview](#api-overview)
- [Current Limitations & Roadmap](#current-limitations--future-roadmap)
- [Contributing](#contributing)

---

## Problem Statement & Why Ripple-Bite Exists

Restaurants, bakeries, hotels, and catering kitchens frequently end service with safe, edible surplus food. At the same time, NGOs, shelters, and community kitchens need reliable meal supplies. Ad-hoc phone calls and spreadsheets fail to coordinate food categories, storage requirements, shelter capacities, and tight pickup deadlines—leading to avoidable food waste.

Ripple-Bite exists to replace manual coordination with a structured, transparent recovery loop—not a consumer food marketplace or delivery app.

---

## Our Solution & How It Works

```mermaid
flowchart LR
  P["Food Provider<br/>Publishes Surplus"] --> RI["Ripple Intelligence<br/>0.25D + 0.25C + 0.20F + 0.20U + 0.10R"]
  RI --> A["Allocation Engine<br/>Full & Partial Splits"]
  A --> V["Volunteer<br/>Pickup & Delivery"]
  V --> N["Recipient NGO<br/>Verifies Receipt"]
  N --> I["Impact Ledger<br/>Verified Servings Only"]
```

1. **Publish:** Providers log food title, category (including custom categories), servings, preparation time, pickup deadline, storage conditions, allergens, pickup address, and optional coordinates.
2. **Match:** Ripple Intelligence filters ineligible organisations and ranks eligible recipients with transparent score breakdowns and plain-language explanations.
3. **Allocate:** Multiple NGOs can accept partial quantities inside ACID database transactions (e.g., `120` servings split as `50 + 40 + 30`), preventing over-allocation and duplicate acceptance.
4. **Collect & Verify:** Volunteers advance collection tasks from pickup to delivery; recipient NGOs verify receipt before meals count toward rescued-food impact.

---

## Key Features

- **Hybrid Dual-Database Architecture:** One codebase running against **local SQLite** (`DATA_MODE=sqlite`) for hackathon demos and **Supabase PostgreSQL / Auth / Storage / Realtime** (`DATA_MODE=supabase`) for live production.
- **Custom-Input Support:** Both Demo and Live modes support custom organisations, custom food categories (`Other`), arbitrary serving counts, pickup instructions, and editable user/organisation profiles.
- **Explainable Matching:** Deterministic weighted scoring with explicit rejection reasons for filtered-out organisations.
- **Interactive Maps & Analytics:** Leaflet + OpenStreetMap pickup/destination corridors and Recharts impact breakdowns.
- **Server-Side RBAC & Auditing:** Role-based permission checks on every API route, rate limiting on auth/reset endpoints, and `activity_logs` auditing.

---

## User Roles

| Role | Primary Capabilities |
| --- | --- |
| **Food Provider** | Create/edit/cancel own surplus listings, view Ripple Intelligence matches, track allocations and collections, manage own organisation profile. |
| **Recipient NGO** | Browse and filter available listings, review match explanations, accept full or partial allocations, cancel eligible allocations, verify deliveries. |
| **Volunteer** | View assigned/available collection tasks, inspect pickup/dropoff corridors, accept assignments, confirm pickup and delivery with notes. |
| **Administrator** | View platform-wide records, create/activate/verify organisations, monitor activity, and reset the SQLite demo database (blocked in production). |

---

## Complete Application Workflow

1. **Public Website:** `/` (hero ripple map & floating cards), `/about`, `/how-it-works`, `/providers`, `/ngos`, `/volunteers`, `/intelligence`, `/impact`, `/contact`, `/login`, `/signup`.
2. **Demo Entry (`/login`):** One-click entry for **Provider**, **NGO**, **Volunteer**, or **Admin** in `DATA_MODE=sqlite`, plus an in-header role switcher.
3. **Live Auth (`/login`, `/signup`):** Email/password registration, login, password recovery, and HTTP-only session management via Supabase Auth (`DATA_MODE=supabase`).
4. **Operational Workspaces:** `/dashboard/{provider,ngo,volunteer,admin}`, `/donations`, `/donations/[id]`, `/matches`, `/allocations`, `/collections`, `/impact`, `/profile`, `/settings`.

---

## Ripple Intelligence Matching Engine

Hard eligibility checks (`lib/matching/eligibility.ts`) filter out inactive or unverified organisations, expired or cancelled donations, incompatible food categories, zero-capacity shelters, and locations beyond `25 km` straight-line distance.

Eligible recipients are scored `0–100` (`lib/matching/scoring.ts`):

$$\text{Score} = 0.25D + 0.25C + 0.20F + 0.20U + 0.10R$$

- **D (25%):** Straight-line Haversine distance suitability (clearly labelled approximate; neutral `50` when coordinates are absent).
- **C (25%):** Available NGO capacity vs. remaining servings.
- **F (20%):** Food category compatibility.
- **U (20%):** Pickup urgency and deadline alignment.
- **R (10%):** Organisation reliability score.

> **Disclaimer:** Ripple Intelligence assists logistics matching only; it does not certify food safety or provide live road-routing ETAs.

---

## Screenshots

Automated browser screenshots are not included in this repository because Chrome DevTools remote debugging was not enabled on the build host. You can inspect the running UI locally at `http://localhost:3000` after following [Installation & Setup](#installation--setup).

---

## Technology Stack

- **Frontend:** Next.js 16.5 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, Lucide React, Recharts, Leaflet
- **Validation:** Zod v4
- **Demo Database:** Node.js `node:sqlite` (`DatabaseSync` with `WAL` mode & `BEGIN IMMEDIATE` transactions)
- **Live Backend:** Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`), Supabase Storage, Supabase Realtime (`@supabase/supabase-js`)
- **Testing:** Vitest

---

## System & Database Architecture

```mermaid
flowchart TB
  UI["Next.js App Router UI<br/>(app/, components/)"] --> API["Server API Routes<br/>(app/api/*) + RBAC"]
  API --> REPO["IRippleRepository<br/>(lib/repositories/index.ts)"]
  REPO -->|"DATA_MODE=sqlite"| SQLITE["SqliteRepository<br/>(./data/demo.sqlite)"]
  REPO -->|"DATA_MODE=supabase"| SUPA["SupabaseRepository<br/>(PostgreSQL + RPC + Storage + Realtime)"]
```

- **Demo (`DATA_MODE=sqlite`):** Persists to `./data/demo.sqlite` using migrations `db/migrations/001_initial.sql`, `002_custom_fields.sql`, and `003_activity_logs_and_storage.sql`.
- **Live (`DATA_MODE=supabase`):** Connects to Supabase PostgreSQL (`db/supabase/migrations/001_supabase_schema.sql`) with Row Level Security and the `accept_food_allocation` `FOR UPDATE` RPC.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DATABASE.md](docs/DATABASE.md) for full details.

---

## Authentication & Role-Based Permissions

- **Server-Side RBAC (`lib/permissions/rbac.ts`):** Every mutation route calls `assertPermission(user, permission)`. Public registration (`/api/auth/register`) only allows `provider`, `ngo`, or `volunteer` (`admin` cannot be self-assigned).
- **Session Isolation:** SQLite demo sessions use HMAC-SHA256 signed HTTP-only cookies (`ripple_bite_sid`) bound to `environment_target='demo'`. Production uses Supabase Auth SSR cookies.

See [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) and [docs/ROLE_PERMISSIONS.md](docs/ROLE_PERMISSIONS.md).

---

## Installation & Setup

```bash
git clone https://github.com/umeshadabala/ripple-bite.git
cd ripple-bite
npm install
cp .env.example .env.local
```

---

## Environment Variables

Defined in [`.env.example`](.env.example) and resolved strictly on the server by [`lib/config/env.ts`](lib/config/env.ts):

| Variable | Description |
| --- | --- |
| `APP_ENV` | `development` or `production`. Production refuses `DATA_MODE=sqlite`. |
| `DATA_MODE` | `sqlite` (Demo) or `supabase` (Live Production). |
| `SQLITE_DATABASE_PATH` | File path for demo SQLite DB (default `./data/demo.sqlite`). |
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_ANON_KEY` | Supabase anon/publishable key (also accepts `SUPABASE_PUBLISHABLE_KEY`). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role/secret key (also accepts `SUPABASE_SECRET_KEY`). |
| `AUTH_SESSION_SECRET` | HMAC signing secret for demo sessions (`24+` chars required in production). |

---

## Database Initialization & Migrations

```bash
npm run db:seed:demo   # Apply SQLite migrations 001-003 to ./data/demo.sqlite
npm run db:reset:demo  # Clear demo SQLite tables (aborts if DATA_MODE=supabase)
```

For Supabase, run [`db/supabase/migrations/001_supabase_schema.sql`](db/supabase/migrations/001_supabase_schema.sql) in the Supabase **SQL Editor**. See [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md).

---

## Demo Setup & Sample Accounts

Start the local demo server:

```bash
npm run dev
```

Open `http://localhost:3000/login` for one-click sign-in as:
- **Food Provider:** `provider.demo@ripplebite.local` (Green Leaf Restaurant)
- **Recipient NGO:** `ngo.demo@ripplebite.local` (Hope Foundation)
- **Volunteer:** `volunteer.demo@ripplebite.local` (Karthik Rao)
- **Administrator:** `admin.demo@ripplebite.local` (Meera Krishnan)

See [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md) for the full presentation walkthrough.

---

## Supabase Production Configuration

1. Create a Supabase project and run [`db/supabase/migrations/001_supabase_schema.sql`](db/supabase/migrations/001_supabase_schema.sql).
2. Set `APP_ENV=production`, `DATA_MODE=supabase`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `AUTH_SESSION_SECRET`.
3. See [docs/PRODUCTION_SETUP.md](docs/PRODUCTION_SETUP.md) for full details.

---

## Running Tests

```bash
npx tsc --noEmit  # TypeScript strict check
npm run lint      # ESLint
npm test          # Vitest (6 suites, 14 tests)
npm run build     # Next.js production build
```

See [docs/TESTING.md](docs/TESTING.md) for test coverage details.

---

## Deployment Instructions

- **Production:** Deploy to Vercel or a Node.js host with `APP_ENV=production` and `DATA_MODE=supabase`.
- **Hosted SQLite Demo:** Requires a persistent disk mounted at `./data` and `./public/uploads/demo`. Do not deploy SQLite to ephemeral serverless storage.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## Security Considerations

- `SUPABASE_SERVICE_ROLE_KEY` and `AUTH_SESSION_SECRET` never reach client bundles.
- `.env.local` and `data/*.sqlite*` are gitignored.
- Sliding-window rate limiting protects `/api/auth/login`, `/api/auth/register`, `/api/auth/recover`, and `/api/admin/demo-reset`.
- File uploads (`/api/upload`) validate MIME type (`jpeg`, `png`, `webp`), extension, and size (`<= 2 MB`).

See [docs/SECURITY.md](docs/SECURITY.md).

---

## Project Structure

```text
ripple-bite/
├── app/                 # Next.js App Router pages & API routes (app/api/*)
├── components/          # Shared UI primitives, public chrome, AppShell, maps
├── db/
│   ├── migrations/      # SQLite migrations (001-003)
│   ├── supabase/        # Supabase PostgreSQL schema, RPC, RLS, Storage, Realtime
│   ├── migrate.ts       # SQLite migration runner
│   └── seed-demo.ts     # Idempotent demo seeding & reset guard
├── docs/                # Architecture, DB, Auth, RBAC, API, Testing & Deployment guides
├── lib/
│   ├── auth/            # Password hashing, signed sessions, hybrid Supabase/SQLite auth
│   ├── config/          # Server-side environment & DATA_MODE resolver
│   ├── db/              # SQLite client, repository mapper, ACID transactions
│   ├── matching/        # Ripple Intelligence eligibility, scoring & explanations
│   ├── permissions/     # Server-side RBAC permission matrix
│   ├── realtime/        # Supabase Realtime subscription hook
│   ├── repositories/    # IRippleRepository, SqliteRepository, SupabaseRepository
│   ├── security/        # Sliding-window rate limiter
│   ├── services/        # Shared domain helpers
│   └── validations/     # Zod v4 schemas
├── scripts/             # CLI seed & reset scripts (db:seed:demo, db:reset:demo)
├── tests/               # Vitest unit, integration, RBAC, E2E & isolation suites
└── types/               # Strict TypeScript domain models
```

---

## API Overview

All operational endpoints are under `/api/*` (`bootstrap`, `auth/*`, `donations`, `matches`, `allocations`, `collections`, `organisations`, `notifications`, `profile`, `upload`, `admin/demo-reset`). See [docs/API_REFERENCE.md](docs/API_REFERENCE.md) for request/response formats and permission requirements.

---

## Current Limitations & Future Roadmap

- **Current Limitations:** Distances are Haversine straight-line approximations (no live road routing or GPS tracking); `POST /api/auth/recover` in SQLite demo mode records tokens without an external SMTP server; `SupabaseRepository` live integration tests require live Supabase credentials in `.env.local` (all 14 automated tests currently run against SQLite + mocked/guarded `SupabaseRepository`).
- **Roadmap:** Automated live-Supabase integration test runner, optional road-routing API integration, and SMTP delivery for SQLite dev recovery flows.

---

## Contributing

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).
