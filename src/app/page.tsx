'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Bot,
  CalendarClock,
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
import { GlowProgressBar } from '@/components/CosmicUI';

export default function DashboardPage() {
  const { data, toggleTask } = useLifePilot();
  const router = useRouter();
  const [quickPrompt, setQuickPrompt] = useState('');
  const [countdown, setCountdown] = useState({ years: 10, days: 0, hours: 0 });
  const [todayLabel, setTodayLabel] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTodayLabel(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
      const target = new Date('2036-12-31T23:59:59');
      const diffMs = Math.max(0, target.getTime() - now.getTime());
      const totalHours = Math.floor(diffMs / 3600000);
      const totalDays = Math.floor(totalHours / 24);
      const years = Math.floor(totalDays / 365);
      const days = totalDays % 365;
      const hours = totalHours % 24;
      setCountdown({ years, days, hours });
    };
    updateClock();
    const id = setInterval(updateClock, 60000);
    return () => clearInterval(id);
  }, []);

  if (!data) return null;

  const today = new Date().toISOString().split('T')[0];
  const todayTasks = data.daily_tasks.filter((t) => t.due_date === today);
  const pendingTasks = data.daily_tasks.filter((t) => !t.completed);
  const completedMilestones = data.milestones.filter(
    (m) => m.status === 'completed'
  ).length;
  const overallProgress =
    data.goals.length > 0
      ? Math.round(
          data.goals.reduce((acc, g) => acc + g.progress_percent, 0) /
            data.goals.length
        )
      : 0;

  const weeklyCompleted = data.daily_tasks.filter((t) => t.completed).length;
  const weeklyRate =
    data.daily_tasks.length > 0
      ? Math.round((weeklyCompleted / data.daily_tasks.length) * 100)
      : 0;

  const upcomingDeadlines = [...data.daily_tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 4);

  const handleQuickPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    router.push(`/assistant?prompt=${encodeURIComponent(quickPrompt.trim())}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            {todayLabel || 'Today'}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {data.profile.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            {data.roadmap?.vision_statement ||
              'Plan Your Future. Execute Today. Achieve More.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/timer"
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Timer className="h-4 w-4 text-cyan-400" />
            Focus Mode
          </Link>
          <Link
            href="/roadmap"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Compass className="h-4 w-4" />
            Open Roadmap
          </Link>
        </div>
      </div>

      {/* 2036 Countdown + Long-Term Vision Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
              Long-Term Vision
            </span>
            <Link
              href="/vision"
              className="text-xs font-medium text-indigo-400 hover:underline"
            >
              Manage Vision →
            </Link>
          </div>
          <h2 className="mt-2 text-base font-semibold">
            {data.roadmap?.title || '2026–2036 Master Execution Plan'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.goals.slice(0, 4).map((g) => (
              <Link
                key={g.id}
                href="/vision"
                className="rounded-xl border border-slate-200/70 bg-white/40 p-3 transition hover:border-indigo-500/35 dark:border-white/[0.06] dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="truncate">{g.title}</span>
                  <span className="ml-2 shrink-0 tabular-nums text-indigo-400">
                    {g.progress_percent}%
                  </span>
                </div>
                <div className="mt-2">
                  <GlowProgressBar
                    percent={g.progress_percent}
                    color="cosmic"
                    height="h-1.5"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* 2036 Countdown */}
        <div className="neon-card-violet flex flex-col justify-between rounded-2xl p-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
              2036 Horizon Countdown
            </span>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Time remaining to your 2036 target
            </p>
          </div>
          <div className="my-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-black/15 p-3 dark:bg-white/[0.04]">
              <div className="text-2xl font-bold tabular-nums">{countdown.years}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Years
              </div>
            </div>
            <div className="rounded-xl bg-black/15 p-3 dark:bg-white/[0.04]">
              <div className="text-2xl font-bold tabular-nums">{countdown.days}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Days
              </div>
            </div>
            <div className="rounded-xl bg-black/15 p-3 dark:bg-white/[0.04]">
              <div className="text-2xl font-bold tabular-nums">{countdown.hours}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Hours
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            Every daily task compounds toward 2036.
          </div>
        </div>
      </div>

      {/* Quick AI Mentor Bar */}
      <form
        onSubmit={handleQuickPlan}
        className="glass-card flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center"
      >
        <div className="flex flex-1 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
            <Bot className="h-5 w-5" />
          </div>
          <input
            type="text"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            placeholder="Ask AI Mentor to analyze a goal, find skill gaps, or update your roadmap..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />
        </div>
        <button
          type="submit"
          className="btn-primary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          Ask AI Mentor
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Overall Progress</span>
            <Target className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{overallProgress}%</div>
          <div className="mt-2.5">
            <GlowProgressBar percent={overallProgress} color="cosmic" height="h-1.5" />
          </div>
        </div>

        <div className="glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Active Goals</span>
            <Compass className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {data.goals.filter((g) => g.status === 'active').length}
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-zinc-400">
            {completedMilestones}/{data.milestones.length} milestones completed
          </p>
        </div>

        <div className="glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Pending Tasks</span>
            <CheckCircle2 className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {pendingTasks.length}
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-zinc-400">
            {todayTasks.length} scheduled for today
          </p>
        </div>

        <div className="glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Weekly Productivity</span>
            <Flame className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{weeklyRate}%</div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-zinc-400">
            {weeklyCompleted} completed tasks
          </p>
        </div>
      </div>

      {/* Today's Priorities & Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Today&apos;s Priorities</h2>
            <Link
              href="/tasks"
              className="text-xs font-medium text-indigo-400 hover:underline"
            >
              Open Task Manager →
            </Link>
          </div>
          <div className="space-y-2.5">
            {todayTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300/70 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-zinc-400">
                No tasks scheduled for today.{' '}
                <Link href="/tasks" className="text-indigo-400 underline">
                  Add or generate tasks
                </Link>
                .
              </div>
            ) : (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3.5 transition hover:border-indigo-500/30 dark:border-white/[0.06]"
                >
                  <button
                    onClick={() => toggleTask(task.id, !task.completed)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        task.completed
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 dark:border-zinc-600'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'text-slate-400 line-through dark:text-zinc-500'
                            : ''
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {task.estimated_minutes}m
                        </span>
                        <span>• {task.category}</span>
                        <span className="uppercase">• {task.priority}</span>
                      </div>
                    </div>
                  </button>
                  <Link
                    href={`/timer?taskId=${task.id}`}
                    className="btn-secondary shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium"
                  >
                    Focus
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <CalendarClock className="h-4 w-4 text-amber-400" />
              Upcoming Deadlines
            </h2>
            <Link
              href="/calendar"
              className="text-xs font-medium text-indigo-400 hover:underline"
            >
              Calendar →
            </Link>
          </div>
          <div className="space-y-2.5">
            {upcomingDeadlines.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200/70 p-3 text-xs dark:border-white/[0.06]"
              >
                <div className="font-medium">{t.title}</div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                  <span>Due {t.due_date}</span>
                  <span className="uppercase text-amber-400">{t.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
