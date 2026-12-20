'use client';

import React from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import { DEMO_PERSONAS } from '@/lib/demo/sandbox-data';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoProfilePage() {
  const { state } = useDemo();
  const profile = state.persona ? DEMO_PERSONAS[state.persona] : DEMO_PERSONAS.provider;

  return (
    <DemoShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Simulated Profile</h1>
        <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-6 space-y-3 text-sm">
          <div>
            <span className="text-[#5E6B62]">Name:</span>{' '}
            <strong className="text-[#0F3D2E]">{profile.name}</strong>
          </div>
          <div>
            <span className="text-[#5E6B62]">Role:</span>{' '}
            <strong className="text-[#0F3D2E]">{profile.roleLabel}</strong>
          </div>
          <div>
            <span className="text-[#5E6B62]">Organisation:</span>{' '}
            <strong className="text-[#0F3D2E]">{profile.organisationName}</strong>
          </div>
          <div>
            <span className="text-[#5E6B62]">City:</span>{' '}
            <strong className="text-[#0F3D2E]">{profile.city}</strong>
          </div>
          <div>
            <span className="text-[#5E6B62]">Sandbox Email:</span>{' '}
            <strong className="text-[#0F3D2E]">{profile.email}</strong>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}
