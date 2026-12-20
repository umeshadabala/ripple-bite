export type UserRole = 'provider' | 'ngo' | 'volunteer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organisationId: string | null;
  phone: string;
  avatarInitials: string;
  isDemoAccount: boolean;
  onboardingCompleted?: boolean;
  createdAt: string;
}

export interface DemoSession {
  userId: string;
  role: UserRole;
  loggedInAt: string;
  isDemoSession: true;
}
