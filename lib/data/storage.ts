import { storeSchema } from '@/lib/validations/schemas';
import type { DemoSession, StoreSchema } from '@/types';
import { createSeedStore, STORE_VERSION } from './seed';

export const STORE_STORAGE_KEY = 'ripple_bite_store_v2';
export const SESSION_STORAGE_KEY = 'ripple_bite_session_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadStore(): StoreSchema {
  if (!isBrowser()) {
    return createSeedStore();
  }

  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedStore();
      saveStore(seed);
      return seed;
    }

    const parsed = JSON.parse(raw);
    const validated = storeSchema.safeParse(parsed);

    if (!validated.success || validated.data.version !== STORE_VERSION) {
      const seed = createSeedStore();
      saveStore(seed);
      return seed;
    }

    return validated.data;
  } catch {
    const seed = createSeedStore();
    saveStore(seed);
    return seed;
  }
}

export function saveStore(store: StoreSchema): void {
  if (!isBrowser()) return;
  const updated: StoreSchema = {
    ...store,
    lastUpdatedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(updated));
}

export function loadSession(): DemoSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSession;
    if (!parsed.userId || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: DemoSession | null): void {
  if (!isBrowser()) return;
  if (!session) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function exportStoreAsJson(store: StoreSchema): string {
  return JSON.stringify(store, null, 2);
}

export function importStoreFromJson(jsonText: string): {
  ok: boolean;
  store?: StoreSchema;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    const validated = storeSchema.safeParse(parsed);
    if (!validated.success) {
      return {
        ok: false,
        error: 'Invalid Ripple-Bite JSON schema. Please check the file format.',
      };
    }
    if (validated.data.version !== STORE_VERSION) {
      return {
        ok: false,
        error: `Unsupported store version (${validated.data.version}). Expected version ${STORE_VERSION}.`,
      };
    }
    saveStore(validated.data);
    return { ok: true, store: validated.data };
  } catch {
    return { ok: false, error: 'Unable to parse JSON file.' };
  }
}
