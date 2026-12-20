'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Building2, HeartHandshake, Info, Shield, Truck } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { getOrganisationById } from '@/lib/services/organisation-service';
import type { OrganisationType, UserRole } from '@/types';
import { DemoBanner } from '@/components/shared/demo-banner';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ROLE_LABELS } from '@/components/navigation/nav-config';

const ROLE_ICONS: Record<UserRole, typeof Building2> = {
  provider: Building2,
  ngo: HeartHandshake,
  volunteer: Truck,
  admin: Shield,
};

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  provider: 'Publish surplus food batches, inspect Ripple Intelligence matches, and monitor collections.',
  ngo: 'Review matched donations, accept full or partial allocations, and confirm delivery.',
  volunteer: 'View assigned pickup tasks, update transit status, and record handoff.',
  admin: 'Oversee organisations, donations, allocations, and authorised demo reset.',
};

export default function LoginPage() {
  const router = useRouter();
  const {
    isDemoMode,
    store,
    currentUser,
    loginByUserId,
    loginLive,
    registerLive,
  } = useAppState();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'recover'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('provider');
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState<OrganisationType>('ngo');
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSelectDemoUser = async (userId: string, userRole: UserRole) => {
    const res = await loginByUserId(userId);
    if (!res.ok) {
      setError(res.error ?? 'Demo login failed.');
      return;
    }
    router.push(getRoleDashboardPath(userRole));
  };

  const handleLiveLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await loginLive(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Login failed.');
      return;
    }
    router.push('/');
  };

  const handleLiveRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await registerLive({
      name,
      email,
      password,
      role,
      organisationName: orgName || undefined,
      organisationType: role === 'provider' ? 'provider' : orgType,
    });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    router.push(getRoleDashboardPath(role));
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/auth/recover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    if (!res.ok) {
      setError(data.error ?? 'Recovery request failed.');
      return;
    }
    setInfoMsg(data.message ?? 'Recovery instructions prepared.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7]">
      <DemoBanner />

      <header className="bg-white border-b border-[#E2E7E3]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#174B3A] text-white flex items-center justify-center font-semibold text-xs">
              RB
            </div>
            <span className="font-semibold text-sm text-[#202923]">Ripple-Bite</span>
          </Link>
          <Link href="/" className="text-xs text-[#6B766F] hover:text-[#202923]">
            Back to Overview
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {error ? (
          <div className="mb-4 bg-red-50 border border-red-200 text-[#B91C1C] text-xs px-4 py-3 rounded-md">
            {error}
          </div>
        ) : null}
        {infoMsg ? (
          <div className="mb-4 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs px-4 py-3 rounded-md">
            {infoMsg}
          </div>
        ) : null}

        {isDemoMode ? (
          <>
            <div className="max-w-2xl mb-6">
              <Badge variant="orange" className="mb-2">
                DEMO MODE — Isolated Demo Database
              </Badge>
              <h1 className="text-2xl font-semibold text-[#202923] tracking-tight">
                Select a Demo Role to Enter
              </h1>
              <p className="text-sm text-[#6B766F] mt-1.5">
                One-click demo sessions connect strictly to the isolated demo database. Demo
                accounts cannot access live platform records.
              </p>
            </div>

            <div className="bg-white border border-[#E2E7E3] rounded-lg p-4 mb-6 flex items-start gap-3 text-xs text-[#6B766F]">
              <Info className="w-4 h-4 text-[#174B3A] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#202923]">Server-Backed Demo DB:</span>{' '}
                All donations, Ripple Intelligence matches, allocations, and collections persist in
                the dedicated demo database via server-side transactions.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {store.users.map((user) => {
                const Icon = ROLE_ICONS[user.role];
                const org = getOrganisationById(store, user.organisationId);
                const isActive = currentUser?.id === user.id;

                return (
                  <Card
                    key={user.id}
                    className={isActive ? 'border-[#174B3A] ring-1 ring-[#174B3A]' : undefined}
                  >
                    <CardHeader className="flex flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md bg-[#E8F0EC] text-[#174B3A] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#202923]">
                            {ROLE_LABELS[user.role]}
                          </div>
                          <div className="text-xs text-[#6B766F]">{user.name}</div>
                        </div>
                      </div>
                      {isActive ? <Badge variant="forest">Active</Badge> : null}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-xs text-[#6B766F] leading-relaxed">
                        {ROLE_DESCRIPTIONS[user.role]}
                      </p>
                      <div className="bg-[#F8FAF7] border border-[#E2E7E3] rounded-md px-3 py-2 text-xs space-y-1">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B766F]">Demo Email:</span>
                          <span className="font-mono text-[#202923]">{user.email}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B766F]">Organisation:</span>
                          <span className="text-[#202923] font-medium truncate">
                            {org ? org.name : 'Platform Operations (Demo)'}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="primary"
                        size="md"
                        className="w-full"
                        onClick={() => handleSelectDemoUser(user.id, user.role)}
                      >
                        Sign in as {ROLE_LABELS[user.role]}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        ) : (
          <div className="max-w-md mx-auto">
            <Badge variant="forest" className="mb-2">
              LIVE ENVIRONMENT
            </Badge>
            <h1 className="text-2xl font-semibold text-[#202923] tracking-tight mb-4">
              Sign in to Ripple-Bite
            </h1>

            <div className="flex gap-2 mb-4 border-b border-[#E2E7E3] pb-2 text-xs">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`px-3 py-1.5 rounded-md font-medium ${
                  authTab === 'login' ? 'bg-[#174B3A] text-white' : 'text-[#6B766F]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`px-3 py-1.5 rounded-md font-medium ${
                  authTab === 'register' ? 'bg-[#174B3A] text-white' : 'text-[#6B766F]'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('recover')}
                className={`px-3 py-1.5 rounded-md font-medium ${
                  authTab === 'recover' ? 'bg-[#174B3A] text-white' : 'text-[#6B766F]'
                }`}
              >
                Recover Password
              </button>
            </div>

            <Card>
              <CardContent>
                {authTab === 'login' ? (
                  <form onSubmit={handleLiveLogin} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-medium mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <Button type="submit" variant="primary" size="md" className="w-full">
                      Sign In
                    </Button>
                  </form>
                ) : authTab === 'register' ? (
                  <form onSubmit={handleLiveRegister} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-medium mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Password (min 8 chars)</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Role</label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md bg-white"
                      >
                        <option value="provider">Food Provider</option>
                        <option value="ngo">Recipient NGO</option>
                        <option value="volunteer">Volunteer</option>
                      </select>
                    </div>
                    {role === 'provider' || role === 'ngo' ? (
                      <>
                        <div>
                          <label className="block font-medium mb-1">Organisation Name</label>
                          <input
                            type="text"
                            required
                            value={orgName}
                            onChange={(e) => setOrgName(e.target.value)}
                            className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                          />
                        </div>
                        {role === 'ngo' ? (
                          <div>
                            <label className="block font-medium mb-1">Organisation Type</label>
                            <select
                              value={orgType}
                              onChange={(e) => setOrgType(e.target.value as OrganisationType)}
                              className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md bg-white"
                            >
                              <option value="ngo">NGO</option>
                              <option value="community_kitchen">Community Kitchen</option>
                              <option value="shelter">Shelter</option>
                            </select>
                          </div>
                        ) : null}
                      </>
                    ) : null}
                    <Button type="submit" variant="primary" size="md" className="w-full">
                      Create Account
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleRecover} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-medium mb-1">Account Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-9 px-3 border border-[#CBD3CD] rounded-md"
                      />
                    </div>
                    <Button type="submit" variant="primary" size="md" className="w-full">
                      Request Password Recovery
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
