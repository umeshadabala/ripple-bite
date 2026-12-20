# Data Model — Ripple-Bite

All domain entities are defined in `types/` and validated by `lib/validations/schemas.ts`.

## Core Entities

- **User (`types/user.ts`)**: Demo account with `role` (`provider | ngo | volunteer | admin`), `organisationId`, and `isDemoAccount: true`.
- **Organisation (`types/organisation.ts`)**: Provider or NGO with Bengaluru `GeoLocation`, `acceptedCategories`, `totalCapacityServings`, `availableCapacityServings`, and `reliabilityScore`.
- **Donation (`types/donation.ts`)**: Surplus food batch with `totalServings`, `remainingServings`, `urgency`, `pickupWindowStart/End`, `expiresAt`, and `status`.
- **Allocation (`types/allocation.ts`)**: Links a `Donation` to an `Organisation` (NGO) with `allocatedServings`, `matchScore`, `matchReasons`, and `status`.
- **CollectionTask (`types/collection.ts`)**: Logistics handoff from provider to NGO with `status` (`assigned -> en_route_pickup -> picked_up -> in_transit_delivery -> delivered`).
- **AppNotification (`types/notification.ts`)**: Role-targeted operational alerts.

## Ripple Intelligence Scoring Weights

`lib/matching/scoring.ts` computes a 0–100 score per eligible NGO:
- **Proximity (30%)**: Haversine distance from provider to NGO.
- **Capacity Fit (25%)**: How effectively the NGO's `availableCapacityServings` absorbs remaining servings.
- **Category Compatibility (15%)**: Match against `acceptedCategories`.
- **Pickup Urgency (15%)**: Combines proximity and reliability weighted by donation urgency.
- **Organisation Reliability (15%)**: Historical demo reliability score.
