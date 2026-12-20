import { getHybridConfig } from '@/lib/config/env';
import type { IRippleRepository } from './types';
import { SupabaseRepository } from './supabase-repository';

const supabaseRepo = new SupabaseRepository();

export function getRepository(): IRippleRepository {
  getHybridConfig('live');
  return supabaseRepo;
}
