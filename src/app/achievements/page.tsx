'use client';

import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function AchievementsPage() {
  const { data } = useLifePilot();
  if (!data) return null;

  const completedTasks = data.daily_tasks.filter((t) => t.completed).length;
  const focusSessions = data.focus_sessions.length;
  const completedMilestones = data.milestones.filter(
    (m) => m.status === 'completed'
  ).length;
  const notesCount = (data.vault_notes || []).length;
  const habitsCount = (data.habits || []).length;

  const badges = [
    {
      title: 'Vision Architect',
      desc: 'Define at least 3 long-term or short-term life goals.',
      unlocked: data.goals.length >= 3,
      progress: `${Math.min(data.goals.length, 3)}/3 goals`,
    },
    {
      title: 'First Execution',
      desc: 'Complete your first daily task toward your roadmap.',
      unlocked: completedTasks >= 1,
      progress: `${Math.min(completedTasks, 1)}/1 task`,
    },
    {
      title: 'Deep Work Initiate',
      desc: 'Complete 2 focused Pomodoro or custom sessions.',
      unlocked: focusSessions >= 2,
      progress: `${Math.min(focusSessions, 2)}/2 sessions`,
    },
    {
      title: 'Knowledge Builder',
      desc: 'Save 2+ notes or playbooks in your Knowledge Vault.',
      unlocked: notesCount >= 2,
      progress: `${Math.min(notesCount, 2)}/2 notes`,
    },
    {
      title: 'Habit Consistency',
      desc: 'Track 3+ active daily habits.',
      unlocked: habitsCount >= 3,
      progress: `${Math.min(habitsCount, 3)}/3 habits`,
    },
    {
      title: 'Milestone Finisher',
      desc: 'Complete your first roadmap milestone.',
      unlocked: completedMilestones >= 1,
      progress: `${Math.min(completedMilestones, 1)}/1 milestone`,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Achievements</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Real execution milestones unlocked automatically by your progress.
          </p>
        </div>
        <div className="glass-card rounded-xl px-4 py-2 text-xs font-semibold">
          {unlockedCount} / {badges.length} Unlocked
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((b) => (
          <div
            key={b.title}
            className={`rounded-2xl p-5 ${
              b.unlocked ? 'neon-card-emerald' : 'glass-card opacity-70'
            }`}
          >
            <div className="flex items-center justify-between">
              <Award
                className={`h-6 w-6 ${
                  b.unlocked ? 'text-emerald-400' : 'text-slate-400'
                }`}
              />
              {b.unlocked ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-400">
                  <Lock className="h-3 w-3" /> Locked
                </span>
              )}
            </div>
            <h3 className="mt-3 text-base font-semibold">{b.title}</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">{b.desc}</p>
            <div className="mt-3 text-[11px] font-semibold text-indigo-400">
              {b.progress}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
