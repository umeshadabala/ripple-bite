'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  LogOut,
  Menu,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { formatShortDateTime } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import type { UserRole } from '@/types';
import { DemoBanner } from '@/components/shared/demo-banner';
import { RippleLogo } from '@/components/shared/ripple-logo';
import { Button } from '@/components/ui/button';
import { getNavItemsForRole, ROLE_LABELS } from '@/components/navigation/nav-config';

interface AppShellProps {
  children: React.ReactNode;
  pageTitle: string;
  pageSubtitle?: string;
  eyebrow?: string;
  handnote?: string;
  allowedRoles?: UserRole[];
  breadcrumbs?: { label: string; href?: string }[];
  headerActions?: React.ReactNode;
}

export function AppShell({
  children,
  pageTitle,
  pageSubtitle,
  eyebrow,
  handnote,
  allowedRoles,
  headerActions,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isHydrated,
    bootstrapError,
    isDemoMode,
    currentUser,
    currentOrganisation,
    roleNotifications,
    unreadCount,
    loginByRole,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppState();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (isHydrated && !currentUser) {
      router.replace('/login');
    }
  }, [isHydrated, currentUser, router]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (bootstrapError) {
    return (
      <div className="min-h-screen bg-[#FBF6EC] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] border border-[#D64545] rounded-2xl p-6 max-w-md space-y-2">
          <div className="text-sm font-semibold text-[#D64545]">
            Database Connection Error
          </div>
          <p className="text-xs text-[#5E6B62]">{bootstrapError}</p>
        </div>
      </div>
    );
  }

  if (!isHydrated || !currentUser) {
    return (
      <div className="min-h-screen bg-[#FBF6EC] flex items-center justify-center p-6">
        <div className="bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] rounded-2xl px-6 py-5 text-sm text-[#5E6B62] flex items-center gap-3">
          <RefreshCw className="w-4 h-4 animate-spin text-[#0F3D2E]" />
          <span>Loading Ripple-Bite workspace...</span>
        </div>
      </div>
    );
  }

  const navItems = getNavItemsForRole(currentUser.role);
  const roleAuthorized = !allowedRoles || allowedRoles.includes(currentUser.role);

  const handleSwitchRole = async (role: UserRole) => {
    await loginByRole(role);
    setProfileOpen(false);
    router.push(getRoleDashboardPath(role));
  };

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <DemoBanner />

      {/* Sticky Cream Translucent Header matching HTML app-header */}
      <header className="sticky top-0 z-30 bg-[rgba(251,246,236,0.92)] backdrop-blur-md border-b border-[rgba(20,32,26,0.08)]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-full border border-[rgba(20,32,26,0.14)] bg-white text-[#14201A]"
              aria-label="Toggle workspace navigation"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link href="/" className="inline-flex items-center gap-2.5">
              <RippleLogo className="w-7 h-7" />
              <span className="font-display text-[20px] font-bold tracking-[-0.03em] text-[#14201A]">
                Ripple-Bite
              </span>
            </Link>
          </div>

          {/* Desktop Pill Nav */}
          <nav
            aria-label="Workspace navigation"
            className="hidden lg:flex items-center gap-1.5 flex-wrap"
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'px-3.5 py-2 rounded-full text-[13.5px] font-medium border transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-[#DDEFE3] text-[#0F3D2E] border-[rgba(20,32,26,0.08)] font-semibold'
                      : 'text-[#5E6B62] border-transparent hover:text-[#14201A] hover:bg-[rgba(221,239,227,0.55)]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Role Switcher + Notifications + Auth Chip */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isDemoMode ? (
              <div
                className="hidden xl:inline-flex items-center p-0.5 rounded-full bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] gap-0.5"
                role="group"
                aria-label="Switch demo role"
              >
                {(['provider', 'ngo', 'volunteer', 'admin'] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSwitchRole(role)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer',
                      currentUser.role === role
                        ? 'bg-[#0F3D2E] text-[#FBF6EC] font-semibold'
                        : 'text-[#5E6B62] hover:text-[#14201A]'
                    )}
                  >
                    {role === 'provider'
                      ? 'Donor'
                      : role === 'ngo'
                      ? 'NGO'
                      : role === 'volunteer'
                      ? 'Volunteer'
                      : 'Admin'}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-full border border-[rgba(20,32,26,0.08)] bg-white hover:bg-[#DDEFE3] text-[#14201A]"
                aria-label="Toggle notifications"
                aria-expanded={notifOpen}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#F28C38] text-[#14201A] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 bg-[#FFFDF8] border border-[rgba(20,32,26,0.12)] rounded-2xl shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[rgba(20,32,26,0.08)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#14201A]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead()}
                        className="text-xs text-[#0F3D2E] font-medium hover:underline"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[rgba(20,32,26,0.08)]">
                    {roleNotifications.length === 0 ? (
                      <div className="p-4 text-xs text-[#5E6B62]">
                        No notifications for this role yet.
                      </div>
                    ) : (
                      roleNotifications.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.linkHref}
                          onClick={() => {
                            void markNotificationRead(n.id);
                            setNotifOpen(false);
                          }}
                          className={cn(
                            'block px-4 py-3 hover:bg-[#DDEFE3]/40 transition-colors',
                            !n.read && 'bg-[#DDEFE3]/25'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-[#14201A]">
                              {n.title}
                            </span>
                            {!n.read ? (
                              <span className="w-2 h-2 rounded-full bg-[#F28C38] shrink-0 mt-1" />
                            ) : null}
                          </div>
                          <p className="text-xs text-[#5E6B62] mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <span className="text-[10px] text-[#5E6B62] mt-1 block">
                            {formatShortDateTime(n.createdAt)}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Auth Chip */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="px-3.5 py-2 rounded-full border border-[rgba(20,32,26,0.08)] bg-white hover:bg-[#DDEFE3] text-[13px] font-semibold text-[#14201A] inline-flex items-center gap-2 whitespace-nowrap"
                aria-label="Open account menu"
                aria-expanded={profileOpen}
              >
                <span className="w-2 h-2 rounded-full bg-[#2BB5A0]" aria-hidden="true" />
                <span className="hidden sm:inline">{currentUser.name}</span>
                <span className="text-[#5E6B62] font-medium">
                  · {ROLE_LABELS[currentUser.role]}
                </span>
              </button>

              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-64 bg-[#FFFDF8] border border-[rgba(20,32,26,0.12)] rounded-2xl shadow-lg z-40 p-2.5">
                  <div className="px-2.5 py-2 border-b border-[rgba(20,32,26,0.08)]">
                    <div className="text-xs font-semibold text-[#14201A]">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-[#5E6B62] truncate">
                      {currentOrganisation ? currentOrganisation.name : currentUser.email}
                    </div>
                  </div>

                  {isDemoMode ? (
                    <div className="py-1.5">
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#5E6B62]">
                        Switch Demo Role
                      </div>
                      {(['provider', 'ngo', 'volunteer', 'admin'] as UserRole[]).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleSwitchRole(role)}
                          className={cn(
                            'w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-full text-left',
                            currentUser.role === role
                              ? 'bg-[#DDEFE3] text-[#0F3D2E] font-semibold'
                              : 'text-[#14201A] hover:bg-[#DDEFE3]/50'
                          )}
                        >
                          <span>{ROLE_LABELS[role]}</span>
                          {currentUser.role === role ? (
                            <UserCheck className="w-3.5 h-3.5" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <div className="pt-1.5 border-t border-[rgba(20,32,26,0.08)]">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-[#D64545] hover:bg-red-50 rounded-full"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Mobile Pill Nav Drawer */}
        {mobileNavOpen ? (
          <div className="lg:hidden border-t border-[rgba(20,32,26,0.08)] bg-[#FFFDF8] px-4 py-3 flex flex-wrap gap-1.5">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium',
                    isActive
                      ? 'bg-[#DDEFE3] text-[#0F3D2E] font-semibold'
                      : 'text-[#5E6B62] hover:bg-[#DDEFE3]/50'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* Workspace Main Content */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 pt-7 pb-14">
        {/* HTML .ws-hero-row */}
        <div className="flex items-end justify-between gap-5 mb-6 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DDEFE3] border border-[rgba(20,32,26,0.08)] text-[12.5px] font-semibold text-[#0F3D2E] mb-2.5">
              <span className="w-[7px] h-[7px] rounded-full bg-[#2BB5A0]" />
              <span>
                {eyebrow ??
                  (currentOrganisation ? currentOrganisation.name : ROLE_LABELS[currentUser.role])}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-[38px] leading-[1.06] text-[#14201A]">
              {pageTitle}
            </h1>
            {pageSubtitle ? (
              <p className="mt-2 text-[15px] leading-relaxed text-[#5E6B62] max-w-xl">
                {pageSubtitle}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {handnote ? (
              <span className="font-hand text-2xl text-[#0F3D2E] -rotate-3 whitespace-nowrap">
                {handnote}
              </span>
            ) : null}
            {headerActions}
          </div>
        </div>

        {!roleAuthorized ? (
          <div className="bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] rounded-2xl p-6 max-w-lg">
            <div className="flex items-center gap-2 text-[#F28C38] font-semibold text-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>Role-Scoped Route</span>
            </div>
            <p className="text-sm text-[#5E6B62] mt-2">
              You are signed in as{' '}
              <strong className="text-[#14201A]">{ROLE_LABELS[currentUser.role]}</strong>. This
              view is scoped to {allowedRoles?.map((r) => ROLE_LABELS[r]).join(' or ')}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => router.push(getRoleDashboardPath(currentUser.role))}
              >
                Go to my dashboard
              </Button>
              {isDemoMode && allowedRoles?.[0] ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleSwitchRole(allowedRoles[0])}
                >
                  Switch to {ROLE_LABELS[allowedRoles[0]]}
                </Button>
              ) : null}
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
