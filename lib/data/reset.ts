import type { StoreSchema } from '@/types';
import { createSeedStore } from './seed';
import { saveSession, saveStore } from './storage';

export function resetDemoData(): StoreSchema {
  const fresh = createSeedStore();
  saveStore(fresh);
  return fresh;
}

export function resetDemoAll(): StoreSchema {
  saveSession(null);
  return resetDemoData();
}
