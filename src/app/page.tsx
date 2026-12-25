'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bell,
  Bot,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function DashboardPage() {
  const { data, toggleTask } = useLifePilot();
  const router = useRouter();
  const [quickPrompt, setQuickPrompt] = useState('');

  if (!data) return null;

  const today = new Date().toISOString().split('T')[0];
  const todayTasks = data.daily_tasks.filter((t) => t.due_date === today);
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const todayPct =
    todayTasks.length > 0
      ? Math.round((completedToday / todayTasks.length) * 100)
      : 0;

  const overdueCount = data.daily_tasks.filter(
    (t) => !t.completed && t.due_date < today
  ).length;

  const totalFocusMinutes = Math.round(
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 60
  );

  const roadmapProgress =
    data.milestones.length > 0
      ? Math.round(
          data.milestones.reduce((acc, m) => acc + m.progress_percent, 0) /
            data.milestones.length
        )
      : 0;

  const monthlyAvg =
    data.monthly_targets.length > 0
      ? Math.round(
          data.monthly_targets.reduce((acc, m) => acc + m.progress_percent, 0) /
            data.monthly_targets.length
        )
      : 0;

  const handleQuickPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    router.push(`/assistant?prompt=${encodeURIComponent(quickPrompt.trim())}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-500 dark:text-indigo-300">
            <Sparkles className="h-3 w-3" />
            Personal Life Operating System
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              {data.profile.full_name}
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Plan Your Future. Execute Today. Achieve More.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/timer"
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Timer className="h-4 w-4 text-indigo-500" />
            Start Focus
          </Link>
          <Link
            href="/review"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            AI Daily Review
          </Link>
        </div>
      </div>

      {/* Spotlight AI Planning Bar */}
      <form
        onSubmit={handleQuickPlan}
        className="glass-card group relative flex flex-col gap-3 overflow-hidden rounded-2xl p-3.5 transition focus-within:border-indigo-500/50 sm:flex-row sm:items-center"
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-indigo-500/8 via-violet-500/5 to-cyan-500/8 opacity-80" />
        <div className="relative flex flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-indigo-500 dark:text-indigo-300">
            <Bot className="h-5 w-5" />
          </div>
          <input
            type="text"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            placeholder="Tell LifePilot AI your next big goal or ask to adjust your roadmap..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />
        </div>
        <button
          type="submit"
          className="btn-primary relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          Ask AI Pilot
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Today&apos;s Completion
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums tracking-tight">
              {todayPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {completedToday}/{todayTasks.length} tasks
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${todayPct}%` }}
            />
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Monthly Targets
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500">
              <CalendarRange className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums tracking-tight">
              {monthlyAvg}%
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {data.monthly_targets.length} active
            </span>
          </div>
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${monthlyAvg}%` }}
            />
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Total Focus Time
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums tracking-tight">
              {(totalFocusMinutes / 60).toFixed(1)}h
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {data.focus_sessions.length} sessions
            </span>
          </div>
          <p className="mt-3.5 text-xs text-slate-500 dark:text-zinc-400">
            Daily target: {data.profile.daily_focus_hours}h deep work
          </p>
        </div>

        <div className="glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Roadmap Progress
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/12 text-violet-500">
              <Compass className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums tracking-tight">
              {roadmapProgress}%
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {data.goals.length} goals
            </span>
          </div>
          <p
            className={`mt-3.5 text-xs font-medium ${
              overdueCount > 0 ? 'text-rose-500' : 'text-emerald-500'
            }`}
          >
            {overdueCount > 0
              ? `${overdueCount} overdue task(s) need attention`
              : 'All deadlines on track'}
          </p>
        </div>
      </div>

      {/* Main Split: Today's Execution & Monthly Targets */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Today&apos;s Execution
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Completing tasks automatically updates monthly & roadmap progress
              </p>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-indigo-500 hover:text-indigo-400"
            >
              View all →
            </Link>
          </div>

          <div className="space-y-2.5">
            {todayTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300/70 p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:text-zinc-400">
                No tasks scheduled for today yet.{' '}
                <Link href="/tasks" className="font-semibold text-indigo-500 underline">
                  Generate or add tasks
                </Link>
                .
              </div>
            ) : (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white/40 p-3.5 transition hover:border-indigo-500/35 dark:border-white/[0.06] dark:bg-white/[0.02]"
                >
                  <button
                    onClick={() => toggleTask(task.id, !task.completed)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                        task.completed
                          ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/40'
                          : 'border-slate-300 group-hover:border-indigo-400 dark:border-zinc-600'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium transition ${
                          task.completed
                            ? 'text-slate-400 line-through dark:text-zinc-500'
                            : ''
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/60 px-1.5 py-0.5 dark:bg-white/[0.06]">
                          <Clock className="h-3 w-3" /> {task.estimated_minutes}m
                        </span>
                        <span className="rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-indigo-500 dark:text-indigo-300">
                          {task.category}
                        </span>
                        <span className="uppercase tracking-wider">{task.priority}</span>
                      </div>
                    </div>
                  </button>
                  <Link
                    href={`/timer?taskId=${task.id}`}
                    className="shrink-0 rounded-lg bg-indigo-500/12 px-3 py-1.5 text-xs font-semibold text-indigo-500 transition hover:bg-indigo-500 hover:text-white dark:text-indigo-300"
                  >
                    Focus
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight">
                Monthly Targets
              </h2>
              <Link
                href="/monthly-goals"
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-400"
              >
                Manage →
              </Link>
            </div>
            <div className="space-y-3.5">
              {data.monthly_targets.slice(0, 4).map((mt) => (
                <div key={mt.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 truncate font-medium">
                      <Target className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                      <span className="truncate">{mt.title}</span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-slate-500 dark:text-zinc-400">
                      {mt.progress_percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                      style={{ width: `${mt.progress_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold tracking-tight">
                Smart Reminders
              </h2>
              <Link
                href="/notifications"
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-400"
              >
                Open →
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.notifications.slice(0, 3).map((n) => (
                <Link
                  key={n.id}
                  href={n.action_url || '/notifications'}
                  className="block rounded-xl border border-slate-200/70 bg-white/40 p-3 text-xs transition hover:border-indigo-500/35 dark:border-white/[0.06] dark:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <Bell className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span className="truncate">{n.title}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-slate-500 dark:text-zinc-400">
                    {n.message}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
