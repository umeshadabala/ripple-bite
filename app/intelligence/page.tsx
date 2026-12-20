import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function IntelligencePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-center gap-2 text-[#F28C38] text-xs font-semibold uppercase">
          <Sparkles className="w-4 h-4" />
          <span>Ripple Intelligence</span>
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Deterministic, explainable surplus-to-NGO matching
        </h1>
        <p className="text-sm text-[#5E6B62] leading-relaxed">
          Ripple Intelligence applies hard eligibility filters first, then scores each eligible
          recipient from 0–100 using{' '}
          <code className="font-mono text-[#14201A]">
            Score = 0.25D + 0.25C + 0.20F + 0.20U + 0.10R
          </code>
          .
        </p>
        <Card>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5E6B62]">
            <div><strong className="text-[#14201A]">25% Distance (D):</strong> Straight-line Haversine proximity (clearly labelled approx.).</div>
            <div><strong className="text-[#14201A]">25% Capacity (C):</strong> Remaining servings vs. available NGO capacity.</div>
            <div><strong className="text-[#14201A]">20% Compatibility (F):</strong> Accepted food category match.</div>
            <div><strong className="text-[#14201A]">20% Urgency (U):</strong> Pickup deadline &amp; urgency alignment.</div>
            <div><strong className="text-[#14201A]">10% Reliability (R):</strong> Historical fulfilment reliability score.</div>
          </CardContent>
        </Card>
        <p className="text-[11px] text-[#5E6B62]">
          Note: Ripple Intelligence assists logistics matching and does not certify food safety.
        </p>
        <Link href="/matches">
          <Button variant="primary" size="md">
            Open Matching Engine <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
