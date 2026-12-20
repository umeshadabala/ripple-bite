'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  RotateCcw,
  Settings,
  Truck,
  User,
  X,
} from 'lucide-react';
import { DEMO_PERSONAS, type DemoPersona } from '@/lib/demo/sandbox-data';
import { useDemo } from '@/lib/demo/sandbox-store';
import { cn } from '@/lib/utils/cn';
import { RippleLogo } from '@/components/shared/ripple-logo';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { href: '/demo/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/demo/donations', label: 'Donations', icon: Package },
  { href: '/demo/requests', label: 'Requests', icon: Inbox },
  { href: '/demo/deliveries', label: 'Deliveries', icon: Truck },
  { href: '/demo/activity', label: 'Activity', icon: Activity },
  { href: '/demo/profile', label: 'Profile', icon: User },
  { href: '/demo/settings', label: 'Settings', icon: Settings },
];

interface DemoShellProps {
  children: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  eyebrow?: string;
  handnote?: string;
  headerActions?: React.ReactNode;
}

export function DemoShell({
  children,
  pageTitle,
  pageSubtitle,
  eyebrow,
  handnote,
  headerActions,
}: DemoShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated, selectPersona, clearPersona, resetDemo } = useDemo();
  const [confirmReset, setConfirmReset] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !state.persona) {
      router.replace('/demo/login');
    }
  }, [hydrated, state.persona, router]);

  if (!hydrated || !state.persona) {
    return (
      <div className="min-h-screen bg-[#FBF6EC] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] rounded-2xl px-6 py-5 text-sm text-[#5E6B62] flex items-center gap-3">
          <RefreshCw className="w-4 h-4 animate-spin text-[#0F3D2E]" />
          <span>Loading Ripple-Bite demo workspace...</span>
        </div>
      </div>
    );
  }

  const profile = DEMO_PERSONAS[state.persona];

  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#14201A] flex flex-col">
      {/* Unobtrusive Demo Sandbox Bar */}
      <div
        data-testid="demo-sandbox-badge"
        className="bg-[#0F3D2E] text-[#FBF6EC] px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#F28C38] text-[#14201A] font-semibold uppercase tracking-wide text-[10px]">
            DEMO SANDBOX
          </span>
          <span className="text-[#DDEFE3]">
            Simulated sample data only · zero production Supabase writes
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="demo-persona-select" className="sr-only">
            Switch Demo Persona
          </label>
          <select
            id="demo-persona-select"
            value={state.persona}
            onChange={(e) => selectPersona(e.target.value as DemoPersona)}
            className="px-2 py-0.5 rounded bg-[#FFFDF8] text-[#14201A] text-xs font-medium"
          >
            <option value="provider">Food Provider</option>
            <option value="recipient">NGO / Recipient</option>
            <option value="volunteer">Volunteer</option>
            <option value="admin">Administrator</option>
          </select>
          {confirmReset ? (
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  resetDemo();
                  setConfirmReset(false);
                }}
                className="px-2 py-0.5 rounded bg-[#D64545] text-white font-semibold"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 rounded bg-[#FBF6EC]/20"
              >
                Cancel
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#FBF6EC]/30 hover:bg-[#FBF6EC]/10"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              clearPersona();
              router.push('/');
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FBF6EC] text-[#0F3D2E] font-semibold"
          >
            <LogOut className="w-3 h-3" />
            Exit Demo
          </button>
        </div>
      </div>

      {/* Main Workspace Chrome matching production AppShell */}
      <div className="flex-1 flex">
        <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#FFFDF8] border-r border-[rgba(20,32,26,0.08)] p-4">
          <div className="px-2 pb-5">
            <Link href="/demo" className="inline-flex items-center gap-2">
              <RippleLogo />
            </Link>
          </div>
          <nav className="flex-1 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href === '/demo/dashboard' && pathname.startsWith('/demo/dashboard'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#DDEFE3] text-[#0F3D2E]'
                      : 'text-[#5E6B62] hover:bg-[#FBF6EC] hover:text-[#14201A]'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 p-3 rounded-xl bg-[#FBF6EC] border border-[rgba(20,32,26,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#2BB5A0]">
              {profile.roleLabel}
            </div>
            <div className="text-sm font-semibold text-[#14201A] truncate">{profile.name}</div>
            <div className="text-xs text-[#5E6B62] truncate">{profile.organisationName}</div>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Mobile topbar */}
          <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#FFFDF8] border-b border-[rgba(20,32,26,0.08)]">
            <RippleLogo />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>
          {mobileNavOpen && (
            <nav className="lg:hidden bg-[#FFFDF8] border-b border-[rgba(20,32,26,0.08)] p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#14201A] hover:bg-[#DDEFE3]"
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {(pageTitle || headerActions) && (
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                <div>
                  {eyebrow && (
                    <div className="text-xs font-semibold uppercase tracking-wide text-[#0F3D2E] mb-1">
                      {eyebrow}
                    </div>
                  )}
                  {pageTitle && (
                    <h1 className="font-display text-2xl sm:text-3xl text-[#14201A] tracking-tight">
                      {pageTitle}
                    </h1>
                  )}
                  {pageSubtitle && (
                    <p className="text-sm text-[#5E6B62] mt-1 max-w-2xl">{pageSubtitle}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {handnote && (
                    <span className="hidden md:inline font-hand text-xl text-[#0F3D2E] -rotate-3">
                      {handnote}
                    </span>
                  )}
                  {headerActions}
                </div>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
