import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function DemoLandingPage() {
  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#14201A] flex flex-col">
      <header className="border-b border-[#0F3D2E]/10 bg-[#FFFDF8]/80 backdrop-blur px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg text-[#0F3D2E]">Ripple-Bite</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F28C38] text-[#14201A] text-xs font-bold uppercase">
              Demo Sandbox
            </span>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-[#0F3D2E] hover:underline"
          >
            Back to Production Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DDEFE3] text-[#0F3D2E] text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-[#2BB5A0]" />
          Simulated Environment · No Account Required
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-[#0F3D2E] tracking-tight">
          Explore Ripple-Bite in an Isolated Demo Sandbox
        </h1>

        <p className="text-base sm:text-lg text-[#5E6B62] max-w-2xl">
          Test surplus-food recovery workflows across Food Provider, NGO / Recipient, Volunteer,
          and Administrator personas using sample data. Nothing here touches the production
          Supabase database.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/demo/login"
            className="px-7 py-3.5 rounded-full bg-[#F28C38] hover:bg-[#EC7E24] text-[#14201A] font-semibold inline-flex items-center gap-2 transition"
          >
            Choose Demo Persona
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/signup"
            className="px-6 py-3.5 rounded-full bg-[#0F3D2E] text-[#FBF6EC] font-semibold hover:opacity-90 transition"
          >
            Create Real Account
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-6 text-left">
          <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5">
            <ShieldCheck className="w-5 h-5 text-[#2BB5A0] mb-2" />
            <h2 className="font-semibold text-sm text-[#0F3D2E]">Zero Production Writes</h2>
            <p className="text-xs text-[#5E6B62] mt-1">
              All donations, requests, and deliveries stay local to your browser sandbox.
            </p>
          </div>
          <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5">
            <Sparkles className="w-5 h-5 text-[#F28C38] mb-2" />
            <h2 className="font-semibold text-sm text-[#0F3D2E]">4 Interactive Personas</h2>
            <p className="text-xs text-[#5E6B62] mt-1">
              Switch between Provider, NGO, Volunteer, and Admin without logging out.
            </p>
          </div>
          <div className="bg-[#FFFDF8] border border-[#0F3D2E]/15 rounded-xl p-5">
            <ArrowRight className="w-5 h-5 text-[#0F3D2E] mb-2" />
            <h2 className="font-semibold text-sm text-[#0F3D2E]">One-Click Reset</h2>
            <p className="text-xs text-[#5E6B62] mt-1">
              Restore the original sample dataset anytime with the Reset Demo button.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
