'use client';

import React, { useState } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function DailyReviewPage() {
  const { data, setDataDirect } = useLifePilot();
  const [running, setRunning] = useState(false);

  if (!data) return null;

  const latestReview = data.daily_reviews[0] || null;

  const handleRunReview = async () => {
    setRunning(true);
    try {
      const res = await fetch('/api/ai/daily-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applyReschedule: true }),
      });
      if (res.ok) {
        const json = await res.json();
        setDataDirect(json.data);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Daily Review</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Analyze completed work, focus time, and intelligently reschedule missed tasks without duplication.
          </p>
        </div>
        <button
          onClick={handleRunReview}
          disabled={running}
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {running ? 'Analyzing Day...' : 'Run AI Daily Review & Smart Reschedule'}
        </button>
      </div>

      {!latestReview ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-white/10">
          <Sparkles className="mx-auto h-8 w-8 text-indigo-500" />
          <h2 className="mt-3 text-base font-semibold">No Daily Review Generated Yet</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Click &ldquo;Run AI Daily Review & Smart Reschedule&rdquo; to generate today&apos;s report and automatically reschedule incomplete or overdue tasks.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="glass-card-hover rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Completed</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-emerald-500">
                {latestReview.completed_count}
              </div>
            </div>
            <div className="glass-card-hover rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Rescheduled</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-amber-500">
                {latestReview.rescheduled_tasks.length}
              </div>
            </div>
            <div className="glass-card-hover rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Focus Time</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {latestReview.focus_minutes}m
              </div>
            </div>
            <div className="glass-card-hover rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-zinc-400">Monthly Delta</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-indigo-500">
                +{latestReview.monthly_progress_delta}%
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold">
              Daily Report ({latestReview.review_date})
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
              {latestReview.summary}
            </p>
            <div className="mt-4 space-y-1.5">
              {latestReview.ai_suggestions.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs text-slate-500 dark:text-zinc-400"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {latestReview.rescheduled_tasks.length > 0 && (
            <div className="glass-card rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <CalendarClock className="h-4 w-4 text-amber-500" />
                Intelligently Rescheduled Tasks (No Duplicates)
              </h2>
              <div className="mt-4 space-y-3">
                {latestReview.rescheduled_tasks.map((rt) => (
                  <div
                    key={rt.task_id}
                    className="rounded-xl border border-slate-200/70 p-3.5 text-xs dark:border-white/10"
                  >
                    <div className="font-semibold">{rt.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-amber-500">
                      <span>{rt.from_date}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span className="font-semibold">{rt.to_date}</span>
                    </div>
                    <p className="mt-1 text-slate-500 dark:text-zinc-400">
                      {rt.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
