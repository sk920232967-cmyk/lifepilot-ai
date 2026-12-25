-- LifePilot AI — Complete PostgreSQL / Supabase Schema
-- Run this in your Supabase SQL Editor to enable cloud authentication and persistence.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Suraj',
  daily_focus_hours numeric(4,1) not null default 4.0,
  morning_reminder_time text not null default '08:00',
  theme_preference text not null default 'system' check (theme_preference in ('light', 'dark', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null default 'Career',
  horizon text not null default 'long_term' check (horizon in ('short_term', 'long_term')),
  target_date date,
  current_skill_level text not null default 'Beginner',
  priority text not null default 'high' check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Roadmaps
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  vision_statement text not null default '',
  horizon_years integer not null default 10,
  ai_analysis jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Roadmap Milestones
create table if not exists public.roadmap_milestones (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  level text not null check (level in ('10_year', '5_year', 'yearly', 'monthly', 'weekly', 'daily')),
  title text not null,
  description text not null default '',
  category text not null default 'General',
  start_date date,
  deadline date,
  priority text not null default 'high' check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  dependencies jsonb not null default '[]'::jsonb,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Monthly Targets
create table if not exists public.monthly_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  milestone_id uuid references public.roadmap_milestones(id) on delete set null,
  month_key text not null, -- Format: YYYY-MM
  title text not null,
  description text not null default '',
  category text not null default 'General',
  priority text not null default 'high' check (priority in ('low', 'medium', 'high', 'critical')),
  deadline date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Daily Tasks
create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  monthly_target_id uuid references public.monthly_targets(id) on delete set null,
  title text not null,
  description text not null default '',
  estimated_minutes integer not null default 30,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  due_date date not null default current_date,
  deadline timestamptz,
  category text not null default 'General',
  completed boolean not null default false,
  completed_at timestamptz,
  rescheduled_from date,
  reschedule_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Focus Sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.daily_tasks(id) on delete set null,
  task_title text,
  mode text not null check (mode in ('pomodoro', 'custom', 'short_break', 'long_break')),
  duration_minutes integer not null,
  actual_seconds integer not null default 0,
  completed boolean not null default true,
  started_at timestamptz not null default now(),
  ended_at timestamptz not null default now()
);

-- 8. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('morning_reminder', 'deadline', 'overdue', 'progress', 'monthly', 'system')),
  title text not null,
  message text not null,
  read boolean not null default false,
  action_url text,
  scheduled_for timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 9. Daily Reviews
create table if not exists public.daily_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_date date not null,
  completed_count integer not null default 0,
  incomplete_count integer not null default 0,
  focus_minutes integer not null default 0,
  monthly_progress_delta numeric(5,2) not null default 0,
  summary text not null,
  ai_suggestions jsonb not null default '[]'::jsonb,
  rescheduled_tasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, review_date)
);

-- 10. AI Conversations
create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  extracted_goals jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_milestones enable row level security;
alter table public.monthly_targets enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.notifications enable row level security;
alter table public.daily_reviews enable row level security;
alter table public.ai_conversations enable row level security;

-- RLS Policies
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own goals" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own roadmaps" on public.roadmaps for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own milestones" on public.roadmap_milestones for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own monthly_targets" on public.monthly_targets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own daily_tasks" on public.daily_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own focus_sessions" on public.focus_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own daily_reviews" on public.daily_reviews for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own ai_conversations" on public.ai_conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Suraj'))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helpful indexes
create index if not exists idx_goals_user on public.goals(user_id);
create index if not exists idx_milestones_roadmap on public.roadmap_milestones(roadmap_id, level);
create index if not exists idx_monthly_targets_month on public.monthly_targets(user_id, month_key);
create index if not exists idx_daily_tasks_date on public.daily_tasks(user_id, due_date);
create index if not exists idx_focus_sessions_user on public.focus_sessions(user_id, started_at);
create index if not exists idx_notifications_user on public.notifications(user_id, read);
