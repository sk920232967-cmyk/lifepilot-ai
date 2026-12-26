'use client';

import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLifePilot } from '@/context/LifePilotContext';

export default function AnalyticsPage() {
  const { data } = useLifePilot();

  if (!data) return null;

  const today = new Date().toISOString().split('T')[0];
  const totalGoals = data.goals.length;
  const completedGoals = data.goals.filter((g) => g.status === 'completed').length;
  const pendingTasks = data.daily_tasks.filter((t) => !t.completed).length;

  const todayTasks = data.daily_tasks.filter((t) => t.due_date === today);
  const todayCompletion =
    todayTasks.length > 0
      ? Math.round(
          (todayTasks.filter((t) => t.completed).length / todayTasks.length) * 100
        )
      : 0;

  const totalFocusHours = (
    data.focus_sessions.reduce((acc, s) => acc + s.actual_seconds, 0) / 3600
  ).toFixed(1);

  const roadmapCompletion =
    data.milestones.length > 0
      ? Math.round(
          data.milestones.reduce((acc, m) => acc + m.progress_percent, 0) /
            data.milestones.length
        )
      : 0;

  const completedDates = new Set(
    data.daily_tasks
      .filter((t) => t.completed && t.completed_at)
      .map((t) => t.completed_at!.split('T')[0])
  );
  const streak = Math.max(completedDates.size, data.focus_sessions.length > 0 ? 1 : 0);

  const habitChecks = (data.habits || []).reduce(
    (sum, h) => sum + h.completed_dates.length,
    0
  );
  const habitTarget = Math.max(1, (data.habits || []).length * 7);
  const habitConsistency = Math.min(100, Math.round((habitChecks / habitTarget) * 100));
  const completedMilestones = data.milestones.filter(
    (m) => m.status === 'completed'
  ).length;

  const weeklyData = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayTasks = data.daily_tasks.filter((t) => t.due_date === dateStr);
    const done = dayTasks.filter((t) => t.completed).length;
    return {
      day: label,
      completed: done,
      total: dayTasks.length,
    };
  });

  const monthlyData = data.monthly_targets.map((mt, i) => ({
    name: `T${i + 1}`,
    title: mt.title,
    progress: mt.progress_percent,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Progress across goals, tasks, habits, and focus hours.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Total Goals', value: totalGoals },
          { label: 'Completed Goals', value: completedGoals },
          { label: 'Pending Tasks', value: pendingTasks },
          { label: "Today's Rate", value: `${todayCompletion}%` },
          { label: 'Focus Hours', value: `${totalFocusHours}h` },
          { label: 'Current Streak', value: `${streak}d` },
          { label: 'Roadmap Progress', value: `${roadmapCompletion}%` },
          { label: 'Habit Consistency', value: `${habitConsistency}%` },
          {
            label: 'Milestones Done',
            value: `${completedMilestones}/${data.milestones.length}`,
          },
          { label: 'Monthly Targets', value: `${data.monthly_targets.length}` },
        ].map((item) => (
          <div key={item.label} className="glass-card p-4">
            <div className="text-xs text-[var(--text-secondary)]">{item.label}</div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Weekly Performance</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.15)" />
                <XAxis dataKey="day" stroke="#A1A1AA" fontSize={12} />
                <YAxis stroke="#A1A1AA" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111113',
                    border: '1px solid #27272A',
                    borderRadius: '8px',
                    color: '#FAFAFA',
                  }}
                />
                <Bar dataKey="completed" name="Completed" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" name="Scheduled" fill="#3F3F46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5">
          <h2 className="mb-4 text-sm font-semibold">Monthly Targets Progress (%)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(161,161,170,0.15)" />
                <XAxis dataKey="name" stroke="#A1A1AA" fontSize={12} />
                <YAxis stroke="#A1A1AA" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111113',
                    border: '1px solid #27272A',
                    borderRadius: '8px',
                    color: '#FAFAFA',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="progress"
                  name="Progress %"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.14}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
