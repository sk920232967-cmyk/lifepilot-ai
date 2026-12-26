import type { Metadata } from 'next';
import './globals.css';
import { LifePilotProvider } from '@/context/LifePilotContext';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'LifePilot — Personal Planning Workspace',
  description:
    'Turn long-term goals into structured roadmaps, monthly targets, and daily tasks.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col selection:bg-blue-600/20">
        <LifePilotProvider>
          <AppShell>{children}</AppShell>
        </LifePilotProvider>
      </body>
    </html>
  );
}
