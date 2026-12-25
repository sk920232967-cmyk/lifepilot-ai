'use client';

import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Download,
  GitBranch,
  Plus,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { exportRoadmapToPDF } from '@/lib/pdf-export';
import { GlowProgressBar, MiniSparkPill } from '@/components/CosmicUI';
import { MilestoneLevel, Priority, RoadmapMilestone } from '@/types/lifepilot';

const LEVEL_OPTIONS: { value: 'all' | MilestoneLevel; label: string }[] = [
  { value: 'all', label: 'All Horizons' },
  { value: '10_year', label: 'Level 1: 10-Year Vision' },
  { value: '5_year', label: 'Level 2: 5-Year Milestones' },
  { value: 'yearly', label: 'Level 3: Yearly Goals' },
  { value: 'monthly', label: 'Level 4: Monthly Targets' },
  { value: 'weekly', label: 'Level 5: Weekly Targets' },
  { value: 'daily', label: 'Level 6: Daily Actions' },
];

export default function RoadmapPage() {
  const { data, setDataDirect, updateMilestone, addMilestone, deleteMilestone } =
    useLifePilot();
  const [filter, setFilter] = useState<'all' | MilestoneLevel>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    level: 'yearly' as MilestoneLevel,
    start_date: new Date().toISOString().split('T')[0],
    deadline: '2027-12-31',
    priority: 'high' as Priority,
    category: 'AI & Engineering',
    required_skills: '',
    notes: '',
  });

  if (!data) return null;

  const filtered =
    filter === 'all'
      ? data.milestones
      : data.milestones.filter((m) => m.level === filter);

  const avgProgress =
    data.milestones.length > 0
      ? Math.round(
          data.milestones.reduce((acc, m) => acc + m.progress_percent, 0) /
            data.milestones.length
        )
      : 0;

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replaceExisting: true }),
      });
      if (res.ok) setDataDirect((await res.json()).data);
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
    await addMilestone({
      ...form,
      required_skills: form.required_skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      subtasks: [],
      ai_recommendations: ['Break this milestone into weekly deliverables.'],
    });
    setForm({
      ...form,
      title: '',
      description: '',
      required_skills: '',
      notes: '',
    });
    setShowAdd(false);
  };

  const toggleSubtask = async (ms: RoadmapMilestone, subtaskId: string) => {
    const subtasks = (ms.subtasks || []).map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    const done = subtasks.filter((s) => s.completed).length;
    const progress =
      subtasks.length > 0 ? Math.round((done / subtasks.length) * 100) : ms.progress_percent;
    await updateMilestone(ms.id, {
      subtasks,
      progress_percent: progress,
      status: progress >= 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending',
    });
  };

  const addSubtask = async (ms: RoadmapMilestone) => {
    if (!newSubtaskTitle.trim()) return;
    const subtasks = [
      ...(ms.subtasks || []),
      { id: `st-${Date.now()}`, title: newSubtaskTitle.trim(), completed: false },
    ];
    await updateMilestone(ms.id, { subtasks });
    setNewSubtaskTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {data.roadmap?.title || 'My Future Roadmap'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
            {data.roadmap?.vision_statement}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-indigo-400" />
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

      {/* Mini Sparkline Stat Pills */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MiniSparkPill
          label="Milestones Progress"
          value={`${avgProgress}%`}
          accent="emerald"
          icon={<Compass className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Active Milestones"
          value={data.milestones.length}
          accent="amber"
          icon={<Target className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Weekly Focus"
          value={`${data.roadmap?.ai_analysis?.estimated_weekly_hours || 24}h`}
          accent="violet"
          icon={<Clock className="h-3.5 w-3.5" />}
        />
        <MiniSparkPill
          label="Vision Horizon"
          value={`${data.roadmap?.horizon_years || 10} Years`}
          accent="cyan"
          icon={<Sparkles className="h-3.5 w-3.5" />}
        />
      </div>

      {/* Add Milestone Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="glass-card grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-2"
        >
          <input
            type="text"
            required
            placeholder="Milestone title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10"
          />
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value as MilestoneLevel })}
            className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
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
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10"
          />
          <input
            type="text"
            placeholder="Required skills (comma-separated, e.g. Python, PyTorch)"
            value={form.required_skills}
            onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-500"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* Horizon Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {LEVEL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === opt.value
                ? 'pill-active'
                : 'btn-secondary text-slate-600 dark:text-zinc-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Expandable Vertical Timeline */}
      <div className="relative space-y-4 pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-[2px] before:bg-indigo-500/25">
        {filtered.map((ms) => {
          const isExpanded = expandedId === ms.id;
          return (
            <div key={ms.id} className="glass-card relative rounded-2xl p-5">
              <span className="absolute -left-[22px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-400 bg-[var(--bg-canvas)]">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              </span>

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      {ms.level.replace('_', ' ')}
                    </span>
                    <span className="rounded-full bg-rose-500/12 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-400">
                      {ms.priority}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      {ms.start_date} → {ms.deadline}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold tracking-tight">
                    {ms.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                    {ms.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={ms.status}
                    onChange={(e) =>
                      updateMilestone(ms.id, {
                        status: e.target.value as typeof ms.status,
                        progress_percent:
                          e.target.value === 'completed' ? 100 : ms.progress_percent,
                      })
                    }
                    className="rounded-lg border border-slate-200/80 bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium outline-none dark:border-white/10"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : ms.id)}
                    className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                  >
                    {isExpanded ? 'Collapse' : 'Details'}
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteMilestone(ms.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                    title="Delete milestone"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="flex-1">
                  <GlowProgressBar percent={ms.progress_percent} color="cosmic" />
                </div>
                <span className="w-10 text-right text-xs font-bold tabular-nums text-indigo-400">
                  {ms.progress_percent}%
                </span>
              </div>

              {/* Expandable Details Panel */}
              {isExpanded && (
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200/70 pt-4 dark:border-white/[0.08] md:grid-cols-2">
                  {/* Required Skills & Dependencies */}
                  <div className="space-y-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Required Skills
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {(ms.required_skills && ms.required_skills.length > 0
                          ? ms.required_skills
                          : ['Core Execution', ms.category]
                        ).map((sk) => (
                          <span
                            key={sk}
                            className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-400"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Dependencies
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                        {ms.dependencies && ms.dependencies.length > 0 ? (
                          <span className="inline-flex items-center gap-1">
                            <GitBranch className="h-3.5 w-3.5 text-amber-400" />
                            Depends on: {ms.dependencies.join(', ')}
                          </span>
                        ) : (
                          'No blocking dependencies'
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        AI Recommendations
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-slate-500 dark:text-zinc-400">
                        {(ms.ai_recommendations && ms.ai_recommendations.length > 0
                          ? ms.ai_recommendations
                          : ['Break into weekly measurable deliverables.']
                        ).map((rec, i) => (
                          <li key={i}>• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Subtasks & Notes */}
                  <div className="space-y-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Subtasks
                      </div>
                      <div className="mt-1.5 space-y-1.5">
                        {(ms.subtasks || []).map((st) => (
                          <button
                            key={st.id}
                            onClick={() => toggleSubtask(ms, st.id)}
                            className="flex w-full items-center gap-2 rounded-lg border border-slate-200/70 px-2.5 py-1.5 text-left text-xs dark:border-white/[0.06]"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                st.completed
                                  ? 'border-emerald-500 bg-emerald-500 text-white'
                                  : 'border-slate-400'
                              }`}
                            >
                              {st.completed && <Check className="h-3 w-3" />}
                            </span>
                            <span className={st.completed ? 'line-through opacity-60' : ''}>
                              {st.title}
                            </span>
                          </button>
                        ))}
                        <div className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={newSubtaskTitle}
                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            placeholder="Add subtask..."
                            className="flex-1 rounded-lg border border-slate-200/80 bg-transparent px-2.5 py-1 text-xs outline-none dark:border-white/10"
                          />
                          <button
                            type="button"
                            onClick={() => addSubtask(ms)}
                            className="btn-secondary rounded-lg px-2.5 py-1 text-xs font-semibold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Notes
                      </div>
                      <textarea
                        rows={2}
                        defaultValue={ms.notes || ''}
                        onBlur={(e) =>
                          updateMilestone(ms.id, { notes: e.target.value })
                        }
                        placeholder="Add strategic notes for this milestone..."
                        className="mt-1 w-full rounded-lg border border-slate-200/80 bg-transparent p-2 text-xs outline-none focus:border-indigo-500 dark:border-white/10"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
