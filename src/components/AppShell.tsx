'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Bot,
  CalendarRange,
  CheckSquare,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { createClient } from '@/lib/supabase/client';

const WORKSPACE_NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/assistant', label: 'AI Assistant', icon: Bot },
  { href: '/roadmap', label: 'My Roadmap', icon: Compass },
  { href: '/monthly-goals', label: 'Monthly Goals', icon: CalendarRange },
  { href: '/tasks', label: 'Daily Tasks', icon: CheckSquare },
];

const PERFORMANCE_NAV = [
  { href: '/timer', label: 'Focus Timer', icon: Timer },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/review', label: 'Daily Review', icon: Sparkles },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const ALL_NAV = [...WORKSPACE_NAV, ...PERFORMANCE_NAV];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, auth, loading, theme, setTheme, refresh } = useLifePilot();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dateLabel, setDateLabel] = useState('');

  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    );
  }, []);

  const unreadCount = data?.notifications.filter((n) => !n.read).length ?? 0;
  const activeRoute =
    ALL_NAV.find((n) =>
      n.href === '/' ? pathname === '/' : pathname.startsWith(n.href)
    ) || ALL_NAV[0];

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
      await refresh();
      router.push('/auth');
    }
  };

  if (pathname === '/auth') {
    return <>{children}</>;
  }

  const renderNavGroup = (title: string, items: typeof WORKSPACE_NAV) => (
    <div className="space-y-1">
      <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500">
        {title}
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-all ${
              active
                ? 'bg-gradient-to-r from-indigo-500/18 via-violet-500/10 to-transparent text-indigo-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100'
            }`}
          >
            {active && (
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-gradient-to-b from-indigo-400 to-cyan-400" />
            )}
            <span className="flex items-center gap-3">
              <Icon
                className={`h-4 w-4 transition-colors ${
                  active
                    ? 'text-indigo-500 dark:text-indigo-400'
                    : 'text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-300'
                }`}
              />
              {item.label}
            </span>
            {item.href === '/notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm shadow-indigo-500/40">
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mb-7 flex items-center gap-3 px-2 py-1"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">LifePilot AI</span>
              <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
                OS
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">
              Future Execution
            </div>
          </div>
        </Link>

        <div className="space-y-6">
          {renderNavGroup('Planning', WORKSPACE_NAV)}
          {renderNavGroup('Execution', PERFORMANCE_NAV)}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="btn-secondary flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-3.5 w-3.5 text-indigo-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
            {theme === 'dark' ? 'Obsidian Dark' : 'Porcelain Light'}
          </span>
          <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-white/10 dark:text-zinc-400">
            Switch
          </span>
        </button>

        <div className="glass-card rounded-xl p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/25 to-cyan-500/25 text-xs font-bold text-indigo-500 dark:text-indigo-300">
                {(data?.profile.full_name || 'S').slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">
                  {data?.profile.full_name || 'Suraj'}
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-zinc-400">
                  {auth?.isSupabaseAuthenticated ? auth.email : 'Local Workspace'}
                </div>
              </div>
            </div>
            {auth?.isSupabaseAuthenticated ? (
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/auth"
                title="Sign in with Supabase"
                className="rounded-lg p-1.5 text-indigo-500 transition hover:bg-indigo-500/15 dark:text-indigo-400"
              >
                <LogIn className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="ambient-bg flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 bg-white/60 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#0b0d14]/80 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-elevated)] shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/10"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Desktop & Mobile) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/70 px-4 py-3 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#090b11]/75 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-white/10 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
              <span className="hidden font-medium sm:inline">LifePilot OS</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 dark:text-zinc-100">
                {activeRoute.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {dateLabel && (
              <span className="hidden rounded-full border border-slate-200/80 bg-white/60 px-3 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 md:inline-flex">
                {dateLabel}
              </span>
            )}
            <Link
              href="/tasks"
              className="btn-secondary hidden items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5 text-indigo-500" />
              Tasks
            </Link>
            <Link
              href="/timer"
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <Timer className="h-3.5 w-3.5" />
              Focus
            </Link>
            <Link
              href="/notifications"
              className="relative rounded-xl border border-slate-200/80 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-[var(--bg-canvas)]" />
              )}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="flex min-h-[60vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-zinc-400">
                  Loading LifePilot OS...
                </p>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
