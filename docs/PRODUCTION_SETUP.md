# Production Setup — Ripple-Bite

See [PRODUCTION_ENVIRONMENT.md](PRODUCTION_ENVIRONMENT.md) and [DEPLOYMENT.md](DEPLOYMENT.md) for full details.

1. Set `RIPPLE_ENV=production`.
2. Set `LIVE_DATABASE_URL` to your dedicated production database (never a demo database).
3. Set `AUTH_SESSION_SECRET` to a 32+ character random secret.
4. Run `npm run build` and `npm start`.
5. Register your first production users via `/signup`.
