'use client';

import React from 'react';

export function GlowProgressBar({
  percent,
  height = 'h-1.5',
}: {
  percent: number;
  color?: 'cosmic' | 'emerald' | 'amber' | 'violet';
  height?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      className={`relative ${height} w-full overflow-hidden rounded-[4px] bg-[var(--bg-subtle)]`}
    >
      <div
        className="h-full rounded-[4px] bg-[#2563EB] transition-[width] duration-150 ease-out"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function MiniSparkPill({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  accent?: 'emerald' | 'amber' | 'violet' | 'cyan';
  icon?: React.ReactNode;
}) {
  return (
    <div className="glass-card flex items-center gap-3 rounded-lg p-3.5">
      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <div className="truncate text-xs text-[var(--text-secondary)]">{label}</div>
        <div className="text-base font-semibold tabular-nums text-[var(--text-primary)]">
          {value}
        </div>
      </div>
    </div>
  );
}
