'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSentMessage(null);
    try {
      const res = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Unable to process recovery request.');
      } else {
        setSentMessage(
          data.message ?? 'If an account matches that email, recovery instructions have been sent.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-md w-full mx-auto px-4 sm:px-6 py-14">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6B62] hover:text-[#0F3D2E] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>

        <h1 className="font-display text-2xl font-bold text-[#14201A]">Forgot Password</h1>
        <p className="text-xs text-[#5E6B62] mt-1 mb-5">
          Enter your account email address and we will send password recovery instructions.
        </p>

        {error ? (
          <div className="mb-4 bg-red-50 border border-[#D64545] text-[#D64545] text-xs px-4 py-3 rounded-xl">
            {error}
          </div>
        ) : null}

        {sentMessage ? (
          <div className="mb-4 bg-[#DDEFE3] border border-[#CBE3D4] text-[#0F3D2E] text-xs px-4 py-3 rounded-xl flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{sentMessage}</span>
          </div>
        ) : null}

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="recover-email" className="block font-semibold text-[#0F3D2E] mb-1">
                  Email Address
                </label>
                <input
                  id="recover-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organisation.org"
                  className="w-full h-10 px-3 border border-[rgba(20,32,26,0.14)] rounded-xl bg-white"
                />
              </div>
              <Button type="submit" variant="primary" size="md" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send Recovery Link'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
