'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { getImpactTrendPoints } from '@/lib/services/impact-service';
import { formatShortDateTime } from '@/lib/utils/format';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function ImpactPage() {
  const { store, impactSummary } = useAppState();
  const trendData = getImpactTrendPoints(store);

  return (
    <AppShell
      pageTitle="Impact Analytics"
      pageSubtitle="Only verified delivered servings count toward rescued-food impact"
      breadcrumbs={[{ label: 'Impact Analytics' }]}
      headerActions={<Badge variant="neutral">Simulated Demo Figures</Badge>}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Listed Servings</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {impactSummary.listedServings}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Accepted Servings</div>
            <div className="text-2xl font-semibold text-[#EA580C] mt-1">
              {impactSummary.acceptedServings}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Collected Servings</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {impactSummary.collectedServings}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Verified Rescued</div>
            <div className="text-2xl font-semibold text-[#174B3A] mt-1">
              {impactSummary.verifiedServings}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="text-xs text-[#6B766F] font-medium">Measured Weight</div>
            <div className="text-2xl font-semibold text-[#202923] mt-1">
              {impactSummary.measuredWeightKgTotal !== null
                ? `${impactSummary.measuredWeightKgTotal} kg`
                : 'Not measured'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">
              Listed vs. Verified Delivered Servings (Demo Cycles)
            </h2>
            <p className="text-xs text-[#6B766F]">
              Illustrative hackathon demo data stored locally in your browser.
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E7E3" />
                  <XAxis dataKey="dateLabel" tick={{ fontSize: 12, fill: '#6B766F' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B766F' }} />
                  <Tooltip />
                  <Bar
                    dataKey="listedServings"
                    name="Listed Servings"
                    fill="#EA580C"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="verifiedServings"
                    name="Verified Servings"
                    fill="#174B3A"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">
              Verified Impact Ledger ({store.impactRecords.length})
            </h2>
            <p className="text-xs text-[#6B766F]">
              Created only when delivery is verified by the recipient NGO or Admin.
            </p>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#E2E7E3]">
            {store.impactRecords.map((rec) => (
              <div key={rec.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-[#202923]">
                    {rec.recipientOrganisationName}
                  </div>
                  <div className="text-[#6B766F] mt-0.5">
                    {rec.donationTitle} · Verified {formatShortDateTime(rec.verifiedAt)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold text-[#174B3A]">
                    {rec.servingsDelivered} servings
                  </div>
                  <div className="text-[#6B766F]">
                    {rec.measuredWeightKg !== null
                      ? `${rec.measuredWeightKg} kg`
                      : 'Weight not logged'}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
