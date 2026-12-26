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
      if (res.ok) setDataDirect((await res.json()).data);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Daily Review</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Review finished work, logged focus time, and reschedule missed tasks.
          </p>
        </div>
        <button
          onClick={handleRunReview}
          disabled={running}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium disabled:opacity-50"
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <Sparkles className="h-4 w-4" strokeWidth={1.5} />
          )}
          {running ? 'Running Review...' : 'Run Review & Reschedule'}
        </button>
      </div>

      {!latestReview ? (
        <div className="glass-card border-dashed p-10 text-center">
          <Sparkles
            className="mx-auto h-7 w-7 text-[var(--text-secondary)]"
            strokeWidth={1.5}
          />
          <h2 className="mt-3 text-base font-semibold">No review generated today</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Run today&apos;s review to generate a summary and reschedule unfinished tasks.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="glass-card p-4">
              <div className="text-xs text-[var(--text-secondary)]">Completed</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {latestReview.completed_count}
              </div>
            </div>
            <div className="glass-card p-4">
              <div className="text-xs text-[var(--text-secondary)]">Rescheduled</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {latestReview.rescheduled_tasks.length}
              </div>
            </div>
            <div className="glass-card p-4">
              <div className="text-xs text-[var(--text-secondary)]">Focus Time</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">
                {latestReview.focus_minutes}m
              </div>
            </div>
            <div className="glass-card p-4">
              <div className="text-xs text-[var(--text-secondary)]">Monthly Delta</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-[#2563EB]">
                +{latestReview.monthly_progress_delta}%
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-base font-semibold">
              Daily Report ({latestReview.review_date})
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {latestReview.summary}
            </p>
            <div className="mt-4 space-y-1.5">
              {latestReview.ai_suggestions.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                    strokeWidth={1.5}
                  />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {latestReview.rescheduled_tasks.length > 0 && (
            <div className="glass-card p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <CalendarClock
                  className="h-4 w-4 text-[var(--text-secondary)]"
                  strokeWidth={1.5}
                />
                Rescheduled Tasks
              </h2>
              <div className="mt-4 space-y-3">
                {latestReview.rescheduled_tasks.map((rt) => (
                  <div
                    key={rt.task_id}
                    className="rounded-lg border border-[var(--border-subtle)] p-3.5 text-xs"
                  >
                    <div className="font-semibold">{rt.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-[#2563EB]">
                      <span>{rt.from_date}</span>
                      <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                      <span className="font-semibold">{rt.to_date}</span>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">{rt.reason}</p>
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
