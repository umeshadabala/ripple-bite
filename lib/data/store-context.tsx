'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AppNotification,
  CollectionStatus,
  ImpactSummary,
  Organisation,
  StoreSchema,
  User,
  UserRole,
} from '@/types';
import { computeImpactSummary } from '@/lib/services/impact-service';
import { useSupabaseRealtime } from '@/lib/realtime/use-supabase-realtime';
import type { CreateDonationInput, EditDonationInput } from '@/lib/services/donation-service';
import type { CreateOrganisationInput } from '@/lib/services/organisation-service';

const EMPTY_STORE: StoreSchema = {
  version: 2,
  lastUpdatedAt: '',
  isSimulatedDemo: true,
  users: [],
  organisations: [],
  donations: [],
  allocations: [],
  collections: [],
  impactRecords: [],
  notifications: [],
};

interface ActionResult {
  ok: boolean;
  error?: string;
  donationId?: string;
}

interface AppStateContextValue {
  isHydrated: boolean;
  bootstrapError: string | null;
  environmentMode: 'demo' | 'live';
  isDemoMode: boolean;
  store: StoreSchema;
  currentUser: User | null;
  currentOrganisation: Organisation | null;
  roleNotifications: AppNotification[];
  unreadCount: number;
  impactSummary: ImpactSummary;
  refreshStore: () => Promise<void>;
  loginByRole: (role: UserRole) => Promise<ActionResult>;
  loginByUserId: (userId: string) => Promise<ActionResult>;
  loginLive: (email: string, password: string) => Promise<ActionResult>;
  registerLive: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    organisationName?: string;
    organisationType?: 'provider' | 'ngo' | 'community_kitchen' | 'shelter';
    address?: string;
    area?: string;
    city?: string;
  }) => Promise<ActionResult>;
  logout: () => Promise<void>;
  publishDonation: (input: CreateDonationInput) => Promise<ActionResult>;
  modifyDonation: (donationId: string, input: EditDonationInput) => Promise<ActionResult>;
  cancelPublishedDonation: (donationId: string) => Promise<ActionResult>;
  acceptDonationAllocation: (params: {
    donationId: string;
    ngoId: string;
    requestedServings: number;
    matchScore: number;
    matchReasons: string[];
  }) => Promise<ActionResult>;
  declineDonationMatch: (params: {
    donationId: string;
    ngoId: string;
    matchScore: number;
    reason?: string;
  }) => Promise<void>;
  cancelDonationAllocation: (allocationId: string) => Promise<ActionResult>;
  updateCollectionTask: (params: {
    collectionId: string;
    nextStatus: CollectionStatus;
    notes?: string;
    measuredWeightKg?: number | null;
    discrepancyReport?: string | null;
  }) => Promise<ActionResult>;
  addOrganisation: (input: CreateOrganisationInput) => Promise<ActionResult>;
  toggleOrgActive: (orgId: string) => Promise<void>;
  toggleOrgVerified: (orgId: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemo: () => Promise<ActionResult>;
  exportJson: () => string;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [environmentMode, setEnvironmentMode] = useState<'demo' | 'live'>('live');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [store, setStore] = useState<StoreSchema>(EMPTY_STORE);
  const [realtimeConfig, setRealtimeConfig] = useState<{
    url: string;
    anonKey: string;
  } | null>(null);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { cache: 'no-store' });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        setBootstrapError(errJson.error ?? `Server error (${res.status})`);
        return;
      }
      setBootstrapError(null);
      const data = (await res.json()) as {
        environmentMode: 'demo' | 'live';
        currentUser: User | null;
        store: StoreSchema;
        realtimeConfig?: { url: string; anonKey: string } | null;
      };
      setEnvironmentMode(data.environmentMode);
      setCurrentUser(data.currentUser);
      setStore(data.store);
      setRealtimeConfig(data.realtimeConfig ?? null);
    } catch (err) {
      setBootstrapError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void refreshStore();
    });
  }, [refreshStore]);

  useSupabaseRealtime({
    enabled: Boolean(realtimeConfig && currentUser && environmentMode === 'live'),
    supabaseUrl: realtimeConfig?.url,
    supabaseAnonKey: realtimeConfig?.anonKey,
    onEvent: () => {
      void refreshStore();
    },
  });

  const currentOrganisation = useMemo(() => {
    if (!currentUser?.organisationId) return null;
    return store.organisations.find((o) => o.id === currentUser.organisationId) ?? null;
  }, [currentUser, store.organisations]);

  const roleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return store.notifications.filter((n) => n.targetRoles.includes(currentUser.role));
  }, [currentUser, store.notifications]);

  const unreadCount = useMemo(
    () => roleNotifications.filter((n) => !n.read).length,
    [roleNotifications]
  );

  const impactSummary = useMemo(() => computeImpactSummary(store), [store]);

  const postJson = useCallback(
    async (url: string, method: string, body?: unknown): Promise<ActionResult> => {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        donationId?: string;
      };
      if (!res.ok) {
        return { ok: false, error: json.error ?? 'Request failed.' };
      }
      await refreshStore();
      return { ok: true, donationId: json.donationId };
    },
    [refreshStore]
  );

  const loginByRole = useCallback(
    (role: UserRole) => postJson('/api/auth/demo', 'POST', { role }),
    [postJson]
  );

  const loginByUserId = useCallback(
    (userId: string) => postJson('/api/auth/demo', 'POST', { userId }),
    [postJson]
  );

  const loginLive = useCallback(
    (email: string, password: string) =>
      postJson('/api/auth/login', 'POST', { email, password }),
    [postJson]
  );

  const registerLive = useCallback(
    (payload: Parameters<AppStateContextValue['registerLive']>[0]) =>
      postJson('/api/auth/register', 'POST', payload),
    [postJson]
  );

  const logout = useCallback(async () => {
    setCurrentUser(null);
    setStore(EMPTY_STORE);
    setRealtimeConfig(null);
    await postJson('/api/auth/logout', 'POST');
  }, [postJson]);

  const publishDonation = useCallback(
    (input: CreateDonationInput) => postJson('/api/donations', 'POST', input),
    [postJson]
  );

  const modifyDonation = useCallback(
    (donationId: string, input: EditDonationInput) =>
      postJson('/api/donations', 'PATCH', { donationId, input }),
    [postJson]
  );

  const cancelPublishedDonation = useCallback(
    (donationId: string) => postJson('/api/donations', 'DELETE', { donationId }),
    [postJson]
  );

  const acceptDonationAllocation = useCallback(
    (params: Parameters<AppStateContextValue['acceptDonationAllocation']>[0]) =>
      postJson('/api/allocations', 'POST', params),
    [postJson]
  );

  const declineDonationMatch = useCallback(
    async (params: Parameters<AppStateContextValue['declineDonationMatch']>[0]) => {
      await postJson('/api/allocations', 'PATCH', params);
    },
    [postJson]
  );

  const cancelDonationAllocation = useCallback(
    (allocationId: string) => postJson('/api/allocations', 'DELETE', { allocationId }),
    [postJson]
  );

  const updateCollectionTask = useCallback(
    (params: Parameters<AppStateContextValue['updateCollectionTask']>[0]) =>
      postJson('/api/collections', 'PATCH', params),
    [postJson]
  );

  const addOrganisation = useCallback(
    (input: CreateOrganisationInput) => postJson('/api/organisations', 'POST', input),
    [postJson]
  );

  const toggleOrgActive = useCallback(
    async (orgId: string) => {
      await postJson('/api/organisations', 'PATCH', { orgId, action: 'toggle_active' });
    },
    [postJson]
  );

  const toggleOrgVerified = useCallback(
    async (orgId: string) => {
      await postJson('/api/organisations', 'PATCH', { orgId, action: 'toggle_verified' });
    },
    [postJson]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      await postJson('/api/notifications', 'PATCH', { notificationId });
    },
    [postJson]
  );

  const markAllNotificationsRead = useCallback(async () => {
    await postJson('/api/notifications', 'PATCH', { all: true });
  }, [postJson]);

  const resetDemo = useCallback(
    () => postJson('/api/admin/demo-reset', 'POST'),
    [postJson]
  );

  const exportJson = useCallback(() => JSON.stringify(store, null, 2), [store]);

  const value: AppStateContextValue = {
    isHydrated,
    bootstrapError,
    environmentMode,
    isDemoMode: false,
    store,
    currentUser,
    currentOrganisation,
    roleNotifications,
    unreadCount,
    impactSummary,
    refreshStore,
    loginByRole,
    loginByUserId,
    loginLive,
    registerLive,
    logout,
    publishDonation,
    modifyDonation,
    cancelPublishedDonation,
    acceptDonationAllocation,
    declineDonationMatch,
    cancelDonationAllocation,
    updateCollectionTask,
    addOrganisation,
    toggleOrgActive,
    toggleOrgVerified,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemo,
    exportJson,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
