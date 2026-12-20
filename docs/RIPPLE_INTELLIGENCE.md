# Ripple Intelligence — Matching & Allocation Engine

Ripple Intelligence is a deterministic, explainable matching engine (`lib/matching/` and `lib/services/matching-service.ts`). It does **not** use random scores or hardcoded rankings.

## 1. Eligibility Filtering (`lib/matching/eligibility.ts`)

An organisation is filtered out (with a recorded rejection reason) if any of the following hold:
- Not a recipient organisation (`ngo`, `community_kitchen`, or `shelter`).
- `active === false` or `verified === false`.
- Donation is `cancelled`, `expired`, past `pickupDeadline`, or has `servingsRemaining <= 0`.
- Organisation `availableCapacityServings <= 0`.
- Food category is not in `org.acceptedCategories`.
- Straight-line Haversine distance exceeds `25 km` (when coordinates are present).

## 2. Weighted Scoring Formula (`lib/matching/scoring.ts`)

Each eligible recipient is scored from `0` to `100` using:

$$\text{Score} = 0.25D + 0.25C + 0.20F + 0.20U + 0.10R$$

- **D (25%) — Distance & Travel Suitability:** Haversine straight-line distance (`0 km = 100`, `25 km = 15`, missing coordinates = `50` neutral). Clearly labelled as approximate straight-line distance; no live road routing is configured.
- **C (25%) — NGO Capacity Fit:** Ratio of `min(availableCapacityServings, servingsRemaining)` to `servingsRemaining`, normalised to `25–100`.
- **F (20%) — Food Category Compatibility:** `100` for primary accepted category, `82` for secondary accepted categories.
- **U (20%) — Pickup Urgency Alignment:** Combines distance suitability and reliability weighted by donation urgency (`critical`, `high`, `standard`).
- **R (10%) — Organisation Reliability:** `org.reliabilityScore` (`0–100`).

## 3. Allocation Concurrency Note

Because Ripple-Bite uses browser `localStorage` (`ripple_bite_store_v2`), allocation mutations execute synchronously within `AppStateProvider`. This prevents duplicate allocations within the same browser session, **but does not provide cross-device or multi-user distributed concurrency guarantees**.
