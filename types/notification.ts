import type { UserRole } from './user';

export type NotificationType =
  | 'donation_published'
  | 'match_found'
  | 'allocation_accepted'
  | 'collection_assigned'
  | 'pickup_confirmed'
  | 'delivery_confirmed'
  | 'collection_failed'
  | 'system';

export interface AppNotification {
  id: string;
  targetRoles: UserRole[];
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  linkHref: string;
  createdAt: string;
}
