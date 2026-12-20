import type { DemoSession, StoreSchema, User, UserRole } from '@/types';
import { loadSession, saveSession } from '@/lib/data/storage';

export function getDemoUsers(store: StoreSchema): User[] {
  return store.users;
}

export function getUserById(store: StoreSchema, userId: string): User | null {
  return store.users.find((u) => u.id === userId) ?? null;
}

export function getUserByRole(store: StoreSchema, role: UserRole): User | null {
  return store.users.find((u) => u.role === role) ?? null;
}

export function loginAsDemoUser(store: StoreSchema, userId: string): DemoSession | null {
  const user = getUserById(store, userId);
  if (!user) return null;
  const session: DemoSession = {
    userId: user.id,
    role: user.role,
    loggedInAt: new Date().toISOString(),
    isDemoSession: true,
  };
  saveSession(session);
  return session;
}

export function loginAsDemoRole(store: StoreSchema, role: UserRole): DemoSession | null {
  const user = getUserByRole(store, role);
  if (!user) return null;
  return loginAsDemoUser(store, user.id);
}

export function logoutDemoSession(): void {
  saveSession(null);
}

export function restoreDemoSession(store: StoreSchema): {
  session: DemoSession | null;
  user: User | null;
} {
  const session = loadSession();
  if (!session) return { session: null, user: null };
  const user = getUserById(store, session.userId);
  if (!user) {
    saveSession(null);
    return { session: null, user: null };
  }
  return { session, user };
}

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case 'provider':
      return '/dashboard/provider';
    case 'ngo':
      return '/dashboard/ngo';
    case 'volunteer':
      return '/dashboard/volunteer';
    case 'admin':
      return '/dashboard/admin';
  }
}
