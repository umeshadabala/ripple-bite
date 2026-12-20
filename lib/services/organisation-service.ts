import type {
  FoodCategory,
  Organisation,
  OrganisationType,
  StoreSchema,
} from '@/types';
import { generateId } from '@/lib/utils/format';

export function listOrganisations(
  store: StoreSchema,
  filter?: { type?: OrganisationType | 'all'; search?: string; activeOnly?: boolean }
): Organisation[] {
  return store.organisations.filter((org) => {
    if (filter?.type && filter.type !== 'all' && org.type !== filter.type) return false;
    if (filter?.activeOnly && !org.active) return false;
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      const hit =
        org.name.toLowerCase().includes(q) ||
        org.area.toLowerCase().includes(q) ||
        org.city.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });
}

export function getOrganisationById(
  store: StoreSchema,
  orgId: string | null
): Organisation | null {
  if (!orgId) return null;
  return store.organisations.find((o) => o.id === orgId) ?? null;
}

export interface CreateOrganisationInput {
  name: string;
  type: OrganisationType;
  description: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  area: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  acceptedCategories: FoodCategory[];
  totalCapacityServings: number;
  availableCapacityServings: number;
  operatingHours: string;
}

export function createOrganisation(
  store: StoreSchema,
  input: CreateOrganisationInput
): { store: StoreSchema; organisation: Organisation } {
  const now = new Date().toISOString();
  const organisation: Organisation = {
    id: generateId(),
    ...input,
    verified: true,
    reliabilityScore: 85,
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  return {
    store: {
      ...store,
      organisations: [organisation, ...store.organisations],
    },
    organisation,
  };
}

export function toggleOrganisationActive(
  store: StoreSchema,
  orgId: string
): StoreSchema {
  const now = new Date().toISOString();
  return {
    ...store,
    organisations: store.organisations.map((o) =>
      o.id === orgId ? { ...o, active: !o.active, updatedAt: now } : o
    ),
  };
}

export function toggleOrganisationVerified(
  store: StoreSchema,
  orgId: string
): StoreSchema {
  const now = new Date().toISOString();
  return {
    ...store,
    organisations: store.organisations.map((o) =>
      o.id === orgId ? { ...o, verified: !o.verified, updatedAt: now } : o
    ),
  };
}

export function updateOrganisationCapacity(
  store: StoreSchema,
  orgId: string,
  availableCapacityServings: number
): StoreSchema {
  const now = new Date().toISOString();
  return {
    ...store,
    organisations: store.organisations.map((o) =>
      o.id === orgId
        ? {
            ...o,
            availableCapacityServings: Math.max(
              0,
              Math.min(o.totalCapacityServings, availableCapacityServings)
            ),
            updatedAt: now,
          }
        : o
    ),
  };
}
