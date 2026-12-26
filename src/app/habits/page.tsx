'use client';

import React, { useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function HabitTrackerPage() {
  const { data, addHabit, toggleHabitDate, deleteHabit } = useLifePilot();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Engineering');

  if (!data) return null;

  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    return {
      date: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
    };
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addHabit({ title: title.trim(), category, target_days_per_week: 6 });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Habit Tracker</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Build daily consistency across your core engineering, communication, and health habits.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="glass-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New daily habit (e.g. 30m English Speaking)"
          className="flex-1 rounded-xl border border-slate-200/80 bg-transparent px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-white/10"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-[var(--bg-elevated)] px-3.5 py-2 text-sm outline-none dark:border-white/10"
        >
          <option value="Engineering">Engineering</option>
          <option value="Communication">Communication</option>
          <option value="Health">Health</option>
          <option value="Finance">Finance</option>
        </select>
        <button
          type="submit"
          className="btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Habit
        </button>
      </form>

      <div className="glass-card overflow-x-auto rounded-2xl p-5">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/70 text-xs text-slate-500 dark:border-white/[0.08] dark:text-zinc-400">
              <th className="pb-3 font-semibold">Habit</th>
              {days.map((d) => (
                <th key={d.date} className="pb-3 text-center font-semibold">
                  <div>{d.label}</div>
                  <div className="text-[10px] opacity-70">{d.dayNum}</div>
                </th>
              ))}
              <th className="pb-3 text-right font-semibold">7d Rate</th>
              <th className="pb-3 text-right font-semibold" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
            {(data.habits || []).map((habit) => {
              const weekCount = days.filter((d) =>
                habit.completed_dates.includes(d.date)
              ).length;
              const pct = Math.round((weekCount / 7) * 100);

              return (
                <tr key={habit.id}>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2 font-medium">
                      <Flame className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                      <span>{habit.title}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                      {habit.category}
                    </div>
                  </td>
                  {days.map((d) => {
                    const done = habit.completed_dates.includes(d.date);
                    return (
                      <td key={d.date} className="py-3.5 text-center">
                        <button
                          onClick={() => toggleHabitDate(habit.id, d.date)}
                          className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-colors duration-150 ease-out ${
                            done
                              ? 'border-[#2563EB] bg-[#2563EB] text-white'
                              : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {done && <Check className="h-4 w-4" strokeWidth={2} />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3.5 text-right text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                    {pct}%
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
