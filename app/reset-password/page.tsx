'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? undefined;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, token }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Unable to reset password.');
      } else {
        setDone(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 max-w-md w-full mx-auto px-4 sm:px-6 py-14">
      <h1 className="font-display text-2xl font-bold text-[#14201A]">Reset Password</h1>
      <p className="text-xs text-[#5E6B62] mt-1 mb-5">
        Choose a new password (minimum 8 characters) for your Ripple-Bite account.
      </p>

      {error ? (
        <div className="mb-4 bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-xl">
          {error}
        </div>
      ) : null}

      {done ? (
        <Card className="bg-[#DDEFE3]">
          <CardContent className="space-y-3 text-xs text-[#0F3D2E]">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>Password updated successfully</span>
            </div>
            <p>You can now sign in with your new password.</p>
            <Link href="/login" className="inline-block">
              <Button variant="primary" size="sm">
                Go to Sign In
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="new-pw" className="block font-semibold text-[#0F3D2E] mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-10 pl-3 pr-10 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E6B62]"
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="confirm-pw" className="block font-semibold text-[#0F3D2E] mb-1">
                  Confirm New Password
                </label>
                <input
                  id="confirm-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                />
              </div>
              <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <Suspense fallback={<div className="p-8 text-xs text-[#5E6B62]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
