'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import type { OrganisationType, UserRole } from '@/types';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function SignupPage() {
  const router = useRouter();
  const { registerLive } = useAppState();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('provider');
  const [organisationName, setOrganisationName] = useState('');
  const [organisationType, setOrganisationType] = useState<OrganisationType>('ngo');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await registerLive({
      name,
      email,
      password,
      role,
      organisationName: organisationName || undefined,
      organisationType: role === 'provider' ? 'provider' : organisationType,
    });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    router.push(getRoleDashboardPath(role));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-md w-full mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-display text-2xl font-semibold mb-2">Create Ripple-Bite Account</h1>
        <p className="text-xs text-[#5E6B62] mb-5">
          Register a new Food Provider, NGO, or Volunteer account in the active environment.
        </p>

        {error ? (
          <div className="mb-4 bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : null}

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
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
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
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
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                    />
                  </div>
                  {role === 'ngo' ? (
                    <div>
                      <label className="block font-medium mb-1">Organisation Type</label>
                      <select
                        value={organisationType}
                        onChange={(e) => setOrganisationType(e.target.value as OrganisationType)}
                        className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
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
            <div className="mt-4 text-center text-xs text-[#5E6B62]">
              Already registered or exploring the demo?{' '}
              <Link href="/login" className="text-[#0F3D2E] font-semibold hover:underline">
                Go to Login / Demo Entry
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
