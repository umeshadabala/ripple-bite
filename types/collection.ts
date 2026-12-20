export type CollectionStatus =
  | 'pending'
  | 'assigned'
  | 'accepted'
  | 'pickup_in_progress'
  | 'collected'
  | 'delivery_in_progress'
  | 'delivered'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface CollectionTask {
  id: string;
  allocationId: string;
  donationId: string;
  donationTitle: string;
  providerName: string;
  ngoId: string;
  ngoName: string;
  servingsCount: number;
  volunteerId: string | null;
  volunteerName: string | null;
  collectionStatus: CollectionStatus;
  pickupAddress: string;
  pickupLat: number | null;
  pickupLng: number | null;
  deliveryAddress: string;
  deliveryLat: number | null;
  deliveryLng: number | null;
  scheduledPickupAt: string;
  actualPickupAt: string | null;
  actualDeliveryAt: string | null;
  pickupConfirmation: boolean;
  deliveryConfirmation: boolean;
  discrepancyReport: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}
