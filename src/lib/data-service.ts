import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getUserStore, saveUserStore } from '@/lib/server-store';
import { recalculateHierarchyProgress } from '@/lib/progress';
import { LifePilotData } from '@/types/lifepilot';

export async function getActiveUserContext(): Promise<{
  userId: string;
  email: string | null;
  fullName: string;
  isSupabaseAuthenticated: boolean;
}> {
  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const fullName =
          (user.user_metadata?.full_name as string) ||
          user.email?.split('@')[0] ||
          'Suraj';
        return {
          userId: user.id,
          email: user.email ?? null,
          fullName,
          isSupabaseAuthenticated: true,
        };
      }
    }
  } catch {
    // Fallback to local workspace user
  }

  return {
    userId: 'local-default',
    email: null,
    fullName: 'Suraj',
    isSupabaseAuthenticated: false,
  };
}

export async function loadLifePilotData(): Promise<{
  data: LifePilotData;
  auth: {
    userId: string;
    email: string | null;
    isSupabaseAuthenticated: boolean;
  };
}> {
  const ctx = await getActiveUserContext();
  const data = getUserStore(ctx.userId, ctx.fullName);

  // If authenticated with Supabase, try hydrating profile name if tables exist
  if (ctx.isSupabaseAuthenticated) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('full_name, daily_focus_hours, morning_reminder_time, theme_preference')
          .eq('id', ctx.userId)
          .maybeSingle();

        if (profileRow) {
          data.profile = {
            ...data.profile,
            full_name: profileRow.full_name || data.profile.full_name,
            daily_focus_hours: Number(profileRow.daily_focus_hours) || data.profile.daily_focus_hours,
            morning_reminder_time:
              profileRow.morning_reminder_time || data.profile.morning_reminder_time,
            theme_preference:
              (profileRow.theme_preference as LifePilotData['profile']['theme_preference']) ||
              data.profile.theme_preference,
          };
        }
      }
    } catch {
      // Tables may not be migrated yet; local store remains authoritative fallback
    }
  }

  return {
    data,
    auth: {
      userId: ctx.userId,
      email: ctx.email,
      isSupabaseAuthenticated: ctx.isSupabaseAuthenticated,
    },
  };
}

export async function mutateLifePilotData(
  updater: (current: LifePilotData) => LifePilotData,
  recalculate = true
): Promise<LifePilotData> {
  const ctx = await getActiveUserContext();
  const current = getUserStore(ctx.userId, ctx.fullName);
  let next = updater(current);
  if (recalculate) {
    next = recalculateHierarchyProgress(next);
  }
  saveUserStore(ctx.userId, next);

  // Best-effort sync of profile to Supabase if authenticated & migrated
  if (ctx.isSupabaseAuthenticated) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        await supabase.from('profiles').upsert({
          id: ctx.userId,
          full_name: next.profile.full_name,
          daily_focus_hours: next.profile.daily_focus_hours,
          morning_reminder_time: next.profile.morning_reminder_time,
          theme_preference: next.profile.theme_preference,
          updated_at: new Date().toISOString(),
        });
      }
    } catch {
      // Ignore if schema.sql hasn't been executed on Supabase yet
    }
  }

  return next;
}
