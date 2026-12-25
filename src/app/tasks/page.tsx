'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  ListTodo,
  Plus,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { GlowProgressBar, MiniSparkPill } from '@/components/CosmicUI';
import { Priority } from '@/types/lifepilot';

type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

const PRIORITY_STYLES: Record<Priority, { bar: string; badge: string }> = {
  critical: {
    bar: 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.7)]',
    badge: 'bg-rose-500/15 text-rose-400 border-rose-400/30',
  },
  high: {
    bar: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]',
    badge: 'bg-amber-500/15 text-amber-400 border-amber-400/30',
  },
  medium: {
    bar: 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]',
    badge: 'bg-cyan-500/15 text-cyan-400 border-cyan-400/30',
  },
  low: {
    bar: 'bg-slate-400',
    badge: 'bg-slate-500/15 text-slate-400 border-slate-400/30',
  },
};

export default function DailyTasksPage() {
  const { data, setDataDirect, toggleTask, addTask, deleteTask } = useLifePilot();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [generating, setGenerating] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    title: '',
    description: '',
    estimated_minutes: 45,
    priority: 'high' as Priority,
    due_date: today,
    category: 'AI & Engineering',
    monthly_target_id: '',
  });

  if (!data) return null;

  const counts = {
    all: data.daily_tasks.length,
    pending: data.daily_tasks.filter((t) => !t.completed).length,
    completed: data.daily_tasks.filter((t) => t.completed).length,
    overdue: data.daily_tasks.filter((t) => !t.completed && t.due_date < today).length,
  };

  const filteredTasks = data.daily_tasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    if (filter === 'overdue') return !t.completed && t.due_date < today;
    return true;
  });

  const completionPct =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/daily-tasks', { method: 'POST' });
      if (res.ok) {
        const json = await res.json();
        setDataDirect(json.data);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addTask({
      ...form,
      monthly_target_id: form.monthly_target_id || null,
    });
    setForm({ ...form, title: '', description: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Daily Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Actionable daily execution connected directly to your monthly targets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-cyan-400" />
            Add Task
          </button>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? 'Generating...' : 'AI Convert Monthly Targets'}
          </button>
        </div>
      </div>

      {/* Mini Sparkline Pills */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniSparkPill
          label="Completion Rate"
          value={`${completionPct}%`}
          accent="emerald"
          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Pending Tasks"
          value={counts.pending}
          accent="cyan"
          icon={<ListTodo className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Overdue"
          value={counts.overdue}
          accent="amber"
          icon={<AlertCircle className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Total Tasks"
          value={counts.all}
          accent="violet"
          icon={<Sparkles className="h-3.5 w-3.5" />}
        />
      </div>

      {/* Neon Progress Banner */}
      <div className="neon-card-emerald rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between text-sm">
          <div>
            <span className="font-bold">Daily Execution Progress</span>
            <span className="ml-2 text-xs text-slate-500 dark:text-zinc-400">
              {counts.completed} of {counts.all} tasks completed
            </span>
          </div>
          <span className="text-lg font-bold tabular-nums text-emerald-400">
            {completionPct}%
          </span>
        </div>
        <GlowProgressBar percent={completionPct} color="emerald" />
      </div>

      {/* Add Task Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Task title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none focus:border-cyan-400 dark:border-white/10 sm:col-span-2"
          />
          <input
            type="number"
            min={5}
            max={360}
            value={form.estimated_minutes}
            onChange={(e) =>
              setForm({ ...form, estimated_minutes: Number(e.target.value) })
            }
            placeholder="Minutes"
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none focus:border-cyan-400 dark:border-white/10"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none focus:border-cyan-400 dark:border-white/10 sm:col-span-2"
          />
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <select
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value as Priority })
            }
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={form.monthly_target_id}
            onChange={(e) =>
              setForm({ ...form, monthly_target_id: e.target.value })
            }
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          >
            <option value="">Link to Monthly Target (optional)</option>
            {data.monthly_targets.map((mt) => (
              <option key={mt.id} value={mt.id}>
                {mt.title}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2 sm:col-span-3">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Rounded-Full Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Tasks', count: counts.all },
            { id: 'pending', label: 'Pending', count: counts.pending },
            { id: 'completed', label: 'Completed', count: counts.completed },
            { id: 'overdue', label: 'Overdue', count: counts.overdue },
          ] as { id: TaskFilter; label: string; count: number }[]
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === tab.id
                ? 'pill-active'
                : 'btn-secondary text-slate-600 dark:text-zinc-300'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                filter === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-zinc-300'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="glass-card rounded-2xl border-dashed p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
            No tasks match this filter.
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.due_date < today;
            const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

            return (
              <div
                key={task.id}
                className={`glass-card-hover relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl p-4 pl-5 sm:flex-row sm:items-center ${
                  task.completed ? 'opacity-75' : ''
                }`}
              >
                <span
                  className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${
                    task.completed
                      ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]'
                      : pStyle.bar
                  }`}
                />

                <button
                  onClick={() => toggleTask(task.id, !task.completed)}
                  className="flex min-w-0 flex-1 items-start gap-3.5 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                      task.completed
                        ? 'border-emerald-400 bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                        : 'border-slate-300 hover:border-cyan-400 dark:border-indigo-400/40'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold transition ${
                        task.completed
                          ? 'text-slate-400 line-through dark:text-zinc-500'
                          : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/60 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-white/[0.06] dark:text-zinc-300">
                        <Clock className="h-3 w-3" /> {task.estimated_minutes} min
                      </span>
                      <span className="rounded-full bg-slate-200/60 px-2.5 py-0.5 text-slate-600 dark:bg-white/[0.06] dark:text-zinc-300">
                        Due {task.due_date}
                      </span>
                      <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 font-medium text-cyan-400">
                        {task.category}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${pStyle.badge}`}
                      >
                        {task.priority}
                      </span>
                      {isOverdue && (
                        <span className="rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-400">
                          OVERDUE
                        </span>
                      )}
                      {task.rescheduled_from && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-medium text-amber-400">
                          Rescheduled from {task.rescheduled_from}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Link
                    href={`/timer?taskId=${task.id}`}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                  >
                    <Timer className="h-3.5 w-3.5" />
                    Focus
                  </Link>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
