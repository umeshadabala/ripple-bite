'use client';

import React from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoActivityPage() {
  const { state } = useDemo();

  return (
    <DemoShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Sandbox Activity History</h1>
        <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-6 space-y-3">
          {state.activities.map((a) => (
            <div key={a.id} className="p-3 rounded-lg bg-[#DDEFE3]/40 text-sm">
              <p className="font-semibold text-[#0F3D2E]">{a.actor}</p>
              <p className="text-[#14201A]">{a.message}</p>
            </div>
          ))}
        </div>
      </div>
    </DemoShell>
  );
}
