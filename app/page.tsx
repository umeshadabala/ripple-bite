'use client';

import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, HeartHandshake, Sparkles, Truck } from 'lucide-react';
import { useAppState } from '@/lib/data/store-context';
import { getRoleDashboardPath } from '@/lib/services/auth-service';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Card, CardContent } from '@/components/ui/card';

const HERO_FLOATING_CARDS = [
  {
    id: 'batch-1',
    icon: '🍛',
    title: 'Biryani · 40 plates',
    expiry: '2h left',
    urgent: true,
    desktopClass: 'lg:left-2 lg:top-4 lg:-rotate-3',
  },
  {
    id: 'batch-2',
    icon: '🥖',
    title: 'Bakery bread · 25 loaves',
    expiry: '4h left',
    urgent: false,
    desktopClass: 'lg:left-10 lg:bottom-4 lg:rotate-[2.5deg]',
  },
  {
    id: 'batch-3',
    icon: '🍲',
    title: 'Wedding buffet · 80 plates',
    expiry: '45m left',
    urgent: true,
    desktopClass: 'lg:right-4 lg:top-2 lg:rotate-[2.5deg]',
  },
  {
    id: 'batch-4',
    icon: '🍎',
    title: 'Fresh fruit · 18 boxes',
    expiry: '5h left',
    urgent: false,
    desktopClass: 'lg:right-0 lg:top-[122px] lg:-rotate-2 hidden sm:flex',
  },
  {
    id: 'batch-5',
    icon: '🥐',
    title: 'Cafe pastries · 30 pcs',
    expiry: '1h left',
    urgent: true,
    desktopClass: 'lg:right-8 lg:bottom-2 lg:rotate-[1.5deg] hidden sm:flex',
  },
];

export default function LandingPage() {
  const { isDemoMode, currentUser, impactSummary } = useAppState();
  const primaryHref = currentUser ? getRoleDashboardPath(currentUser.role) : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />

      <main className="flex-1">
        {/* ===============================================================
            HERO COMPOSITION (Canonical Friend-Designed HTML)
            =============================================================== */}
        <section className="relative overflow-hidden border-b border-[rgba(20,32,26,0.08)] pt-8 pb-14 sm:pt-12 sm:pb-20">
          {/* Concentric Background Ripples */}
          <div
            className="pointer-events-none absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2 w-[920px] h-[920px] hidden md:block"
            aria-hidden="true"
          >
            <div className="absolute inset-0 m-auto w-[520px] h-[520px] rounded-full border-[1.5px] border-[rgba(43,181,160,0.12)]" />
            <div className="absolute inset-0 m-auto w-[720px] h-[720px] rounded-full border-[1.5px] border-[rgba(43,181,160,0.08)]" />
            <div className="absolute inset-0 m-auto w-[920px] h-[920px] rounded-full border-[1.5px] border-[rgba(43,181,160,0.05)]" />
          </div>

          <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
            {/* Mint Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DDEFE3] border border-[rgba(20,32,26,0.08)] text-[13.5px] font-medium text-[#0F3D2E]">
              <span className="w-2 h-2 rounded-full bg-[#2BB5A0] shrink-0" aria-hidden="true" />
              <span>
                {impactSummary.verifiedServings > 0
                  ? `${impactSummary.verifiedServings} verified meals rescued${isDemoMode ? ' (Demo)' : ''}`
                  : '1,200+ meals rescued this week (Illustrative)'}
              </span>
            </div>

            {/* Display Headline */}
            <h1 className="font-display mt-5 text-[42px] sm:text-[64px] lg:text-[84px] leading-[1.03] tracking-[-0.035em] text-[#14201A]">
              <span className="block">Got extra food?</span>
              <span className="block">Let it ripple.</span>
            </h1>

            {/* Subline */}
            <p className="mt-5 max-w-[640px] text-[16px] sm:text-[19px] leading-[1.55] text-[#5E6B62]">
              Post your leftover food in 30 seconds. Nearby volunteers pick it up and deliver it to
              people who need it, before it goes to waste.
            </p>

            {/* Centerpiece: Neighbourhood Map + Floating Cards */}
            <div className="relative w-full max-w-[1140px] mt-9 lg:mt-11 lg:h-[360px] flex flex-col items-center justify-center">
              {/* Central Mint Map Card */}
              <div className="relative w-full max-w-[780px] h-[270px] sm:h-[330px] rounded-[24px] bg-[#DDEFE3] border border-[rgba(20,32,26,0.08)] overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full block"
                  viewBox="0 0 820 340"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <path
                    d="M-20 70 C 120 40, 210 130, 340 95 C 470 60, 560 15, 700 45 C 760 58, 800 45, 840 30 L 840 -10 L -20 -10 Z"
                    fill="#CFE6D7"
                    fillOpacity="0.7"
                  />
                  <ellipse cx="145" cy="275" rx="95" ry="48" fill="#CBE3D4" fillOpacity="0.65" />
                  <ellipse cx="695" cy="255" rx="115" ry="58" fill="#CBE3D4" fillOpacity="0.6" />
                  <g stroke="#0F3D2E" strokeOpacity="0.1" strokeLinecap="round" fill="none">
                    <path d="M-10 112 Q 210 92, 410 132 T 830 104" strokeWidth="8" />
                    <path d="M-10 232 Q 240 264, 460 212 T 830 238" strokeWidth="7" />
                    <path d="M165 -10 Q 192 170, 148 350" strokeWidth="6" />
                    <path d="M412 -10 Q 396 170, 424 350" strokeWidth="7" />
                    <path d="M648 -10 Q 672 170, 622 350" strokeWidth="6" />
                    <path d="M80 48 L 285 186" strokeWidth="4" />
                    <path d="M510 292 L 735 162" strokeWidth="4" />
                  </g>
                  <path
                    d="M 250 228 C 325 230, 372 182, 410 166 C 458 145, 508 130, 570 118"
                    fill="none"
                    stroke="#0F3D2E"
                    strokeWidth="2.4"
                    strokeDasharray="7 7"
                    strokeLinecap="round"
                    strokeOpacity="0.72"
                  />
                  <g transform="translate(250, 228)">
                    <circle r="16" fill="#2BB5A0" fillOpacity="0.22" />
                    <circle r="9" fill="#0F3D2E" stroke="#FBF6EC" strokeWidth="2.5" />
                  </g>
                  <g transform="translate(570, 118)">
                    <circle r="17" fill="#2BB5A0" fillOpacity="0.24" />
                    <circle r="10" fill="#0F3D2E" stroke="#FBF6EC" strokeWidth="2.5" />
                    <path d="M-4 1 L0 -3.5 L4 1 V4.5 H-4 Z" fill="#FBF6EC" />
                  </g>
                  <g transform="translate(360, 185)">
                    <circle r="11" fill="#F28C38" fillOpacity="0.28" />
                    <circle r="5.5" fill="#F28C38" stroke="#FBF6EC" strokeWidth="2" />
                  </g>
                </svg>

                {/* Map Tags */}
                <div className="absolute left-4 bottom-4 sm:left-24 sm:bottom-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(251,246,236,0.94)] border border-[rgba(20,32,26,0.08)] text-[11px] font-semibold text-[#0F3D2E]">
                  <span aria-hidden="true">🚲</span>
                  <span>Volunteer · 4 min</span>
                </div>
                <div className="absolute right-4 top-4 sm:right-28 sm:top-12 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(251,246,236,0.94)] border border-[rgba(20,32,26,0.08)] text-[11px] font-semibold text-[#0F3D2E]">
                  <span aria-hidden="true">🏠</span>
                  <span>Hope Shelter</span>
                </div>

                {/* Central Pin + Ripples */}
                <div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] pointer-events-none flex items-center justify-center"
                  aria-hidden="true"
                >
                  <div className="rb-pin-ripple-1 absolute w-[220px] h-[220px] rounded-full border-[1.5px] border-[#2BB5A0]" />
                  <div className="rb-pin-ripple-2 absolute w-[220px] h-[220px] rounded-full border-[1.5px] border-[#2BB5A0]" />
                  <div className="rb-pin-ripple-3 absolute w-[220px] h-[220px] rounded-full border-[1.5px] border-[#2BB5A0]" />
                  <svg className="relative w-9 h-11 -translate-y-2.5 z-10" viewBox="0 0 38 46" fill="none">
                    <path
                      d="M19 2C9.61 2 2 9.61 2 19C2 31.1 19 44 19 44C19 44 36 31.1 36 19C36 9.61 28.39 2 19 2Z"
                      fill="#F28C38"
                      stroke="#FBF6EC"
                      strokeWidth="2.5"
                    />
                    <circle cx="19" cy="18.5" r="6" fill="#FBF6EC" />
                  </svg>
                </div>
              </div>

              {/* Floating Listing Cards (Absolute on lg, clean grid on mobile/tablet) */}
              <div className="w-full mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 lg:mt-0 lg:block">
                {HERO_FLOATING_CARDS.map((card) => (
                  <article
                    key={card.id}
                    className={`lg:absolute flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[16px] bg-[#FFFDF8] border border-[rgba(20,32,26,0.08)] shadow-[0_6px_18px_rgba(20,32,26,0.05)] ${card.desktopClass}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-10 h-10 rounded-[12px] bg-[#DDEFE3] border border-[rgba(20,32,26,0.08)] flex items-center justify-center text-lg shrink-0"
                        aria-hidden="true"
                      >
                        {card.icon}
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-[13px] font-semibold text-[#14201A] truncate">
                          {card.title}
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold mt-0.5 ${
                            card.urgent
                              ? 'bg-[rgba(214,69,69,0.12)] text-[#D64545]'
                              : 'bg-[rgba(242,140,56,0.16)] text-[#A8540D]'
                          }`}
                        >
                          {card.expiry}
                        </span>
                      </div>
                    </div>
                    <Link
                      href="/matches"
                      className="px-3 py-1.5 rounded-full bg-[#0F3D2E] text-[#FBF6EC] text-[11.5px] font-semibold hover:bg-[#16533F] transition-colors shrink-0"
                    >
                      Claim
                    </Link>
                  </article>
                ))}
              </div>
            </div>

            {/* Bottom CTA Row with Caveat Handwritten Annotations */}
            <div className="relative mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7">
              <div className="hidden md:flex items-center gap-2 font-hand text-[24px] text-[#0F3D2E] rotate-[10deg]">
                <span>Zero cost to donors</span>
                <svg className="w-12 h-8 -rotate-6" viewBox="0 0 68 44" fill="none" aria-hidden="true">
                  <path d="M6 8 C 22 26, 40 30, 60 22" stroke="#0F3D2E" strokeWidth="2" strokeLinecap="round" />
                  <path d="M51 16 L 62 22 L 54 31" stroke="#0F3D2E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Dashed-ring Tangerine CTA: Get Started (Real App) */}
              <div className="relative p-1.5 rounded-full border-[1.5px] border-dashed border-[#0F3D2E]/75 hover:border-[#0F3D2E] transition-colors">
                <Link
                  href={currentUser ? primaryHref : '/signup'}
                  className="h-[52px] px-7 rounded-full bg-[#F28C38] hover:bg-[#EC7E24] border border-[rgba(20,32,26,0.08)] text-[#14201A] text-[15.5px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {currentUser ? 'Open Dashboard' : 'Get Started'}
                </Link>
              </div>

              <Link
                href="/login"
                className="h-[52px] px-6 rounded-full bg-[#FFFDF8] hover:bg-[#DDEFE3] border border-[#0F3D2E]/25 text-[#0F3D2E] text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                Log In
              </Link>

              <Link
                href="/demo"
                className="h-[52px] px-6 rounded-full bg-[#DDEFE3] hover:bg-[#CBE3D4] border border-[#0F3D2E]/20 text-[#0F3D2E] text-[15px] font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                Explore Demo
              </Link>

              <Link
                href="/volunteers"
                className="text-[15.5px] font-medium text-[#0F3D2E] border-b-[1.5px] border-[#0F3D2E]/25 hover:border-[#0F3D2E] pb-0.5 transition-colors whitespace-nowrap"
              >
                Volunteer nearby →
              </Link>
            </div>
          </div>
        </section>

        {/* ===============================================================
            HOW IT WORKS & PARTICIPANTS (Consistent #FFFDF8 & #DDEFE3 System)
            =============================================================== */}
        <section className="py-14 bg-[#FFFDF8] border-b border-[rgba(20,32,26,0.08)]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DDEFE3] border border-[rgba(20,32,26,0.08)] text-xs font-semibold text-[#0F3D2E] mb-2">
                  <span className="w-[7px] h-[7px] rounded-full bg-[#2BB5A0]" />
                  <span>How Ripple-Bite Works</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-[#14201A]">
                  One neighborhood loop, four coordinated steps
                </h2>
              </div>
              <span className="font-hand text-2xl text-[#0F3D2E] -rotate-2">
                Picked up in ~20 min
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <Card>
                <CardContent className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DDEFE3] text-[#0F3D2E] flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg text-[#14201A]">1. Food Providers</h3>
                  <p className="text-xs text-[#5E6B62] leading-relaxed">
                    Log extra servings, storage type, allergens, and pickup deadline in 30 seconds.
                  </p>
                  <Link href="/providers" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] hover:underline">
                    Provider workflow <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </CardContent>
              </Card>

              <Card className="bg-[#DDEFE3]/55">
                <CardContent className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFFDF8] text-[#F28C38] flex items-center justify-center border border-[rgba(20,32,26,0.08)]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg text-[#14201A]">2. Ripple Intelligence</h3>
                  <p className="text-xs text-[#5E6B62] leading-relaxed">
                    Evaluates distance, capacity, category, urgency, and reliability—supporting
                    multi-NGO partial splits.
                  </p>
                  <Link href="/intelligence" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] hover:underline">
                    Explore scoring <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DDEFE3] text-[#0F3D2E] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg text-[#14201A]">3. Volunteers &amp; NGOs</h3>
                  <p className="text-xs text-[#5E6B62] leading-relaxed">
                    Volunteers confirm pickup and delivery; NGOs verify receipt before meals count
                    toward impact.
                  </p>
                  <Link href="/ngos" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2E] hover:underline">
                    NGO &amp; Volunteer flow <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Bottom CTA Card */}
        <section className="py-12 bg-[#FBF6EC]">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
            <div className="bg-[#0F3D2E] text-[#FBF6EC] rounded-[24px] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 text-[#2BB5A0] text-xs font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isDemoMode ? 'Interactive Hackathon Demo' : 'Live Platform'}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl">
                  {isDemoMode
                    ? 'Switch between Donor, NGO, Volunteer, and Admin roles'
                    : 'Start recovering surplus meals in your neighbourhood'}
                </h2>
                <p className="text-xs text-[#DDEFE3] leading-relaxed">
                  {isDemoMode
                    ? 'Create custom organisations and custom donations in the isolated demo database—or walk through the 120-serving Bengaluru scenario.'
                    : 'Register your restaurant, NGO, or volunteer account to coordinate surplus pickups.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/login"
                  className="px-6 h-11 rounded-full bg-[#F28C38] hover:bg-[#EC7E24] text-[#14201A] text-sm font-semibold inline-flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4" />
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="px-6 h-11 rounded-full bg-[#FFFDF8] hover:bg-[#DDEFE3] text-[#14201A] text-sm font-medium inline-flex items-center"
                >
                  Sign up
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
