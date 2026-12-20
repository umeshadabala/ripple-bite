import { getHybridConfig, type DatabaseTarget } from '@/lib/config/env';
import type { IRippleRepository } from './types';
import { SqliteRepository } from './sqlite-repository';
import { SupabaseRepository } from './supabase-repository';

const sqliteRepo = new SqliteRepository();
const supabaseRepo = new SupabaseRepository();

export function getRepository(overrideTarget?: DatabaseTarget): IRippleRepository {
  const cfg = getHybridConfig(overrideTarget);
  return cfg.dataMode === 'supabase' ? supabaseRepo : sqliteRepo;
}
