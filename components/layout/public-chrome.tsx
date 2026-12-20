'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { DemoBanner } from '@/components/shared/demo-banner';
import { RippleLogo } from '@/components/shared/ripple-logo';

const PUBLIC_NAV = [
  { label: 'Donate', href: '/providers' },
  { label: 'Volunteer', href: '/volunteers' },
  { label: 'NGOs', href: '/ngos' },
  { label: 'Intelligence', href: '/intelligence' },
  { label: 'Impact', href: '/impact' },
  { label: 'Contact', href: '/contact' },
];

export function PublicHeader() {
  const { isDemoMode, currentUser } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <DemoBanner />
      <header className="sticky top-0 z-30 bg-[rgba(251,246,236,0.92)] backdrop-blur-md border-b border-[rgba(20,32,26,0.08)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0">
            <RippleLogo className="w-7 h-7" />
            <span className="font-display text-[21px] font-bold tracking-[-0.03em] text-[#14201A]">
              Ripple-Bite
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-[15px] font-medium text-[#14201A]/85"
          >
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#0F3D2E] hover:opacity-100 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {currentUser ? (
              <Link
                href={getRoleDashboardPath(currentUser.role)}
                className="px-4 h-10 rounded-full bg-[#0F3D2E] text-[#FBF6EC] text-[14px] font-medium inline-flex items-center gap-1.5 hover:bg-[#16533F] transition-colors"
              >
                Open Workspace
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-5 h-10 rounded-full bg-white border border-[rgba(20,32,26,0.08)] text-[14.5px] font-medium text-[#14201A] inline-flex items-center justify-center hover:bg-[#DDEFE3] transition-colors"
                >
                  {isDemoMode ? 'Explore Demo' : 'Log in'}
                </Link>
                <Link
                  href="/signup"
                  className="px-5 h-10 rounded-full bg-[#0F3D2E] text-[#FBF6EC] text-[14.5px] font-medium inline-flex items-center justify-center hover:bg-[#16533F] transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-[rgba(20,32,26,0.14)] bg-white text-[#14201A]"
            aria-label="Toggle public navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {mobileOpen ? (
          <div className="lg:hidden border-t border-[rgba(20,32,26,0.08)] bg-[#FFFDF8] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#14201A]">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-full hover:bg-[#DDEFE3]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-full hover:bg-[#DDEFE3]"
              >
                About
              </Link>
              <Link
                href="/how-it-works"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-full hover:bg-[#DDEFE3]"
              >
                How It Works
              </Link>
            </div>
            <div className="pt-2 border-t border-[rgba(20,32,26,0.08)] flex gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 h-9 rounded-full bg-white border border-[rgba(20,32,26,0.14)] text-xs font-medium flex items-center justify-center"
              >
                {isDemoMode ? 'Explore Demo' : 'Log in'}
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 h-9 rounded-full bg-[#0F3D2E] text-[#FBF6EC] text-xs font-medium flex items-center justify-center"
              >
                Sign up
              </Link>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}

export function PublicFooter() {
  const { isDemoMode } = useAppState();
  return (
    <footer className="border-t border-[rgba(20,32,26,0.08)] bg-[#FFFDF8] py-10">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-[#5E6B62]">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <RippleLogo className="w-7 h-7" />
            <span className="font-display font-bold text-base text-[#14201A]">
              Ripple-Bite
            </span>
          </div>
          <p className="leading-relaxed">
            Got extra food? Let it ripple. Surplus-food recovery, Ripple Intelligence matching,
            and verified community delivery.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="font-semibold text-[#14201A] mb-2">Platform</div>
          <Link href="/how-it-works" className="block hover:text-[#0F3D2E]">How It Works</Link>
          <Link href="/intelligence" className="block hover:text-[#0F3D2E]">Ripple Intelligence</Link>
          <Link href="/impact" className="block hover:text-[#0F3D2E]">Impact Overview</Link>
        </div>

        <div className="space-y-1.5">
          <div className="font-semibold text-[#14201A] mb-2">Participants</div>
          <Link href="/providers" className="block hover:text-[#0F3D2E]">For Food Providers</Link>
          <Link href="/ngos" className="block hover:text-[#0F3D2E]">For NGOs &amp; Shelters</Link>
          <Link href="/volunteers" className="block hover:text-[#0F3D2E]">For Volunteers</Link>
        </div>

        <div className="space-y-1.5">
          <div className="font-semibold text-[#14201A] mb-2">Access</div>
          <Link href="/about" className="block hover:text-[#0F3D2E]">About Ripple-Bite</Link>
          <Link href="/contact" className="block hover:text-[#0F3D2E]">Contact</Link>
          <Link href="/login" className="block hover:text-[#0F3D2E]">
            {isDemoMode ? 'Explore Demo' : 'Log in'}
          </Link>
          <Link href="/signup" className="block hover:text-[#0F3D2E]">Sign up</Link>
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-8 pt-6 border-t border-[rgba(20,32,26,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#5E6B62]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0F3D2E]" />
          <span>
            {isDemoMode
              ? 'Demo Environment: Connected to isolated demo database with simulated Bengaluru data.'
              : 'Live Environment: Connected to isolated live database.'}
          </span>
        </div>
        <span>Arbiter Hacks V1</span>
      </div>
    </footer>
  );
}
