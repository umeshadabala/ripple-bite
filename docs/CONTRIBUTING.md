# Contributing to Ripple-Bite

## Development Workflow

1. Fork or branch from `main`.
2. Copy `.env.example` to `.env.local` and run `npm run db:seed:demo`.
3. Make focused changes while preserving the server-side `IRippleRepository` abstraction and RBAC checks (`lib/permissions/rbac.ts`).
4. Never commit `.env*` files (except `.env.example`), `data/*.sqlite*`, or real user credentials.
5. Before opening a pull request, ensure all checks pass:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm test
   npm run build
   ```
