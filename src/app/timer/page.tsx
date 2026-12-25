'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';
import { TimerMode } from '@/types/lifepilot';

const MODE_MINUTES: Record<TimerMode, number> = {
  pomodoro: 25,
  short_break: 5,
  long_break: 15,
  custom: 45,
};

function TimerContent() {
  const { data, logFocusSession, sendBrowserNotification } = useLifePilot();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [customMinutes, setCustomMinutes] = useState(45);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const startedAtRef = useRef<string | null>(null);

  useEffect(() => {
    const qTask = searchParams.get('taskId');
    if (qTask) setSelectedTaskId(qTask);
  }, [searchParams]);

  const totalSeconds =
    (mode === 'custom' ? customMinutes : MODE_MINUTES[mode]) * 60;

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setPaused(false);
    endTimeRef.current = null;
    setMode(nextMode);
    const mins = nextMode === 'custom' ? customMinutes : MODE_MINUTES[nextMode];
    setSecondsLeft(mins * 60);
  };

  const handleComplete = useCallback(async () => {
    setRunning(false);
    setPaused(false);
    endTimeRef.current = null;
    const mins = mode === 'custom' ? customMinutes : MODE_MINUTES[mode];
    const task = data?.daily_tasks.find((t) => t.id === selectedTaskId);

    await logFocusSession({
      task_id: task?.id || null,
      task_title: task?.title || null,
      mode,
      duration_minutes: mins,
      actual_seconds: mins * 60,
      completed: true,
      started_at: startedAtRef.current || new Date().toISOString(),
      ended_at: new Date().toISOString(),
    });

    await sendBrowserNotification(
      'Focus Session Complete!',
      task
        ? `Great work on "${task.title}" (${mins} min).`
        : `${mins}-minute ${mode.replace('_', ' ')} session completed!`,
      '/timer'
    );
  }, [customMinutes, data?.daily_tasks, logFocusSession, mode, selectedTaskId, sendBrowserNotification]);

  useEffect(() => {
    if (!running || paused) return;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const id = setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        handleComplete();
      }
    }, 250);

    return () => clearInterval(id);
  }, [running, paused, secondsLeft, handleComplete]);

  const handleStart = () => {
    startedAtRef.current = new Date().toISOString();
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
    setPaused(false);
  };

  const handlePause = () => {
    setPaused(true);
    endTimeRef.current = null;
  };

  const handleResume = () => {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setPaused(false);
  };

  const handleReset = () => {
    setRunning(false);
    setPaused(false);
    endTimeRef.current = null;
    setSecondsLeft(totalSeconds);
  };

  if (!data) return null;

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');
  const progress =
    totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const totalFocusMins = Math.round(
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 60
  );
  const currentTask = data.daily_tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Focus Timer</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Deep-work Pomodoro & custom timer linked directly to your tasks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Timer Card */}
        <div className="glass-card flex flex-col items-center rounded-2xl p-6 lg:col-span-2">
          {/* Mode Switcher */}
          <div className="flex flex-wrap justify-center gap-2">
            {(
              [
                { id: 'pomodoro', label: 'Pomodoro (25m)' },
                { id: 'short_break', label: 'Short Break (5m)' },
                { id: 'long_break', label: 'Long Break (15m)' },
                { id: 'custom', label: 'Custom' },
              ] as { id: TimerMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => switchMode(m.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  mode === m.id
                    ? 'pill-active'
                    : 'btn-secondary text-slate-600 dark:text-zinc-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {mode === 'custom' && !running && (
            <div className="mt-4 flex items-center gap-2 text-xs">
              <label>Minutes:</label>
              <input
                type="number"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setCustomMinutes(val);
                  setSecondsLeft(val * 60);
                }}
                className="w-20 rounded-lg border border-slate-200 bg-transparent px-2.5 py-1 text-center outline-none dark:border-white/10"
              />
            </div>
          )}

          {/* Animated SVG Circular Timer */}
          <div className="relative my-8 flex items-center justify-center">
            <svg className="h-64 w-64 -rotate-90 transform" viewBox="0 0 260 260">
              <circle
                cx="130"
                cy="130"
                r={radius}
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-slate-200 dark:text-zinc-800"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                stroke="url(#timerGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-5xl font-bold tracking-tight">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="mt-2 max-w-[180px] truncate text-xs text-slate-500 dark:text-zinc-400">
                {currentTask ? currentTask.title : 'No task attached'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!running ? (
              <button
                onClick={handleStart}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                <Play className="h-4 w-4" />
                Start
              </button>
            ) : paused ? (
              <button
                onClick={handleResume}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <Play className="h-4 w-4" />
                Resume
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-400"
              >
                <Pause className="h-4 w-4" />
                Pause
              </button>
            )}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold transition hover:bg-slate-100 dark:border-white/10 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          {/* Task Selector */}
          <div className="mt-6 w-full max-w-md">
            <label className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-zinc-400">
              Associate with a Daily Task
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none dark:border-white/10"
            >
              <option value="">General Focus Session</option>
              {data.daily_tasks
                .filter((t) => !t.completed)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.estimated_minutes}m)
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Stats & Session Log */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
              <span>Completed Sessions</span>
              <Timer className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="mt-2 text-3xl font-bold">
              {data.focus_sessions.length}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Total Focus Time: {(totalFocusMins / 60).toFixed(1)} hours ({totalFocusMins} min)
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h2 className="text-sm font-semibold">Recent Focus Sessions</h2>
            <div className="mt-3 space-y-2.5">
              {data.focus_sessions.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 p-2.5 text-xs dark:border-white/10"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      {s.task_title || 'General Focus'}
                    </div>
                    <div className="text-[11px] uppercase text-slate-400">
                      {s.mode.replace('_', ' ')} • {s.duration_minutes}m
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TimerPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading Focus Timer...</div>}>
      <TimerContent />
    </Suspense>
  );
}
