'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function SmartCalendarPage() {
  const { data, addTask, toggleTask } = useLifePilot();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [newTitle, setNewTitle] = useState('');

  if (!data) return null;

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (string | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const day = String(i + 1).padStart(2, '0');
      const m = String(month + 1).padStart(2, '0');
      return `${year}-${m}-${day}`;
    }),
  ];

  const selectedTasks = data.daily_tasks.filter((t) => t.due_date === selectedDate);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addTask({
      title: newTitle.trim(),
      due_date: selectedDate,
      priority: 'medium',
      estimated_minutes: 45,
      category: 'Scheduled',
    });
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Smart Calendar</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Schedule tasks and inspect deadlines across the month.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="btn-secondary rounded-xl p-2"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-semibold">
            {cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="btn-secondary rounded-xl p-2"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((dateStr, idx) => {
              if (!dateStr) return <div key={`empty-${idx}`} className="h-20" />;
              const dayTasks = data.daily_tasks.filter((t) => t.due_date === dateStr);
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex h-20 flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors duration-150 ease-out ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#2563EB]/10'
                      : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="text-xs font-semibold">
                    {Number(dateStr.split('-')[2])}
                  </span>
                  {dayTasks.length > 0 && (
                    <span className="rounded-[4px] bg-[#2563EB]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                      {dayTasks.length} task{dayTasks.length > 1 ? 's' : ''}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-base font-semibold">Schedule for {selectedDate}</h2>
          <form onSubmit={handleQuickAdd} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add task on this date..."
              className="flex-1 rounded-xl border border-slate-200/80 bg-transparent px-3 py-1.5 text-xs outline-none dark:border-white/10"
            />
            <button type="submit" className="btn-primary rounded-xl p-2">
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 space-y-2.5">
            {selectedTasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                No tasks scheduled on this date.
              </p>
            ) : (
              selectedTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleTask(t.id, !t.completed)}
                  className="block w-full rounded-xl border border-slate-200/70 p-3 text-left text-xs dark:border-white/[0.06]"
                >
                  <div className={`font-semibold ${t.completed ? 'line-through opacity-50' : ''}`}>
                    {t.title}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {t.estimated_minutes}m • {t.priority.toUpperCase()}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
