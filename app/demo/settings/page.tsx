'use client';

import React from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoSettingsPage() {
  const { resetDemo } = useDemo();

  return (
    <DemoShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Sandbox Settings</h1>
        <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-6 space-y-4">
          <p className="text-sm text-[#5E6B62]">
            All changes in `/demo` are stored locally in your browser (`rb_demo_state_v1`) and
            never touch Supabase or production user accounts.
          </p>
          <button
            type="button"
            onClick={resetDemo}
            className="px-4 py-2 rounded-lg bg-[#D64545] text-white text-sm font-semibold"
          >
            Reset Sandbox Data
          </button>
        </div>
      </div>
    </DemoShell>
  );
}
