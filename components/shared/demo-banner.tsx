'use client';

import Link from 'next/link';
import { Info } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';

export function DemoBanner() {
  const { isHydrated, isDemoMode } = useAppState();

  if (!isHydrated || !isDemoMode) {
    return null;
  }

  return (
    <div className="bg-[#DDEFE3] border-b border-[#CBE3D4] text-[#0F3D2E] text-xs px-4 py-1.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <p className="truncate">
          <span className="font-semibold">DEMO MODE:</span>{' '}
          Connected to the isolated Demo Database. All organisations, servings, and metrics are
          illustrative simulated data.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link href="/" className="font-medium hover:underline">
          Demo Home
        </Link>
        <Link
          href="/settings"
          className="font-medium underline underline-offset-2 hover:text-[#0B2E23]"
        >
          Demo Controls
        </Link>
      </div>
    </div>
  );
}
