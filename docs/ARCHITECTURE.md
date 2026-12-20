# Architecture — Ripple-Bite

## Overview

Ripple-Bite uses a unified Next.js App Router codebase with a server-side repository abstraction (`IRippleRepository`) separating application business logic from database-specific storage:

```text
Next.js UI (app/, components/)
        |
        v
Server API Routes (app/api/*) + RBAC (lib/permissions/rbac.ts)
        |
        v
Repository Abstraction (lib/repositories/index.ts)
   ├── SqliteRepository (DATA_MODE=sqlite -> ./data/demo.sqlite)
   └── SupabaseRepository (DATA_MODE=supabase -> Supabase PostgreSQL/Auth/Storage/Realtime)
```

## Key Principles

1. **Server-Side Environment Selection (`lib/config/env.ts`):** `APP_ENV` and `DATA_MODE` are evaluated strictly on the server. Browser parameters cannot switch databases.
2. **Shared Business Logic:** Validation (`lib/validations/schemas.ts`), Ripple Intelligence (`lib/matching/*`), and collection transition rules (`lib/services/collection-service.ts`) are shared identically by both providers.
3. **Strict Isolation:** Demo sessions (`ripple_bite_sid`) cannot access Supabase records, and `resetDemoData()` aborts with `SECURITY_ABORT` if invoked outside `sqlite` mode.
