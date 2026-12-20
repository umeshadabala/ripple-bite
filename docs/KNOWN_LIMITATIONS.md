# Known Limitations — Ripple-Bite

1. **Distance Approximation:** Distances use Haversine straight-line calculation labelled as approximate; no live road-routing or live GPS tracking is configured.
2. **Browser Visual QA:** Automated browser screenshots via Chrome DevTools MCP require Chrome remote debugging (`chrome://inspect/#remote-debugging`) to be enabled on the host machine.
3. **Demo Dataset:** All organisations, coordinates, and servings seeded in `db/seed-demo.ts` are illustrative hackathon data, not real partnerships.
4. **SQLite Demo Persistence:** Hosted SQLite demo deployments require a persistent volume; serverless ephemeral storage will reset `./data/demo.sqlite` on cold starts.
