'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Target, User } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function ProfilePage() {
  const { data, auth } = useLifePilot();
  if (!data) return null;

  const focusHours = (
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 3600
  ).toFixed(1);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="glass-card flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-lg font-bold text-[var(--text-primary)]">
            {data.profile.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold">{data.profile.full_name}</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {auth?.isSupabaseAuthenticated
                ? auth.email
                : 'Local Workspace Account'}
            </p>
          </div>
        </div>
        <Link
          href="/settings"
          className="btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
        >
          Edit Profile
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Active Goals</div>
          <div className="mt-1 text-2xl font-bold">{data.goals.length}</div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Milestones</div>
          <div className="mt-1 text-2xl font-bold">{data.milestones.length}</div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Focus Hours</div>
          <div className="mt-1 text-2xl font-bold">{focusHours}h</div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Vault Notes</div>
          <div className="mt-1 text-2xl font-bold">
            {(data.vault_notes || []).length}
          </div>
        </div>
      </div>

      <div className="glass-card space-y-3 rounded-2xl p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Compass className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
          2036 Vision
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
          {data.roadmap?.vision_statement}
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs text-slate-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5" /> Daily Focus Budget:{' '}
            {data.profile.daily_focus_hours}h
          </span>
          <span className="inline-flex items-center gap-1">
            <Target className="h-3.5 w-3.5" /> Morning Reminder:{' '}
            {data.profile.morning_reminder_time}
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />{' '}
            {auth?.isSupabaseAuthenticated ? 'Supabase Synced' : 'Local Mode'}
          </span>
        </div>
      </div>
    </div>
  );
}
