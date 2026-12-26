'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function SettingsPage() {
  const { data, auth, updateProfile, setTheme, refresh } = useLifePilot();
  const [fullNameOverride, setFullNameOverride] = useState<string | null>(null);
  const [focusHoursOverride, setFocusHoursOverride] = useState<number | null>(null);
  const [reminderTimeOverride, setReminderTimeOverride] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openai'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; provider: string }>({
    configured: false,
    provider: 'builtin',
  });
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const fullName = fullNameOverride ?? data?.profile.full_name ?? '';
  const focusHours = focusHoursOverride ?? data?.profile.daily_focus_hours ?? 4;
  const reminderTime = reminderTimeOverride ?? data?.profile.morning_reminder_time ?? '08:00';

  useEffect(() => {
    fetch('/api/settings/ai-key')
      .then((r) => r.json())
      .then((j) => setAiStatus(j))
      .catch(() => {});
  }, []);

  if (!data) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName,
      daily_focus_hours: focusHours,
      morning_reminder_time: reminderTime,
    });
    setSavedMsg('Profile preferences saved.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleSaveAIKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/settings/ai-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey, provider: aiProvider }),
    });
    if (res.ok) {
      const json = await res.json();
      setAiStatus(json);
      setApiKey('');
      setSavedMsg('AI key stored securely in server-side httpOnly cookie.');
      setTimeout(() => setSavedMsg(null), 3000);
    }
  };

  const handleResetWorkspace = async () => {
    await fetch('/api/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset', full_name: fullName }),
    });
    await refresh();
    setSavedMsg('Workspace reset to default template.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Manage your profile, theme, server-side AI keys, and Supabase account.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-500">
          {savedMsg}
        </div>
      )}

      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="glass-card space-y-4 rounded-2xl p-6"
      >
        <h2 className="text-base font-semibold">Profile & Schedule</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-500 dark:text-zinc-400">
              Your Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullNameOverride(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500 dark:text-zinc-400">
              Daily Focus Hours
            </label>
            <input
              type="number"
              min={1}
              max={16}
              step={0.5}
              value={focusHours}
              onChange={(e) => setFocusHoursOverride(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500 dark:text-zinc-400">
              Morning Reminder
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTimeOverride(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-zinc-400">Theme:</span>
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize ${
                  data.profile.theme_preference === t
                    ? 'pill-active'
                    : 'btn-secondary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
            Save Profile
          </button>
        </div>
      </form>

      {/* AI Key Configuration */}
      <form
        onSubmit={handleSaveAIKey}
        className="glass-card space-y-4 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <KeyRound className="h-4 w-4 text-indigo-500" />
            AI Provider Configuration
          </h2>
          <span className="rounded-lg bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-500">
            Active: {aiStatus.provider}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Optional: Connect your Gemini or OpenAI API key. Keys are stored strictly in a server-side httpOnly cookie and are never exposed in frontend code.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value as 'gemini' | 'openai')}
            className="rounded-xl border border-slate-200 bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none dark:border-white/10"
          >
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste API key (leave blank to clear)"
            className="rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/10 sm:col-span-2"
          />
        </div>
        <button
          type="submit"
          className="btn-primary px-4 py-2 text-xs font-medium"
        >
          Save Server-Side Key
        </button>
      </form>

      {/* Supabase Account & Data */}
      <div className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Supabase Cloud Account
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {auth?.isSupabaseAuthenticated
              ? `Signed in as ${auth.email}`
              : 'Currently using Local Workspace persistence. Sign in to sync with Supabase.'}
          </p>
        </div>
        <div className="flex gap-2">
          {!auth?.isSupabaseAuthenticated && (
            <Link
              href="/auth"
              className="btn-primary px-4 py-2 text-xs font-medium"
            >
              Sign In / Sign Up
            </Link>
          )}
          <button
            onClick={handleResetWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3.5 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
