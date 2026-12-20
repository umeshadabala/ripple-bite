export type DemoPersona = 'provider' | 'recipient' | 'volunteer' | 'admin';

export interface DemoPersonaProfile {
  id: DemoPersona;
  name: string;
  roleLabel: string;
  organisationName: string;
  city: string;
  email: string;
}

export type DemoDonationStatus =
  | 'available'
  | 'ready_for_pickup'
  | 'requested'
  | 'accepted'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export interface DemoDonation {
  id: string;
  title: string;
  providerName: string;
  category: 'Prepared Meals' | 'Bakery' | 'Produce' | 'Packaged';
  servings: number;
  pickupLocation: string;
  city: string;
  expiresAt: string;
  status: DemoDonationStatus;
  createdAt: string;
}

export interface DemoRequest {
  id: string;
  donationId: string;
  donationTitle: string;
  ngoName: string;
  servingsRequested: number;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  createdAt: string;
}

export interface DemoDelivery {
  id: string;
  donationId: string;
  donationTitle: string;
  pickupLocation: string;
  dropoffLocation: string;
  volunteerName: string | null;
  status: 'unassigned' | 'assigned' | 'picked_up' | 'completed';
  updatedAt: string;
}

export interface DemoActivity {
  id: string;
  actor: string;
  message: string;
  timestamp: string;
}

export interface DemoState {
  persona: DemoPersona | null;
  donations: DemoDonation[];
  requests: DemoRequest[];
  deliveries: DemoDelivery[];
  activities: DemoActivity[];
}

export const DEMO_PERSONAS: Record<DemoPersona, DemoPersonaProfile> = {
  provider: {
    id: 'provider',
    name: 'Aarav Nair (Simulated)',
    roleLabel: 'Food Provider',
    organisationName: 'Indiranagar Spice Kitchen (Sample)',
    city: 'Bengaluru',
    email: 'provider.sample@demo.ripplebite.local',
  },
  recipient: {
    id: 'recipient',
    name: 'Meera Iyer (Simulated)',
    roleLabel: 'NGO / Recipient',
    organisationName: 'Hope Community Kitchen (Sample)',
    city: 'Bengaluru',
    email: 'ngo.sample@demo.ripplebite.local',
  },
  volunteer: {
    id: 'volunteer',
    name: 'Rohan Kulkarni (Simulated)',
    roleLabel: 'Volunteer',
    organisationName: 'GreenWheel Volunteers (Sample)',
    city: 'Bengaluru',
    email: 'volunteer.sample@demo.ripplebite.local',
  },
  admin: {
    id: 'admin',
    name: 'Kavya Menon (Simulated)',
    roleLabel: 'Administrator',
    organisationName: 'Ripple-Bite Sandbox Ops',
    city: 'Bengaluru',
    email: 'admin.sample@demo.ripplebite.local',
  },
};

export function createInitialDemoState(persona: DemoPersona | null = null): DemoState {
  return {
    persona,
    donations: [
      {
        id: 'demo-don-101',
        title: 'Vegetable Pulao & Dal Trays',
        providerName: 'Indiranagar Spice Kitchen (Sample)',
        category: 'Prepared Meals',
        servings: 120,
        pickupLocation: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        expiresAt: 'Today, 8:30 PM',
        status: 'available',
        createdAt: '2026-12-20T10:00:00Z',
      },
      {
        id: 'demo-don-102',
        title: 'Whole-Wheat Bread & Buns',
        providerName: 'Koramangala Bakehouse (Sample)',
        category: 'Bakery',
        servings: 50,
        pickupLocation: '4th Block, Koramangala',
        city: 'Bengaluru',
        expiresAt: 'Today, 7:00 PM',
        status: 'accepted',
        createdAt: '2026-12-20T09:15:00Z',
      },
      {
        id: 'demo-don-103',
        title: 'Fresh Seasonal Fruit Boxes',
        providerName: 'Jayanagar Fresh Mart (Sample)',
        category: 'Produce',
        servings: 40,
        pickupLocation: '3rd Block, Jayanagar',
        city: 'Bengaluru',
        expiresAt: 'Today, 9:30 PM',
        status: 'delivered',
        createdAt: '2026-12-20T07:30:00Z',
      },
    ],
    requests: [
      {
        id: 'demo-req-201',
        donationId: 'demo-don-102',
        donationTitle: 'Whole-Wheat Bread & Buns',
        ngoName: 'Hope Community Kitchen (Sample)',
        servingsRequested: 50,
        status: 'accepted',
        createdAt: '2026-12-20T09:30:00Z',
      },
    ],
    deliveries: [
      {
        id: 'demo-del-301',
        donationId: 'demo-don-102',
        donationTitle: 'Whole-Wheat Bread & Buns',
        pickupLocation: '4th Block, Koramangala, Bengaluru',
        dropoffLocation: 'Hope Community Kitchen, Ulsoor, Bengaluru',
        volunteerName: null,
        status: 'unassigned',
        updatedAt: '2026-12-20T09:35:00Z',
      },
      {
        id: 'demo-del-302',
        donationId: 'demo-don-103',
        donationTitle: 'Fresh Seasonal Fruit Boxes',
        pickupLocation: '3rd Block, Jayanagar, Bengaluru',
        dropoffLocation: 'Seva Shelter, Shivajinagar, Bengaluru',
        volunteerName: 'Rohan Kulkarni (Simulated)',
        status: 'completed',
        updatedAt: '2026-12-20T08:45:00Z',
      },
    ],
    activities: [
      {
        id: 'demo-act-1',
        actor: 'Rohan Kulkarni (Simulated)',
        message: 'Completed simulated delivery of Fresh Seasonal Fruit Boxes (40 servings).',
        timestamp: '2026-12-20T08:45:00Z',
      },
      {
        id: 'demo-act-2',
        actor: 'Hope Community Kitchen (Sample)',
        message: 'Request accepted for Whole-Wheat Bread & Buns (50 servings).',
        timestamp: '2026-12-20T09:30:00Z',
      },
    ],
  };
}
