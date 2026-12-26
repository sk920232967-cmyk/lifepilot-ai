'use client';

import React from 'react';
import Link from 'next/link';
import { GitBranch, Lightbulb, Sparkles, Zap } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function AIInsightsPage() {
  const { data } = useLifePilot();
  if (!data) return null;

  const analysis = data.roadmap?.ai_analysis;
  const allSkills = Array.from(
    new Set(data.milestones.flatMap((m) => m.required_skills || [m.category]))
  );

  const completedTasks = data.daily_tasks.filter((t) => t.completed).length;
  const focusHours = (
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 3600
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">AI Insights</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Skill gaps, goal dependencies, and execution pace.
          </p>
        </div>
        <Link
          href="/assistant"
          className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.5} />
          Open AI Mentor
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-card p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Strengths
          </div>
          <ul className="mt-3 space-y-2 text-xs text-[var(--text-primary)]">
            {(analysis?.strengths || ['Consistent daily execution']).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            <Zap className="h-3.5 w-3.5" strokeWidth={1.5} />
            Skill Gaps
          </div>
          <ul className="mt-3 space-y-2 text-xs text-[var(--text-primary)]">
            {(analysis?.skill_gaps || ['Define weekly skill checkpoints']).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.5} />
            Execution Pace
          </div>
          <div className="mt-3 text-sm font-semibold">
            {completedTasks} tasks completed • {focusHours}h focused
          </div>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Target weekly deep work: {analysis?.estimated_weekly_hours || 24}h/week
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <GitBranch className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
            Goal Dependencies
          </h2>
          <div className="mt-4 space-y-3">
            {(analysis?.dependencies || []).map((d, i) => (
              <div
                key={i}
                className="rounded-lg border border-[var(--border-subtle)] p-3.5 text-xs"
              >
                <div className="font-semibold text-[#2563EB]">
                  {d.from} → {d.to}
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">{d.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-5">
          <h2 className="text-base font-semibold">Required Skills</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Skills aggregated across your active roadmap milestones.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {allSkills.map((sk) => (
              <span
                key={sk}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
