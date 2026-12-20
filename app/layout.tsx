import type { Metadata } from 'next';
import { AppStateProvider } from '@/lib/data/store-context';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ripple-Bite — Surplus Food Recovery & Redistribution',
  description:
    'Share More. Waste Less. Make Every Meal Matter. Intelligent surplus-food recovery, explainable matching, and logistics coordination.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#FBF6EC] text-[#14201A] flex flex-col">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}
