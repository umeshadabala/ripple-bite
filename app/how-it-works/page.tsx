import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function HowItWorksPage() {
  const steps = [
    {
      title: '1. Food Provider Publishes Surplus',
      body: 'Providers enter food title, category (or custom category), servings, storage type, allergens, pickup address, and deadline.',
    },
    {
      title: '2. Ripple Intelligence Evaluates Recipients',
      body: 'Active, verified recipient organisations are filtered by category, capacity, and deadline, then ranked by weighted score.',
    },
    {
      title: '3. Transaction-Safe Partial Allocations',
      body: 'Multiple NGOs can accept partial quantities (e.g., 50 + 40 + 30 = 120) inside ACID database transactions that prevent over-allocation.',
    },
    {
      title: '4. Volunteer Collection & NGO Verification',
      body: 'Volunteers confirm pickup and delivery; NGOs verify receipt so only verified meals count toward rescued-food impact.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <h1 className="font-display text-3xl font-semibold">How Ripple-Bite Works</h1>
        <div className="space-y-4">
          {steps.map((s) => (
            <Card key={s.title}>
              <CardContent>
                <h2 className="text-sm font-semibold text-[#0F3D2E]">{s.title}</h2>
                <p className="text-xs text-[#5E6B62] mt-1.5 leading-relaxed">{s.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Link href="/login">
          <Button variant="primary" size="md">
            Try the Workflow <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
