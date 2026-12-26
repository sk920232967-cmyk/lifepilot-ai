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
      if (res.ok) setDataDirect((await res.json()).data);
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Daily Tasks
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage daily work connected to your monthly targets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Add Task
          </button>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.5} />
            {generating ? 'Generating...' : 'Generate from Monthly Goals'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniSparkPill
          label="Completion Rate"
          value={`${completionPct}%`}
          icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />}
        />
        <MiniSparkPill
          label="Pending"
          value={counts.pending}
          icon={<ListTodo className="h-4 w-4" strokeWidth={1.5} />}
        />
        <MiniSparkPill
          label="Overdue"
          value={counts.overdue}
          icon={<AlertCircle className="h-4 w-4" strokeWidth={1.5} />}
        />
        <MiniSparkPill
          label="Total Tasks"
          value={counts.all}
          icon={<Clock className="h-4 w-4" strokeWidth={1.5} />}
        />
      </div>

      <div className="glass-card p-5">
        <div className="mb-2.5 flex items-center justify-between text-sm">
          <div>
            <span className="font-semibold">Daily Progress</span>
            <span className="ml-2 text-xs text-[var(--text-secondary)]">
              {counts.completed} of {counts.all} completed
            </span>
          </div>
          <span className="font-semibold tabular-nums">{completionPct}%</span>
        </div>
        <GlowProgressBar percent={completionPct} />
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-card grid grid-cols-1 gap-3 p-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Task title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-3.5 py-2 text-sm outline-none focus:border-[#2563EB] sm:col-span-2"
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
            className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-3.5 py-2 text-sm outline-none focus:border-[#2563EB]"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-3.5 py-2 text-sm outline-none focus:border-[#2563EB] sm:col-span-2"
          />
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            className="rounded-lg border border-[var(--border-subtle)] bg-transparent px-3.5 py-2 text-sm outline-none"
          />
          <select
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value as Priority })
            }
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm outline-none"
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
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm outline-none sm:col-span-2"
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
              className="btn-secondary px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary px-4 py-2 text-xs font-medium">
              Save Task
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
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
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
              filter === tab.id
                ? 'pill-active'
                : 'btn-secondary text-[var(--text-secondary)]'
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[11px] tabular-nums opacity-80">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="glass-card border-dashed p-10 text-center text-sm text-[var(--text-secondary)]">
            No tasks match this filter.
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isOverdue = !task.completed && task.due_date < today;
            return (
              <div
                key={task.id}
                className={`glass-card-hover flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                  task.completed ? 'opacity-70' : ''
                }`}
              >
                <button
                  onClick={() => toggleTask(task.id, !task.completed)}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150 ease-out ${
                      task.completed
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[var(--border-strong)]'
                    }`}
                  >
                    {task.completed && <Check className="h-3 w-3" strokeWidth={2} />}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        task.completed
                          ? 'text-[var(--text-secondary)] line-through'
                          : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5">
                        <Clock className="h-3 w-3" strokeWidth={1.5} />{' '}
                        {task.estimated_minutes} min
                      </span>
                      <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5">
                        Due {task.due_date}
                      </span>
                      <span className="rounded-lg border border-[var(--border-subtle)] px-2 py-0.5">
                        {task.category}
                      </span>
                      <span className="uppercase">{task.priority}</span>
                      {isOverdue && (
                        <span className="rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-500">
                          OVERDUE
                        </span>
                      )}
                      {task.rescheduled_from && (
                        <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-500">
                          Rescheduled from {task.rescheduled_from}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Link
                    href={`/timer?taskId=${task.id}`}
                    className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <Timer className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Focus
                  </Link>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors duration-150 ease-out hover:bg-[var(--bg-subtle)] hover:text-red-500"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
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
