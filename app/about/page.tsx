import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div>
          <span className="font-hand text-xl text-[#0F3D2E]">About Ripple-Bite</span>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Intelligent surplus-food recovery built for operational trust
          </h1>
          <p className="text-sm text-[#5E6B62] mt-3 leading-relaxed">
            Ripple-Bite was created for Arbiter Hacks V1 to solve the coordination gap between
            commercial food surplus and community food security. Rather than acting as a
            consumer marketplace, Ripple-Bite provides structured matching, capacity-aware partial
            allocations, and verified delivery tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card>
            <CardContent className="space-y-2">
              <h2 className="text-sm font-semibold">Explainable Matching</h2>
              <p className="text-xs text-[#5E6B62] leading-relaxed">
                Every recipient recommendation includes its deterministic score breakdown and
                plain-language eligibility rationale.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#0F3D2E]" />
                <span>Dual-Database Isolation</span>
              </div>
              <p className="text-xs text-[#5E6B62] leading-relaxed">
                Hackathon demo data and live platform records are stored in completely separate
                databases while sharing identical validation and transactional guarantees.
              </p>
            </CardContent>
          </Card>
        </div>

        <Link href="/login">
          <Button variant="primary" size="md">
            Explore Workspace <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
