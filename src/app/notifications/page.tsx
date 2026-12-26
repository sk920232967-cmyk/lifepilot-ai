'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Clock, Trash2 } from 'lucide-react';
import { useLifePilot } from '@/context/LifePilotContext';

export default function NotificationsPage() {
  const {
    data,
    markNotificationRead,
    markAllNotificationsRead,
    createNotification,
    deleteNotification,
    requestBrowserNotifications,
    sendBrowserNotification,
  } = useLifePilot();

  const [permStatus, setPermStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  if (!data) return null;

  const handleEnableBrowser = async () => {
    const perm = await requestBrowserNotifications();
    setPermStatus(perm);
  };

  const handleSendMorningReminder = async () => {
    const name = data.profile.full_name || 'Suraj';
    const title = `Hey ${name}! Your today's target is ready.`;
    const message =
      "1. Complete 2 JavaScript lessons.\n2. Practice English for 30 minutes.\n3. Work on your AI project.\n\nLet's complete today's goals!";
    await createNotification({
      type: 'morning_reminder',
      title,
      message,
      action_url: '/tasks',
    });
    await sendBrowserNotification(title, message, '/tasks');
  };

  const handleScheduleBackground = async () => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      reg.active?.postMessage({
        type: 'SCHEDULE_REMINDER',
        title: `Hey ${data.profile.full_name}! Scheduled Focus Reminder`,
        body: 'Your LifePilot AI background reminder fired on schedule.',
        delayMs: 5000,
        url: '/tasks',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Notification Center
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Morning reminders, overdue alerts, and Service Worker background notifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleEnableBrowser}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Bell className="h-4 w-4" strokeWidth={1.5} />
            Browser Alerts: {permStatus}
          </button>
          <button
            onClick={handleSendMorningReminder}
            className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            Send Morning Alert
          </button>
          <button
            onClick={handleScheduleBackground}
            className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
          >
            <Clock className="h-4 w-4" strokeWidth={1.5} />
            Schedule 5s Alert
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          {data.notifications.filter((n) => !n.read).length} unread notifications
        </span>
        <div className="flex gap-3">
          <button
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
          <button
            onClick={() => deleteNotification()}
            className="text-xs font-medium text-rose-500 hover:underline"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:text-zinc-400">
            All caught up! No notifications.
          </div>
        ) : (
          data.notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border p-4 transition-colors duration-150 ease-out ${
                n.read
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-70'
                  : 'border-[#2563EB]/40 bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium uppercase text-[var(--text-secondary)]">
                      {n.type.replace('_', ' ')}
                    </span>
                    <h3 className="text-sm font-semibold">{n.title}</h3>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-xs text-[var(--text-secondary)]">
                    {n.message}
                  </p>
                  {n.action_url && (
                    <Link
                      href={n.action_url}
                      className="mt-2 inline-block text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Open
                    </Link>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!n.read && (
                    <button
                      onClick={() => markNotificationRead(n.id, true)}
                      className="btn-primary px-2.5 py-1 text-[11px] font-medium"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotification(n.id)}
                    className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
