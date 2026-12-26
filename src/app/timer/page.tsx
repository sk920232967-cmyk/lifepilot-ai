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
      'Focus session complete',
      task
        ? `Completed ${mins} min on "${task.title}".`
        : `Completed ${mins}-minute ${mode.replace('_', ' ')} session.`,
      '/timer'
    );
  }, [
    customMinutes,
    data?.daily_tasks,
    logFocusSession,
    mode,
    selectedTaskId,
    sendBrowserNotification,
  ]);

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
        <h1 className="text-2xl font-bold">Focus Mode</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Timed work sessions linked directly to your tasks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card flex flex-col items-center p-6 lg:col-span-2">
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
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ease-out ${
                  mode === m.id
                    ? 'pill-active'
                    : 'btn-secondary text-[var(--text-secondary)]'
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
                className="w-20 rounded-lg border border-[var(--border-subtle)] bg-transparent px-2.5 py-1 text-center outline-none"
              />
            </div>
          )}

          {/* Crisp Circular Timer */}
          <div className="relative my-8 flex items-center justify-center">
            <svg className="h-64 w-64 -rotate-90 transform" viewBox="0 0 260 260">
              <circle
                cx="130"
                cy="130"
                r={radius}
                stroke="var(--border-subtle)"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                stroke="#2563EB"
                strokeWidth="8"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-150 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-5xl font-bold tracking-tight tabular-nums">
                {minsDisplay}:{secsDisplay}
              </span>
              <span className="mt-2 max-w-[180px] truncate text-xs text-[var(--text-secondary)]">
                {currentTask ? currentTask.title : 'No task selected'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {!running ? (
              <button
                onClick={handleStart}
                className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium"
              >
                <Play className="h-4 w-4" strokeWidth={1.5} />
                Start
              </button>
            ) : paused ? (
              <button
                onClick={handleResume}
                className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium"
              >
                <Play className="h-4 w-4" strokeWidth={1.5} />
                Resume
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="btn-secondary inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium"
              >
                <Pause className="h-4 w-4" strokeWidth={1.5} />
                Pause
              </button>
            )}
            <button
              onClick={handleReset}
              className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Reset
            </button>
          </div>

          <div className="mt-6 w-full max-w-md">
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Link to a Daily Task
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none"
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

        <div className="space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Completed Sessions</span>
              <Timer className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div className="mt-2 text-3xl font-bold tabular-nums">
              {data.focus_sessions.length}
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Total: {(totalFocusMins / 60).toFixed(1)} hours ({totalFocusMins} min)
            </p>
          </div>

          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold">Recent Sessions</h2>
            <div className="mt-3 space-y-2.5">
              {data.focus_sessions.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      {s.task_title || 'General Focus'}
                    </div>
                    <div className="text-[11px] uppercase text-[var(--text-secondary)]">
                      {s.mode.replace('_', ' ')} • {s.duration_minutes}m
                    </div>
                  </div>
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#2563EB]"
                    strokeWidth={1.5}
                  />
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
    <Suspense fallback={<div className="p-6 text-sm">Loading Focus Mode...</div>}>
      <TimerContent />
    </Suspense>
  );
}
