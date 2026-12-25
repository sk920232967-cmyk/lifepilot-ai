'use client';

import React, { useState } from 'react';
import { CalendarRange, Edit3, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { MonthlyTarget, Priority } from '@/types/lifepilot';

export default function MonthlyGoalsPage() {
  const {
    data,
    setDataDirect,
    addMonthlyTarget,
    updateMonthlyTarget,
    deleteMonthlyTarget,
  } = useLifePilot();

  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [generating, setGenerating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({
    title: '',
    description: '',
    category: 'AI & Engineering',
    priority: 'high' as Priority,
    deadline: `${defaultMonth}-28`,
  });

  if (!data) return null;

  const targets = data.monthly_targets.filter(
    (mt) => mt.month_key === selectedMonth
  );

  const handleAIGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/monthly-targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month_key: selectedMonth }),
      });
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
    if (!newForm.title.trim()) return;
    await addMonthlyTarget({
      ...newForm,
      month_key: selectedMonth,
    });
    setNewForm({ ...newForm, title: '', description: '' });
    setShowNew(false);
  };

  const startEdit = (mt: MonthlyTarget) => {
    setEditingId(mt.id);
    setEditTitle(mt.title);
    setEditDeadline(mt.deadline);
  };

  const saveEdit = async (id: string) => {
    await updateMonthlyTarget(id, { title: editTitle, deadline: editDeadline });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Monthly Goals</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Connected to your long-term roadmap and broken down into daily tasks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium outline-none dark:border-white/10"
          />
          <button
            onClick={() => setShowNew(!showNew)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-indigo-500" />
            Add Target
          </button>
          <button
            onClick={handleAIGenerate}
            disabled={generating}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? 'Analyzing Roadmap...' : 'AI Generate Month Plan'}
          </button>
        </div>
      </div>

      {showNew && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-[var(--bg-surface)] p-5 dark:border-white/10 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Monthly target title"
            value={newForm.title}
            onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <input
            type="date"
            value={newForm.deadline}
            onChange={(e) => setNewForm({ ...newForm, deadline: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
          />
          <input
            type="text"
            placeholder="Description"
            value={newForm.description}
            onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
          <select
            value={newForm.priority}
            onChange={(e) =>
              setNewForm({ ...newForm, priority: e.target.value as Priority })
            }
            className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <div className="flex justify-end gap-2 sm:col-span-3">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="rounded-xl px-4 py-2 text-xs text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Target
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {targets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:text-zinc-400 md:col-span-2">
            No monthly targets for {selectedMonth}. Click &ldquo;AI Generate Month Plan&rdquo; or add one manually.
          </div>
        ) : (
          targets.map((mt) => (
            <div
              key={mt.id}
              className="glass-card-hover rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
                    <CalendarRange className="h-3.5 w-3.5" />
                    {mt.category} • {mt.priority}
                  </div>
                  {editingId === mt.id ? (
                    <div className="mt-2 space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-indigo-500 bg-transparent px-2.5 py-1.5 text-sm outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={editDeadline}
                          onChange={(e) => setEditDeadline(e.target.value)}
                          className="rounded-lg border border-slate-200 bg-transparent px-2.5 py-1 text-xs dark:border-white/10"
                        />
                        <button
                          onClick={() => saveEdit(mt.id)}
                          className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="mt-1.5 text-base font-semibold">{mt.title}</h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                        {mt.description}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(mt)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800"
                    title="Edit or reschedule"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteMonthlyTarget(mt.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                    title="Delete target"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <span>Deadline: {mt.deadline}</span>
                <span className="font-semibold text-indigo-500">
                  {mt.progress_percent}% complete
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{ width: `${mt.progress_percent}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
