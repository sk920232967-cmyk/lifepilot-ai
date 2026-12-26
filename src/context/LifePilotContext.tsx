'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DailyTask,
  FocusSession,
  Goal,
  Habit,
  LifePilotData,
  MonthlyTarget,
  Profile,
  RoadmapMilestone,
  VaultNote,
} from '@/types/lifepilot';

interface AuthState {
  userId: string;
  email: string | null;
  isSupabaseAuthenticated: boolean;
}

interface LifePilotContextValue {
  data: LifePilotData | null;
  auth: AuthState | null;
  loading: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  setTheme: (mode: 'light' | 'dark' | 'system') => Promise<void>;
  refresh: () => Promise<void>;
  setDataDirect: (next: LifePilotData) => void;
  toggleTask: (taskId: string, completed: boolean) => Promise<void>;
  addTask: (task: Partial<DailyTask>) => Promise<void>;
  updateTask: (id: string, updates: Partial<DailyTask>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addMonthlyTarget: (target: Partial<MonthlyTarget>) => Promise<void>;
  updateMonthlyTarget: (id: string, updates: Partial<MonthlyTarget>) => Promise<void>;
  deleteMonthlyTarget: (id: string) => Promise<void>;
  updateMilestone: (id: string, updates: Partial<RoadmapMilestone>) => Promise<void>;
  addMilestone: (ms: Partial<RoadmapMilestone>) => Promise<void>;
  deleteMilestone: (id: string) => Promise<void>;
  logFocusSession: (session: Partial<FocusSession>) => Promise<void>;
  markNotificationRead: (id: string, read?: boolean) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  createNotification: (payload: {
    type?: string;
    title: string;
    message: string;
    action_url?: string;
  }) => Promise<void>;
  deleteNotification: (id?: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  addGoal: (goal: Partial<Goal>) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  addHabit: (habit: Partial<Habit>) => Promise<void>;
  toggleHabitDate: (id: string, date: string) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  addVaultNote: (note: Partial<VaultNote>) => Promise<void>;
  updateVaultNote: (id: string, updates: Partial<VaultNote>) => Promise<void>;
  deleteVaultNote: (id: string) => Promise<void>;
  requestBrowserNotifications: () => Promise<NotificationPermission | 'unsupported'>;
  sendBrowserNotification: (title: string, body: string, url?: string) => Promise<void>;
}

const LifePilotContext = createContext<LifePilotContextValue | undefined>(undefined);

function resolveTheme(pref: 'light' | 'dark' | 'system'): 'light' | 'dark' {
  if (pref === 'system' && typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return pref === 'light' ? 'light' : 'dark';
}

export function LifePilotProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<LifePilotData | null>(null);
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>('dark');

  const applyThemeClass = useCallback((resolved: 'light' | 'dark') => {
    setThemeState(resolved);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', resolved === 'dark');
    }
  }, []);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load workspace data');
      const json = await res.json();
      setData(json.data);
      setAuth(json.auth);
      applyThemeClass(resolveTheme(json.data?.profile?.theme_preference || 'dark'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }, [applyThemeClass]);

  useEffect(() => {
    let active = true;
    fetch('/api/state', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load workspace data');
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        setData(json.data);
        setAuth(json.auth);
        applyThemeClass(resolveTheme(json.data?.profile?.theme_preference || 'dark'));
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unexpected error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyThemeClass]);

  // Register Service Worker for background notifications
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration errors in unsupported contexts
      });
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<Profile>) => {
      const res = await fetch('/api/state', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: updates }),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
        if (updates.theme_preference) {
          applyThemeClass(resolveTheme(updates.theme_preference));
        }
      }
    },
    [applyThemeClass]
  );

  const setTheme = useCallback(
    async (mode: 'light' | 'dark' | 'system') => {
      applyThemeClass(resolveTheme(mode));
      await updateProfile({ theme_preference: mode });
    },
    [applyThemeClass, updateProfile]
  );

  const toggleTask = useCallback(async (taskId: string, completed: boolean) => {
    const res = await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId, completed }),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const addTask = useCallback(async (task: Partial<DailyTask>) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const updateTask = useCallback(async (id: string, updates: Partial<DailyTask>) => {
    const res = await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    const res = await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const addMonthlyTarget = useCallback(async (target: Partial<MonthlyTarget>) => {
    const res = await fetch('/api/monthly-targets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(target),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const updateMonthlyTarget = useCallback(
    async (id: string, updates: Partial<MonthlyTarget>) => {
      const res = await fetch('/api/monthly-targets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    },
    []
  );

  const deleteMonthlyTarget = useCallback(async (id: string) => {
    const res = await fetch(`/api/monthly-targets?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const updateMilestone = useCallback(
    async (id: string, updates: Partial<RoadmapMilestone>) => {
      const res = await fetch('/api/milestones', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    },
    []
  );

  const addMilestone = useCallback(async (ms: Partial<RoadmapMilestone>) => {
    const res = await fetch('/api/milestones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ms),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const deleteMilestone = useCallback(async (id: string) => {
    const res = await fetch(`/api/milestones?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const logFocusSession = useCallback(async (session: Partial<FocusSession>) => {
    const res = await fetch('/api/focus-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const markNotificationRead = useCallback(async (id: string, read = true) => {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, read }),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const res = await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_all_read' }),
    });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const createNotification = useCallback(
    async (payload: {
      type?: string;
      title: string;
      message: string;
      action_url?: string;
    }) => {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    },
    []
  );

  const deleteNotification = useCallback(async (id?: string) => {
    const url = id
      ? `/api/notifications?id=${encodeURIComponent(id)}`
      : '/api/notifications';
    const res = await fetch(url, { method: 'DELETE' });
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
    }
  }, []);

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await updateProfile({ browser_notifications_enabled: true });
    }
    return perm;
  }, [updateProfile]);

  const sendBrowserNotification = useCallback(
    async (title: string, body: string, url = '/tasks') => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification(title, {
            body,
            icon: '/favicon.ico',
            tag: 'lifepilot-alert',
            data: { url },
          });
          return;
        }
      } catch {
        // Fallback to direct Notification
      }

      new Notification(title, { body });
    },
    []
  );

  const addGoal = useCallback(async (goal: Partial<Goal>) => {
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goal),
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const updateGoal = useCallback(async (id: string, updates: Partial<Goal>) => {
    const res = await fetch('/api/goals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    const res = await fetch(`/api/goals?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const addHabit = useCallback(async (habit: Partial<Habit>) => {
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(habit),
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const toggleHabitDate = useCallback(async (id: string, date: string) => {
    const res = await fetch('/api/habits', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, toggleDate: date }),
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const deleteHabit = useCallback(async (id: string) => {
    const res = await fetch(`/api/habits?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const addVaultNote = useCallback(async (note: Partial<VaultNote>) => {
    const res = await fetch('/api/vault', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  const updateVaultNote = useCallback(
    async (id: string, updates: Partial<VaultNote>) => {
      const res = await fetch('/api/vault', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      if (res.ok) setData((await res.json()).data);
    },
    []
  );

  const deleteVaultNote = useCallback(async (id: string) => {
    const res = await fetch(`/api/vault?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) setData((await res.json()).data);
  }, []);

  return (
    <LifePilotContext.Provider
      value={{
        data,
        auth,
        loading,
        error,
        theme,
        setTheme,
        refresh,
        setDataDirect: setData,
        toggleTask,
        addTask,
        updateTask,
        deleteTask,
        addMonthlyTarget,
        updateMonthlyTarget,
        deleteMonthlyTarget,
        updateMilestone,
        addMilestone,
        deleteMilestone,
        logFocusSession,
        markNotificationRead,
        markAllNotificationsRead,
        createNotification,
        deleteNotification,
        updateProfile,
        addGoal,
        updateGoal,
        deleteGoal,
        addHabit,
        toggleHabitDate,
        deleteHabit,
        addVaultNote,
        updateVaultNote,
        deleteVaultNote,
        requestBrowserNotifications,
        sendBrowserNotification,
      }}
    >
      {children}
    </LifePilotContext.Provider>
  );
}

export function useLifePilot() {
  const ctx = useContext(LifePilotContext);
  if (!ctx) {
    throw new Error('useLifePilot must be used inside LifePilotProvider');
  }
  return ctx;
}
