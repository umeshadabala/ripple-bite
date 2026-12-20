'use client';

import { useState } from 'react';
import { Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAppState } from '@/lib/data/store-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function SettingsPage() {
  const { isDemoMode, environmentMode, currentUser, store, resetDemo, exportJson } =
    useAppState();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReset = async () => {
    const res = await resetDemo();
    if (!res.ok) {
      setStatusMessage(null);
      setErrorMessage(res.error ?? 'Demo reset failed.');
      return;
    }
    setErrorMessage(null);
    setStatusMessage(
      'Demo database has been reset to its initial Bengaluru seeded state. Live database was not touched.'
    );
  };

  const handleExport = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ripple-bite-${environmentMode}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setErrorMessage(null);
    setStatusMessage('Exported current environment snapshot as JSON.');
  };

  return (
    <AppShell
      pageTitle="Environment & Data Settings"
      pageSubtitle="Server-isolated database environment status and authorised controls"
      breadcrumbs={[{ label: 'Settings' }]}
      headerActions={
        <Badge variant={isDemoMode ? 'orange' : 'forest'}>
          {isDemoMode ? 'DEMO ENVIRONMENT' : 'LIVE ENVIRONMENT'}
        </Badge>
      }
    >
      <div className="max-w-2xl space-y-5">
        {statusMessage ? (
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs px-4 py-3 rounded-md">
            {statusMessage}
          </div>
        ) : null}
        {errorMessage ? (
          <div className="bg-red-50 border border-red-200 text-[#B91C1C] text-xs px-4 py-3 rounded-md">
            {errorMessage}
          </div>
        ) : null}

        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#202923]">Active Database Target</h2>
            <ShieldCheck className="w-4 h-4 text-[#174B3A]" />
          </CardHeader>
          <CardContent className="text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6B766F]">Server Environment Mode:</span>
              <span className="font-mono font-semibold text-[#202923]">
                {environmentMode.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B766F]">Signed-in Role:</span>
              <span className="text-[#202923]">{currentUser?.role ?? 'None'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B766F]">Visible Records:</span>
              <span className="text-[#202923]">
                {store.organisations.length} orgs · {store.donations.length} donations ·{' '}
                {store.allocations.length} allocations · {store.collections.length} collections
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-[#202923]">Data Controls</h2>
            <p className="text-xs text-[#6B766F]">
              {isDemoMode
                ? 'Only an authenticated Demo Administrator can trigger a demo database reset.'
                : 'Demo reset controls are disabled in the Live environment.'}
            </p>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {isDemoMode && currentUser?.role === 'admin' ? (
              <Button variant="accent" size="sm" onClick={handleReset}>
                <RotateCcw className="w-4 h-4" />
                Reset Demo Database
              </Button>
            ) : null}
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4" />
              Export Snapshot JSON
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
