'use client';

import React, { useState } from 'react';
import { Plus, Target, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { GlowProgressBar } from '@/components/CosmicUI';
import { Priority } from '@/types/lifepilot';

export default function LongTermVisionPage() {
  const { data, addGoal, updateGoal, deleteGoal } = useLifePilot();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Career',
    horizon: 'long_term' as 'short_term' | 'long_term',
    target_date: '2036-12-31',
    current_skill_level: 'Intermediate',
    priority: 'high' as Priority,
  });

  if (!data) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addGoal(form);
    setForm({ ...form, title: '', description: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Long-Term Vision</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Your core 1-year to 10-year life objectives driving every roadmap milestone.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          Add Life Goal
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-2"
        >
          <input
            type="text"
            required
            placeholder="Goal title (e.g. Achieve Financial Independence)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <select
            value={form.horizon}
            onChange={(e) =>
              setForm({
                ...form,
                horizon: e.target.value as 'short_term' | 'long_term',
              })
            }
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="long_term">Long-Term (5–10 Years)</option>
            <option value="short_term">Short-Term (1–2 Years)</option>
          </select>
          <input
            type="date"
            value={form.target_date}
            onChange={(e) => setForm({ ...form, target_date: e.target.value })}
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
          <textarea
            placeholder="Why this matters and what success looks like..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl px-4 py-2 text-xs text-slate-500"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
              Save Goal
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.goals.map((g) => (
          <div key={g.id} className="glass-card-hover rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                <Target className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{g.category}</span>
                <span>•</span>
                <span>{g.horizon === 'long_term' ? 'Long-Term' : 'Short-Term'}</span>
              </div>
                <h3 className="mt-1.5 text-base font-semibold">{g.title}</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                  {g.description}
                </p>
              </div>
              <button
                onClick={() => deleteGoal(g.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
              <span>Target: {g.target_date || '2036-12-31'}</span>
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {g.progress_percent}%
              </span>
            </div>
            <div className="mt-2">
              <GlowProgressBar percent={g.progress_percent} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={g.progress_percent}
                onChange={(e) =>
                  updateGoal(g.id, {
                    progress_percent: Number(e.target.value),
                    status: Number(e.target.value) >= 100 ? 'completed' : 'active',
                  })
                }
                className="w-full accent-[#2563EB]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
