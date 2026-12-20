'use client';

import { useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export function useSupabaseRealtime(params: {
  enabled: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  onEvent: () => void;
}) {
  useEffect(() => {
    if (!params.enabled || !params.supabaseUrl || !params.supabaseAnonKey) {
      return;
    }

    const supabase = createBrowserClient(params.supabaseUrl, params.supabaseAnonKey);
    const channel = supabase
      .channel('ripple-bite-live-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'food_listings' },
        () => params.onEvent()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'allocations' },
        () => params.onEvent()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'collections' },
        () => params.onEvent()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => params.onEvent()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [params]);
}
