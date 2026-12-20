import type { UserRole } from '@/types';
import {
  LayoutDashboard,
  PackagePlus,
  Sparkles,
  GitBranch,
  Truck,
  BarChart3,
  Settings,
  UserCog,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
  badgeText?: string;
}

export function getNavItemsForRole(role: UserRole): NavItem[] {
  const dashboardHref = `/dashboard/${role}`;

  const allItems: NavItem[] = [
    {
      label: 'Dashboard',
      href: dashboardHref,
      icon: LayoutDashboard,
      roles: ['provider', 'ngo', 'volunteer', 'admin'],
    },
    {
      label: 'Surplus Donations',
      href: '/donations',
      icon: PackagePlus,
      roles: ['provider', 'ngo', 'admin'],
    },
    {
      label: 'Ripple Intelligence',
      href: '/matches',
      icon: Sparkles,
      roles: ['provider', 'ngo', 'admin'],
      badgeText: 'Engine',
    },
    {
      label: 'Allocations',
      href: '/allocations',
      icon: GitBranch,
      roles: ['provider', 'ngo', 'admin'],
    },
    {
      label: 'Collections',
      href: '/collections',
      icon: Truck,
      roles: ['provider', 'ngo', 'volunteer', 'admin'],
    },
    {
      label: 'Impact Analytics',
      href: '/impact',
      icon: BarChart3,
      roles: ['provider', 'ngo', 'volunteer', 'admin'],
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: UserCog,
      roles: ['provider', 'ngo', 'volunteer', 'admin'],
    },
    {
      label: 'Demo Settings',
      href: '/settings',
      icon: Settings,
      roles: ['provider', 'ngo', 'volunteer', 'admin'],
    },
  ];

  return allItems.filter((item) => item.roles.includes(role));
}

export const ROLE_LABELS: Record<UserRole, string> = {
  provider: 'Food Provider',
  ngo: 'Recipient NGO',
  volunteer: 'Collection Volunteer',
  admin: 'Platform Admin',
};
