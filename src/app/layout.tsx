import type { Metadata } from 'next';
import './globals.css';
import { LifePilotProvider } from '@/context/LifePilotContext';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'LifePilot AI — Plan Your Future. Execute Today. Achieve More.',
  description:
    'AI-powered personal life planning operating system: roadmaps, monthly targets, daily tasks, focus timer, analytics, and daily review.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col selection:bg-indigo-500/30">
        <LifePilotProvider>
          <AppShell>{children}</AppShell>
        </LifePilotProvider>
      </body>
    </html>
  );
}
