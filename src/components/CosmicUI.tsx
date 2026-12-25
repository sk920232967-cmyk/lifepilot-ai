'use client';

import React from 'react';

export function GlowProgressBar({
  percent,
  color = 'cosmic',
  height = 'h-2',
}: {
  percent: number;
  color?: 'cosmic' | 'emerald' | 'amber' | 'violet';
  height?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));

  const gradients = {
    cosmic: 'from-cyan-400 via-indigo-400 to-violet-400',
    emerald: 'from-emerald-400 via-teal-400 to-cyan-400',
    amber: 'from-amber-400 via-orange-400 to-yellow-300',
    violet: 'from-violet-500 via-fuchsia-400 to-indigo-400',
  };

  const orbColors = {
    cosmic: 'bg-violet-300 shadow-[0_0_12px_3px_rgba(167,139,250,0.9)]',
    emerald: 'bg-teal-300 shadow-[0_0_12px_3px_rgba(45,212,191,0.9)]',
    amber: 'bg-amber-300 shadow-[0_0_12px_3px_rgba(251,191,36,0.9)]',
    violet: 'bg-fuchsia-300 shadow-[0_0_12px_3px_rgba(232,121,249,0.9)]',
  };

  return (
    <div
      className={`relative ${height} w-full rounded-full bg-slate-200/70 dark:bg-white/[0.07]`}
    >
      <div
        className={`relative h-full rounded-full bg-gradient-to-r ${gradients[color]} transition-all duration-500`}
        style={{ width: `${clamped}%` }}
      >
        {clamped > 2 && (
          <span
            className={`absolute -right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-white/90 ${orbColors[color]}`}
          />
        )}
      </div>
    </div>
  );
}

export function MiniSparkPill({
  label,
  value,
  accent = 'emerald',
  icon,
}: {
  label: string;
  value: string | number;
  accent?: 'emerald' | 'amber' | 'violet' | 'cyan';
  icon?: React.ReactNode;
}) {
  const strokeMap = {
    emerald: '#34d399',
    amber: '#fbbf24',
    violet: '#a78bfa',
    cyan: '#22d3ee',
  };

  const iconBgMap = {
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    violet: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  };

  return (
    <div className="glass-card flex items-center gap-3 rounded-xl px-3.5 py-2">
      {icon && (
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${iconBgMap[accent]}`}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <div className="truncate text-[10px] font-medium text-slate-500 dark:text-zinc-400">
          {label}
        </div>
        <div className="text-sm font-bold tabular-nums">{value}</div>
      </div>
      <svg className="ml-auto h-5 w-11 shrink-0" viewBox="0 0 44 20" fill="none">
        <path
          d="M2 16 C 10 15, 14 7, 22 10 C 30 13, 34 4, 42 3"
          stroke={strokeMap[accent]}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
