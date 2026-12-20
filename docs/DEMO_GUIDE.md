# Demo Guide & 2–3 Minute Presentation Flow — Ripple-Bite

> **Simulated Data Notice:** All organisations, addresses, serving counts, and impact totals are illustrative Bengaluru hackathon demo data stored in browser `localStorage`, not real partnerships or audited real-world impact.

## Seeded Bengaluru Scenario

- **Food Provider:** Spice Route Kitchen (Demo Provider) — Indiranagar, Bengaluru (`120` servings of *Surplus Prepared Veg Biryani & Dal Tadka Trays*).
- **Eligible Recipient Organisations:**
  1. **Hope Foundation (Demo)** — Koramangala (`50` servings available capacity)
  2. **Community Kitchen (Demo)** — Shivajinagar (`40` servings available capacity)
  3. **Helping Hands (Demo)** — Jayanagar (`30` servings available capacity)
- **Filtered-Out Example:** **Namma Shelter Network (Demo)** — Whitefield (filtered out for `prepared_meals` to demonstrate eligibility rules).

---

## 2–3 Minute Live Presentation Flow

1. **Reset & Login (0:00–0:25):**
   - Open `/settings` and click **Reset Demo Data** (or start fresh at `/login`).
   - Sign in as **Food Provider** (`provider.demo@ripplebite.local`).
2. **Provider & Surplus Batch (0:25–0:50):**
   - On **Provider Dashboard** (`/dashboard/provider`) and **Surplus Donations** (`/donations`), show the `120`-serving Indiranagar batch (or publish a new batch with storage/allergens/deadline).
3. **Ripple Intelligence (0:50–1:30):**
   - Open **Ripple Intelligence** (`/matches`).
   - Walk through the ranked NGOs, the `0.25D + 0.25C + 0.20F + 0.20U + 0.10R` score breakdown, approximate straight-line distance, and plain-language explanations.
   - Accept **50** servings for Hope Foundation, **40** for Community Kitchen, and **30** for Helping Hands—showing `servingsRemaining` drop `120 -> 70 -> 30 -> 0`.
4. **Collection & Map Verification (1:30–2:15):**
   - Switch role (top-right profile menu) to **Collection Volunteer** and open **Collections** (`/collections`).
   - Inspect the OpenStreetMap pickup/dropoff corridor, then step a task through **Accept -> Start Pickup -> Confirm Pickup -> Start Delivery -> Mark Delivered**.
   - Switch role to **Recipient NGO** and click **Confirm & Verify Delivery** (optionally entering measured weight in kg).
5. **Verified Impact (2:15–2:45):**
   - Open **Impact Analytics** (`/impact`) to show that **Verified Rescued** servings increased only after NGO verification, alongside the Recharts cycle comparison.
