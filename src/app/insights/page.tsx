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
    new Set(
      data.milestones.flatMap((m) => m.required_skills || [m.category])
    )
  );

  const completedTasks = data.daily_tasks.filter((t) => t.completed).length;
  const focusHours = (
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 3600
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Insights</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Skill gap analysis, goal dependency mapping, and execution velocity diagnostics.
          </p>
        </div>
        <Link
          href="/assistant"
          className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Sparkles className="h-4 w-4" />
          Open AI Mentor
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="neon-card-emerald rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Strengths Detected
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-zinc-300">
            {(analysis?.strengths || ['Consistent daily execution']).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="neon-card-amber rounded-2xl p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
            <Zap className="h-3.5 w-3.5" />
            Skill Gaps
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-zinc-300">
            {(analysis?.skill_gaps || ['Define weekly skill checkpoints']).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="neon-card-violet rounded-2xl p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-300">
            <Lightbulb className="h-3.5 w-3.5" />
            Execution Velocity
          </div>
          <div className="mt-3 text-sm font-semibold">
            {completedTasks} tasks completed • {focusHours}h focused
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-zinc-400">
            Recommended weekly deep work: {analysis?.estimated_weekly_hours || 24}h/week
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <GitBranch className="h-4 w-4 text-amber-400" />
            Goal Dependency Analysis
          </h2>
          <div className="mt-4 space-y-3">
            {(analysis?.dependencies || []).map((d, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200/70 p-3.5 text-xs dark:border-white/[0.06]"
              >
                <div className="font-semibold text-indigo-400">
                  {d.from} → {d.to}
                </div>
                <p className="mt-1 text-slate-500 dark:text-zinc-400">{d.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-base font-semibold">Required Skills Matrix</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Aggregated across all active roadmap milestones.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {allSkills.map((sk) => (
              <span
                key={sk}
                className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-400"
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
