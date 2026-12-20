import Link from 'next/link';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function NgosPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-center gap-2 text-[#F28C38] text-xs font-semibold uppercase">
          <HeartHandshake className="w-4 h-4" />
          <span>For NGOs, Community Kitchens &amp; Shelters</span>
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Receive matched surplus food tailored to your shelter capacity
        </h1>
        <Card>
          <CardContent className="space-y-2 text-xs text-[#5E6B62] leading-relaxed">
            <p>• Discover available surplus donations in list or OpenStreetMap view.</p>
            <p>• Accept full or custom partial serving quantities within your capacity.</p>
            <p>• Track incoming collections and verify delivery for accurate impact reporting.</p>
          </CardContent>
        </Card>
        <Link href="/login">
          <Button variant="primary" size="md">
            Enter NGO Workspace <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
