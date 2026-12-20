'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import type { OrganisationType, UserRole } from '@/types';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function SignupPage() {
  const router = useRouter();
  const { isHydrated, isDemoMode, currentUser, registerLive } = useAppState();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('provider');

  // Organisation fields (Provider / NGO)
  const [organisationName, setOrganisationName] = useState('');
  const [organisationType, setOrganisationType] = useState<OrganisationType>('ngo');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [stateName, setStateName] = useState('Karnataka');
  const [postalCode, setPostalCode] = useState('');

  // Volunteer fields
  const [availability, setAvailability] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationPending, setVerificationPending] = useState(false);
  const [resendMsg, setResendMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isHydrated && currentUser) {
      router.replace(getRoleDashboardPath(currentUser.role));
    }
  }, [isHydrated, currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerLive({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim() || undefined,
        organisationName:
          role === 'provider' || role === 'ngo' ? organisationName.trim() : undefined,
        organisationType: role === 'provider' ? 'provider' : organisationType,
        address: address.trim() || undefined,
        area: city.trim() || undefined,
        city: city.trim() || undefined,
      });

      if (!res.ok) {
        setError(res.error ?? 'Registration failed.');
        return;
      }

      if (!isDemoMode) {
        setVerificationPending(true);
        return;
      }

      router.push('/onboarding');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendMsg(null);
    const res = await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setResendMsg(data.message ?? data.error ?? 'Verification email requested.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10">
        <Badge variant={isDemoMode ? 'orange' : 'forest'} className="mb-2">
          {isDemoMode ? 'DEMO REGISTRATION (SQLite)' : 'CREATE LIVE ACCOUNT'}
        </Badge>
        <h1 className="font-display text-2xl font-bold text-[#14201A]">
          Create your Ripple-Bite account
        </h1>
        <p className="text-xs text-[#5E6B62] mt-1 mb-5">
          Join as a Food Provider, NGO / Community Kitchen, or Volunteer.
        </p>

        {error ? (
          <div className="mb-4 bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-xl">
            {error}
          </div>
        ) : null}

        {verificationPending ? (
          <Card className="bg-[#DDEFE3]">
            <CardContent className="space-y-3 text-xs text-[#0F3D2E]">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Account created — check your email</span>
              </div>
              <p>
                If email verification is enabled on this Supabase project, click the confirmation
                link sent to <strong>{email}</strong>, then sign in.
              </p>
              {resendMsg ? <p className="font-semibold">{resendMsg}</p> : null}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="secondary" size="sm" onClick={handleResend}>
                  Resend Verification Email
                </Button>
                <Link href="/login">
                  <Button variant="primary" size="sm">
                    Go to Sign In
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="su-name" className="block font-semibold text-[#0F3D2E] mb-1">
                      Full Name
                    </label>
                    <input
                      id="su-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="su-phone" className="block font-semibold text-[#0F3D2E] mb-1">
                      Phone (optional)
                    </label>
                    <input
                      id="su-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="su-email" className="block font-semibold text-[#0F3D2E] mb-1">
                    Email Address
                  </label>
                  <input
                    id="su-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="su-pw" className="block font-semibold text-[#0F3D2E] mb-1">
                      Password (min 8 chars)
                    </label>
                    <div className="relative">
                      <input
                        id="su-pw"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-10 pl-3 pr-9 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5E6B62]"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="su-cpw" className="block font-semibold text-[#0F3D2E] mb-1">
                      Confirm Password
                    </label>
                    <input
                      id="su-cpw"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="su-role" className="block font-semibold text-[#0F3D2E] mb-1">
                    Account Type
                  </label>
                  <select
                    id="su-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                  >
                    <option value="provider">Food Provider</option>
                    <option value="ngo">NGO / Community Kitchen</option>
                    <option value="volunteer">Volunteer</option>
                  </select>
                </div>

                {role === 'provider' || role === 'ngo' ? (
                  <div className="p-4 rounded-xl bg-[#FBF6EC] border border-[rgba(20,32,26,0.08)] space-y-3">
                    <div className="font-semibold text-[#0F3D2E]">Organisation Information</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="su-org" className="block font-medium mb-1">
                          Organisation Name
                        </label>
                        <input
                          id="su-org"
                          type="text"
                          required
                          value={organisationName}
                          onChange={(e) => setOrganisationName(e.target.value)}
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                      {role === 'ngo' ? (
                        <div>
                          <label htmlFor="su-orgtype" className="block font-medium mb-1">
                            Organisation Type
                          </label>
                          <select
                            id="su-orgtype"
                            value={organisationType}
                            onChange={(e) => setOrganisationType(e.target.value as OrganisationType)}
                            className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                          >
                            <option value="ngo">NGO</option>
                            <option value="community_kitchen">Community Kitchen</option>
                            <option value="shelter">Shelter</option>
                          </select>
                        </div>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="su-addr" className="block font-medium mb-1">
                        Street Address
                      </label>
                      <input
                        id="su-addr"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label htmlFor="su-city" className="block font-medium mb-1">
                          City
                        </label>
                        <input
                          id="su-city"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-state" className="block font-medium mb-1">
                          State
                        </label>
                        <input
                          id="su-state"
                          type="text"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-zip" className="block font-medium mb-1">
                          Postal Code
                        </label>
                        <input
                          id="su-zip"
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FBF6EC] border border-[rgba(20,32,26,0.08)] space-y-3">
                    <div className="font-semibold text-[#0F3D2E]">Volunteer Information</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="su-vcity" className="block font-medium mb-1">
                          City
                        </label>
                        <input
                          id="su-vcity"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-vavail" className="block font-medium mb-1">
                          Availability (optional)
                        </label>
                        <input
                          id="su-vavail"
                          type="text"
                          value={availability}
                          onChange={(e) => setAvailability(e.target.value)}
                          placeholder="e.g., Weekends & Evenings"
                          className="w-full h-9 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                  {loading ? 'Creating account...' : 'Create Account'}
                </Button>
              </form>

              <div className="mt-4 pt-4 border-t border-[rgba(20,32,26,0.08)] text-center text-xs text-[#5E6B62]">
                Already have an account?{' '}
                <Link href="/login" className="text-[#0F3D2E] font-semibold hover:underline">
                  Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
