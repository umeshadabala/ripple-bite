# Database Architecture — Ripple-Bite

## Table of Contents
- [Overview](#overview)
- [SQLite Demo Database](#sqlite-demo-database)
- [Supabase PostgreSQL Live Database](#supabase-postgresql-live-database)
- [Entity Relationship Diagram](#entity-relationship-diagram)

## Overview

Ripple-Bite separates **Demo** (`DATA_MODE=sqlite`) and **Live Production** (`DATA_MODE=supabase`) into two independent database backends behind `IRippleRepository` (`lib/repositories/types.ts`).

## SQLite Demo Database

- **Driver:** Node.js built-in `node:sqlite` (`DatabaseSync`) with `PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL`, and `BEGIN IMMEDIATE` transactions.
- **Location:** `SQLITE_DATABASE_PATH` (default `./data/demo.sqlite`).
- **Migrations (`db/migrations/`):** `001_initial.sql`, `002_custom_fields.sql`, `003_activity_logs_and_storage.sql`.

## Supabase PostgreSQL Live Database

- **Client:** `@supabase/supabase-js` + `@supabase/ssr`.
- **Schema (`db/supabase/migrations/001_supabase_schema.sql`):**
  - Tables: `organisations`, `profiles`, `volunteer_profiles`, `food_listings`, `matching_records`, `allocations`, `collections`, `notifications`, `activity_logs`, `impact_records`.
  - Transactional RPC: `accept_food_allocation(...)` using `SELECT ... FOR UPDATE` row locking.
  - Row Level Security (RLS), Storage buckets (`food-images`, `org-images`, `avatars`), and `supabase_realtime` publication.

## Entity Relationship Diagram

```mermaid
erDiagram
  ORGANISATIONS ||--o{ PROFILES : "employs / owns"
  ORGANISATIONS ||--o{ FOOD_LISTINGS : "publishes"
  FOOD_LISTINGS ||--o{ MATCHING_RECORDS : "evaluated for"
  FOOD_LISTINGS ||--o{ ALLOCATIONS : "split into"
  ORGANISATIONS ||--o{ ALLOCATIONS : "receives"
  ALLOCATIONS ||--|| COLLECTIONS : "generates"
  ALLOCATIONS ||--o| IMPACT_RECORDS : "verified into"
  PROFILES ||--o{ NOTIFICATIONS : "receives"
  PROFILES ||--o{ ACTIVITY_LOGS : "audits"
```
