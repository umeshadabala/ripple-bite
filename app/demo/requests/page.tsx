'use client';

import React from 'react';
import { DemoShell } from '@/components/demo/demo-shell';
import { useDemo } from '@/lib/demo/sandbox-store';

export default function DemoRequestsPage() {
  const { state, respondToRequest, cancelRequest } = useDemo();

  return (
    <DemoShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0F3D2E]">Sample Requests</h1>
        <div className="space-y-3">
          {state.requests.length === 0 ? (
            <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-6 text-sm text-[#5E6B62]">
              No sample requests yet.
            </div>
          ) : (
            state.requests.map((r) => (
              <div
                key={r.id}
                className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-[#0F3D2E]">{r.donationTitle}</p>
                  <p className="text-xs text-[#5E6B62]">
                    {r.ngoName} · {r.servingsRequested} servings · Status:{' '}
                    <strong>{r.status}</strong>
                  </p>
                </div>
                <div className="flex gap-2">
                  {(state.persona === 'provider' || state.persona === 'admin') &&
                    r.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => respondToRequest(r.id, true)}
                          className="px-3 py-1.5 rounded bg-[#0F3D2E] text-[#FBF6EC] text-xs font-semibold"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToRequest(r.id, false)}
                          className="px-3 py-1.5 rounded border border-[#D64545] text-[#D64545] text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  {state.persona === 'recipient' && r.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => cancelRequest(r.id)}
                      className="px-3 py-1.5 rounded border border-[#D64545] text-[#D64545] text-xs font-semibold"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DemoShell>
  );
}
