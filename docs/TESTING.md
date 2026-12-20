# Testing Guide — Ripple-Bite

## Test Commands

```bash
npm test          # Run all Vitest suites
npx tsc --noEmit  # TypeScript strict mode check
npm run lint      # ESLint check
npm run build     # Next.js production build
```

## Automated Test Suites (`tests/`)

| Suite | Coverage |
| --- | --- |
| `tests/donations.test.ts` | Donation creation, invalid quantity/deadline rejection, editing, cancellation + capacity restore, category filtering, deadline sorting, expiration sync. |
| `tests/matching-allocation.test.ts` | Eligibility filtering, weighted formula (`0.25D + 0.25C + 0.20F + 0.20U + 0.10R`), `120 -> 50 + 40 + 30 -> 0` partial splits, over-allocation/duplicate rejection, cancellation restore. |
| `tests/collection-impact.test.ts` | Full collection lifecycle, invalid transition blocking, duplicate pickup confirmation blocking, verified-only impact counting. |
| `tests/dual-db-isolation.test.ts` | Demo vs. live isolation, cross-DB session denial, live demo-reset blocking, ACID transactions. |
| `tests/e2e-custom-workflow.test.ts` | End-to-end custom provider org -> custom 75-serving listing -> Ripple Intelligence -> partial allocation -> volunteer pickup/delivery -> NGO verification -> impact update. |
| `tests/rbac-and-hybrid.test.ts` | RBAC permission matrix across all 4 roles, `APP_ENV=production` + `DATA_MODE=sqlite` guard, `SupabaseRepository.resetDemoData()` abort, rate limiting, and `activity_logs` auditing. |

## Troubleshooting

- **`vitest` ESM warning:** `vitest.config.ts` emits a harmless Vite native-config-loader notice; all tests execute and pass normally.
- **SQLite file lock:** Ensure only one server process accesses `./data/demo.sqlite` during CLI seed/reset operations.
