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
      desc: 'Define at least 3 life goals.',
      unlocked: data.goals.length >= 3,
      progress: `${Math.min(data.goals.length, 3)}/3 goals`,
    },
    {
      title: 'First Execution',
      desc: 'Complete your first daily task.',
      unlocked: completedTasks >= 1,
      progress: `${Math.min(completedTasks, 1)}/1 task`,
    },
    {
      title: 'Deep Work Initiate',
      desc: 'Complete 2 focus timer sessions.',
      unlocked: focusSessions >= 2,
      progress: `${Math.min(focusSessions, 2)}/2 sessions`,
    },
    {
      title: 'Knowledge Builder',
      desc: 'Save 2+ notes in your Knowledge Vault.',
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
          <h1 className="text-2xl font-bold">Achievements</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Milestones unlocked automatically from your real progress.
          </p>
        </div>
        <div className="glass-card px-4 py-2 text-xs font-semibold tabular-nums">
          {unlockedCount} / {badges.length} Unlocked
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((b) => (
          <div
            key={b.title}
            className={`glass-card p-5 ${b.unlocked ? '' : 'opacity-65'}`}
          >
            <div className="flex items-center justify-between">
              <Award
                strokeWidth={1.5}
                className={`h-5 w-5 ${
                  b.unlocked ? 'text-[#2563EB]' : 'text-[var(--text-secondary)]'
                }`}
              />
              {b.unlocked ? (
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                  <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} /> Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  <Lock className="h-3 w-3" strokeWidth={1.5} /> Locked
                </span>
              )}
            </div>
            <h3 className="mt-3 text-base font-semibold">{b.title}</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{b.desc}</p>
            <div className="mt-3 text-xs font-medium text-[var(--text-secondary)]">
              {b.progress}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
