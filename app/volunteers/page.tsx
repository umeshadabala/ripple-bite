import Link from 'next/link';
import { ArrowRight, Truck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function VolunteersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div className="flex items-center gap-2 text-[#2BB5A0] text-xs font-semibold uppercase">
          <Truck className="w-4 h-4" />
          <span>For Collection Volunteers</span>
        </div>
        <h1 className="font-display text-3xl font-semibold">
          Coordinate last-mile surplus pickups with clarity
        </h1>
        <Card>
          <CardContent className="space-y-2 text-xs text-[#5E6B62] leading-relaxed">
            <p>• View assigned collection tasks with pickup and destination details.</p>
            <p>• Inspect OpenStreetMap reference corridors on desktop or mobile.</p>
            <p>• Confirm pickup and delivery handoff with operational notes.</p>
          </CardContent>
        </Card>
        <Link href="/login">
          <Button variant="primary" size="md">
            Enter Volunteer Workspace <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
