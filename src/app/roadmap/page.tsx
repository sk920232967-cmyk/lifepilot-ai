'use client';

import React, { useState } from 'react';
import {
  Compass,
  Download,
  GitBranch,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { exportRoadmapToPDF } from '@/lib/pdf-export';
import { MilestoneLevel, Priority } from '@/types/lifepilot';

const LEVEL_OPTIONS: { value: 'all' | MilestoneLevel; label: string }[] = [
  { value: 'all', label: 'All Horizons' },
  { value: '10_year', label: '10-Year Vision' },
  { value: '5_year', label: '5-Year Milestones' },
  { value: 'yearly', label: 'Yearly Targets' },
  { value: 'monthly', label: 'Monthly Targets' },
  { value: 'weekly', label: 'Weekly Targets' },
  { value: 'daily', label: 'Daily Actions' },
];

export default function RoadmapPage() {
  const { data, setDataDirect, updateMilestone, addMilestone, deleteMilestone } =
    useLifePilot();
  const [filter, setFilter] = useState<'all' | MilestoneLevel>('all');
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    level: 'yearly' as MilestoneLevel,
    start_date: new Date().toISOString().split('T')[0],
    deadline: '2027-12-31',
    priority: 'high' as Priority,
    category: 'AI & Engineering',
  });

  if (!data) return null;

  const filtered =
    filter === 'all'
      ? data.milestones
      : data.milestones.filter((m) => m.level === filter);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replaceExisting: true }),
      });
      if (res.ok) {
        const json = await res.json();
        setDataDirect(json.data);
      }
    } finally {
      setRegenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      await exportRoadmapToPDF(data);
    } finally {
      setDownloading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addMilestone(form);
    setForm({ ...form, title: '', description: '' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {data.roadmap?.title || 'My Future Roadmap'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            {data.roadmap?.vision_statement}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-indigo-500" />
            Add Milestone
          </button>
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            AI Refresh
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Generating PDF...' : 'Download My Roadmap'}
          </button>
        </div>
      </div>

      {/* Add Milestone Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-[var(--bg-surface)] p-5 dark:border-white/10 sm:grid-cols-2"
        >
          <input
            type="text"
            required
            placeholder="Milestone title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10"
          />
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value as MilestoneLevel })}
            className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none dark:border-white/10"
          >
            {LEVEL_OPTIONS.filter((l) => l.value !== 'all').map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* AI Strategic Analysis */}
      {data.roadmap?.ai_analysis && (
        <div className="glass-card grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
              Strengths
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-zinc-300">
              {data.roadmap.ai_analysis.strengths.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-500">
              Skill Gaps & Dependencies
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-zinc-300">
              {data.roadmap.ai_analysis.dependencies.map((d, i) => (
                <li key={i} className="flex items-start gap-1">
                  <GitBranch className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" />
                  <span>
                    {d.from} → {d.to}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              AI Suggestions ({data.roadmap.ai_analysis.estimated_weekly_hours}h/wk)
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-zinc-300">
              {data.roadmap.ai_analysis.suggestions.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Horizon Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {LEVEL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === opt.value
                ? 'btn-primary'
                : 'btn-secondary text-slate-600 dark:text-zinc-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Interactive Timeline */}
      <div className="relative space-y-4 pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-500/25">
        {filtered.map((ms) => (
          <div
            key={ms.id}
            className="glass-card-hover relative rounded-2xl p-5"
          >
            <span className="absolute -left-[22px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-500 bg-[var(--bg-canvas)]">
              <Compass className="h-2.5 w-2.5 text-indigo-500" />
            </span>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-indigo-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                    {ms.level.replace('_', ' ')}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {ms.priority}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    {ms.start_date} → {ms.deadline}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold">{ms.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                  {ms.description}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={ms.status}
                  onChange={(e) =>
                    updateMilestone(ms.id, {
                      status: e.target.value as typeof ms.status,
                      progress_percent:
                        e.target.value === 'completed' ? 100 : ms.progress_percent,
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium outline-none dark:border-white/10"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
                <button
                  onClick={() => deleteMilestone(ms.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                  title="Delete milestone"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                  style={{ width: `${ms.progress_percent}%` }}
                />
              </div>
              <span className="w-10 text-right text-xs font-semibold">
                {ms.progress_percent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
