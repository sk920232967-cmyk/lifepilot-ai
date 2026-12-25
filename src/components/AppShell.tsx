'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  CalendarRange,
  CheckSquare,
  Compass,
  Flame,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Target,
  Timer,
  User,
  X,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { createClient } from '@/lib/supabase/client';

const NAV_SECTIONS = [
  {
    title: 'PLANNING',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/assistant', label: 'AI Mentor', icon: Bot },
      { href: '/roadmap', label: 'My Roadmap', icon: Compass },
      { href: '/vision', label: 'Long-Term Vision', icon: Target },
      { href: '/monthly-goals', label: 'Monthly Goals', icon: CalendarRange },
      { href: '/tasks', label: 'Daily Tasks', icon: CheckSquare },
    ],
  },
  {
    title: 'EXECUTION',
    items: [
      { href: '/timer', label: 'Focus Mode', icon: Timer },
      { href: '/habits', label: 'Habit Tracker', icon: Flame },
      { href: '/calendar', label: 'Smart Calendar', icon: Calendar },
      { href: '/review', label: 'Daily Review', icon: Sparkles },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { href: '/insights', label: 'AI Insights', icon: Lightbulb },
      { href: '/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/vault', label: 'Knowledge Vault', icon: BookOpen },
      { href: '/achievements', label: 'Achievements', icon: Award },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { href: '/notifications', label: 'Notifications', icon: Bell },
      { href: '/settings', label: 'Settings', icon: Settings },
      { href: '/profile', label: 'Profile', icon: User },
    ],
  },
];

const ALL_NAV = NAV_SECTIONS.flatMap((s) => s.items);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, auth, loading, theme, setTheme, refresh } = useLifePilot();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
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

  const sidebarContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        <div className="mb-5 flex items-center justify-between px-1.5 py-1">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
              <Compass className="h-4 w-4" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-bold tracking-tight">
                    LifePilot AI
                  </span>
                  <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-indigo-400">
                    OS
                  </span>
                </div>
                <div className="truncate text-[10px] text-slate-500 dark:text-zinc-400">
                  Personal Life OS
                </div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-zinc-200 lg:block"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-0.5">
              {!isCollapsed && (
                <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-zinc-500">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={isCollapsed ? item.label : undefined}
                    className={`group relative flex items-center ${
                      isCollapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                    } rounded-xl py-1.5 text-[13px] font-medium transition-all ${
                      active
                        ? 'bg-indigo-500/14 text-indigo-600 dark:bg-white/[0.08] dark:text-white'
                        : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100'
                    }`}
                  >
                    {active && !isCollapsed && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-indigo-400" />
                    )}
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active
                            ? 'text-indigo-500 dark:text-indigo-400'
                            : 'text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-300'
                        }`}
                      />
                      {!isCollapsed && <span>{item.label}</span>}
                    </span>
                    {!isCollapsed && item.href === '/notifications' && unreadCount > 0 && (
                      <span className="rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2 border-t border-slate-200/70 pt-3 dark:border-white/[0.08]">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={`btn-secondary flex w-full items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
          } rounded-xl py-1.5 text-xs font-medium`}
          title="Toggle theme"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-3.5 w-3.5 text-indigo-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            )}
            {!isCollapsed && (theme === 'dark' ? 'Obsidian' : 'Light')}
          </span>
        </button>

        <div className="glass-card rounded-xl p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-xs font-bold text-indigo-400">
                {(data?.profile.full_name || 'S').slice(0, 1).toUpperCase()}
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">
                    {data?.profile.full_name || 'Suraj'}
                  </div>
                  <div className="truncate text-[10px] text-slate-500 dark:text-zinc-400">
                    {auth?.isSupabaseAuthenticated ? auth.email : 'Local Workspace'}
                  </div>
                </div>
              )}
            </div>
            {!isCollapsed &&
              (auth?.isSupabaseAuthenticated ? (
                <button
                  onClick={handleSignOut}
                  title="Sign out"
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-zinc-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              ) : (
                <Link
                  href="/auth"
                  title="Sign in"
                  className="rounded-lg p-1 text-indigo-400 hover:bg-indigo-500/15"
                >
                  <LogIn className="h-3.5 w-3.5" />
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="ambient-bg flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200/70 bg-white/70 backdrop-blur-xl transition-all duration-200 dark:border-white/[0.07] dark:bg-[#0b0d15]/85 lg:block ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent(collapsed)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] overflow-y-auto bg-[var(--bg-elevated)] shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/10"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/75 px-4 py-3 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#090b12]/80 sm:px-6 lg:px-8">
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
              <Plus className="h-3.5 w-3.5 text-indigo-400" />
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
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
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
