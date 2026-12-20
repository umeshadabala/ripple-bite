import type { Metadata } from 'next';
import { DemoProvider } from '@/lib/demo/sandbox-store';

export const metadata: Metadata = {
  title: 'Ripple-Bite | Interactive Demo Sandbox',
  description:
    'Isolated interactive demonstration sandbox for Ripple-Bite. Sample data only; no account required.',
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <DemoProvider>{children}</DemoProvider>;
}
