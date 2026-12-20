import Link from 'next/link';
import { ArrowRight, Building2 } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ProvidersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-center gap-2 text-[#0F3D2E] text-xs font-semibold uppercase">
          <Building2 className="w-4 h-4" />
          <span>For Food Providers</span>
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Turn post-service surplus into coordinated community meals
        </h1>
        <Card>
          <CardContent className="space-y-2 text-xs text-[#5E6B62] leading-relaxed">
            <p>• Publish custom food batches with storage requirements, allergens, and deadlines.</p>
            <p>• View Ripple Intelligence recipient rankings and explanations.</p>
            <p>• Track partial NGO allocations and volunteer collection status in real time.</p>
          </CardContent>
        </Card>
        <Link href="/login">
          <Button variant="primary" size="md">
            Enter Provider Workspace <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
