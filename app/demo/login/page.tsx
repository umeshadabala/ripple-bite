'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShieldCheck, Truck, UserCheck, Utensils } from 'lucide-react';
import { DEMO_PERSONAS, type DemoPersona } from '@/lib/demo/sandbox-data';
import { useDemo } from '@/lib/demo/sandbox-store';

const PERSONA_CARDS: {
  id: DemoPersona;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'provider',
    description: 'Publish sample surplus food, mark batches ready, and accept/reject NGO requests.',
    icon: Utensils,
  },
  {
    id: 'recipient',
    description: 'Browse available sample donations, search/filter, and request servings.',
    icon: UserCheck,
  },
  {
    id: 'volunteer',
    description: 'Accept simulated delivery assignments and update pickup/delivery status.',
    icon: Truck,
  },
  {
    id: 'admin',
    description: 'Monitor overall sandbox metrics, fictional organisations, and activity history.',
    icon: ShieldCheck,
  },
];

export default function DemoLoginPage() {
  const router = useRouter();
  const { selectPersona } = useDemo();

  const handleSelect = (persona: DemoPersona) => {
    selectPersona(persona);
    router.push('/demo/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#14201A] px-4 py-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded bg-[#F28C38] text-[#14201A] text-xs font-bold uppercase tracking-wide">
              DEMO SANDBOX LOGIN · SIMULATED
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] mt-2">
              Select a Simulated Sandbox Persona
            </h1>
            <p className="text-sm text-[#5E6B62] mt-1">
              No Supabase account or password is required. This enters the isolated `/demo` sandbox.
            </p>
          </div>
          <Link href="/demo" className="text-sm font-medium text-[#0F3D2E] hover:underline">
            ← Back to Demo Overview
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PERSONA_CARDS.map((card) => {
            const Icon = card.icon;
            const profile = DEMO_PERSONAS[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelect(card.id)}
                className="text-left bg-[#FFFDF8] border border-[#0F3D2E]/15 hover:border-[#0F3D2E] rounded-2xl p-6 transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#DDEFE3] text-[#0F3D2E] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0F3D2E]">{profile.roleLabel}</h2>
                  <p className="text-xs font-medium text-[#2BB5A0]">
                    {profile.name} · {profile.organisationName}
                  </p>
                  <p className="text-sm text-[#5E6B62]">{card.description}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E]">
                  Enter as {profile.roleLabel}
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center text-xs text-[#5E6B62] pt-2">
          Looking for the real application?{' '}
          <Link href="/login" className="text-[#0F3D2E] font-semibold underline">
            Sign in with Supabase
          </Link>
        </div>
      </div>
    </div>
  );
}
