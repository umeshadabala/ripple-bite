import type { User, UserRole } from '@/types';

export type Permission =
  | 'donation:create'
  | 'donation:edit_own'
  | 'donation:cancel_own'
  | 'donation:discover'
  | 'matching:evaluate'
  | 'allocation:accept'
  | 'allocation:decline'
  | 'allocation:cancel_own'
  | 'collection:accept_task'
  | 'collection:confirm_pickup'
  | 'collection:confirm_delivery'
  | 'collection:verify_delivery'
  | 'profile:update_own'
  | 'organisation:manage_all'
  | 'admin:view_activity'
  | 'admin:demo_reset';

export const PUBLIC_REGISTRATION_ROLES: UserRole[] = ['provider', 'ngo', 'volunteer'];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  provider: [
    'donation:create',
    'donation:edit_own',
    'donation:cancel_own',
    'matching:evaluate',
    'allocation:cancel_own',
    'profile:update_own',
  ],
  ngo: [
    'donation:discover',
    'matching:evaluate',
    'allocation:accept',
    'allocation:decline',
    'allocation:cancel_own',
    'collection:verify_delivery',
    'profile:update_own',
  ],
  volunteer: [
    'collection:accept_task',
    'collection:confirm_pickup',
    'collection:confirm_delivery',
    'profile:update_own',
  ],
  admin: [
    'donation:create',
    'donation:edit_own',
    'donation:cancel_own',
    'donation:discover',
    'matching:evaluate',
    'allocation:accept',
    'allocation:decline',
    'allocation:cancel_own',
    'collection:accept_task',
    'collection:confirm_pickup',
    'collection:confirm_delivery',
    'collection:verify_delivery',
    'profile:update_own',
    'organisation:manage_all',
    'admin:view_activity',
    'admin:demo_reset',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function assertPermission(
  user: User | null,
  permission: Permission
): { ok: true } | { ok: false; status: number; error: string } {
  if (!user) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }
  if (!hasPermission(user.role, permission)) {
    return {
      ok: false,
      status: 403,
      error: `Role "${user.role}" does not have permission "${permission}".`,
    };
  }
  return { ok: true };
}
