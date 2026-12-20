export type OrganisationType =
  | 'provider'
  | 'ngo'
  | 'community_kitchen'
  | 'shelter';

export type FoodCategory =
  | 'prepared_meals'
  | 'bakery_pastry'
  | 'fresh_produce'
  | 'dairy_chilled'
  | 'packaged_dry';

export function isRecipientOrganisationType(type: OrganisationType): boolean {
  return type === 'ngo' || type === 'community_kitchen' || type === 'shelter';
}

export interface Organisation {
  id: string;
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
  verified: boolean;
  acceptedCategories: FoodCategory[];
  totalCapacityServings: number;
  availableCapacityServings: number;
  reliabilityScore: number; // 0 to 100
  active: boolean;
  operatingHours: string;
  createdAt: string;
  updatedAt: string;
}
