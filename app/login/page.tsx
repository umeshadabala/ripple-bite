'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Building2, Eye, EyeOff, HeartHandshake, Shield, Truck } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { getOrganisationById } from '@/lib/services/organisation-service';
import type { UserRole } from '@/types';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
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

export default function LoginPage() {
  const router = useRouter();
  const {
    isHydrated,
    isDemoMode,
    store,
    currentUser,
    loginByUserId,
    loginLive,
  } = useAppState();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isHydrated && currentUser) {
      router.replace(getRoleDashboardPath(currentUser.role));
    }
  }, [isHydrated, currentUser, router]);

  const handleSelectDemoUser = async (userId: string, userRole: UserRole) => {
    setError(null);
    const res = await loginByUserId(userId);
    if (!res.ok) {
      setError(res.error ?? 'Demo login failed.');
      return;
    }
    router.push(getRoleDashboardPath(userRole));
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginLive(email, password);
      if (!res.ok) {
        setError(res.error ?? 'Invalid email or password.');
        return;
      }
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="max-w-md mx-auto">
          <Badge variant={isDemoMode ? 'orange' : 'forest'} className="mb-2">
            {isDemoMode ? 'DEMO MODE' : 'LIVE ENVIRONMENT'}
          </Badge>
          <h1 className="font-display text-2xl font-bold text-[#14201A]">
            Sign in to Ripple-Bite
          </h1>
          <p className="text-xs text-[#5E6B62] mt-1 mb-5">
            Enter your email and password to access your workspace.
          </p>

          {error ? (
            <div className="mb-4 bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-xl">
              {error}
            </div>
          ) : null}

          <Card>
            <CardContent>
              <form onSubmit={handleEmailLogin} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="login-email" className="block font-semibold text-[#0F3D2E] mb-1">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organisation.org"
                    className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="login-password" className="font-semibold text-[#0F3D2E]">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[#0F3D2E] font-medium hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 pl-3 pr-10 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E6B62]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <div className="mt-4 pt-4 border-t border-[rgba(20,32,26,0.08)] text-center text-xs text-[#5E6B62]">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="text-[#0F3D2E] font-semibold hover:underline">
                  Create one
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {isDemoMode && store.users.length > 0 ? (
          <div className="pt-4 border-t border-[rgba(20,32,26,0.08)]">
            <div className="mb-4">
              <h2 className="font-display text-lg text-[#14201A]">
                Quick Demo Role Entry (SQLite Demo Database)
              </h2>
              <p className="text-xs text-[#5E6B62]">
                One-click simulated accounts for hackathon evaluation. Never connected to live
                Supabase data.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {store.users.map((user) => {
                const Icon = ROLE_ICONS[user.role];
                const org = getOrganisationById(store, user.organisationId);
                return (
                  <Card key={user.id}>
                    <CardHeader className="py-3 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#DDEFE3] text-[#0F3D2E] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#14201A] truncate">
                          {ROLE_LABELS[user.role]}
                        </div>
                        <div className="text-[11px] text-[#5E6B62] truncate">{user.name}</div>
                      </div>
                    </CardHeader>
                    <CardContent className="py-3 space-y-2.5">
                      <div className="text-[11px] text-[#5E6B62] truncate">
                        {org ? org.name : 'Platform Operations'}
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={() => handleSelectDemoUser(user.id, user.role)}
                      >
                        Enter as {ROLE_LABELS[user.role]}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : null}
      </main>

      <PublicFooter />
    </div>
  );
}
