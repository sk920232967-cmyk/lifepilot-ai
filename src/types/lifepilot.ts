export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type MilestoneLevel = '10_year' | '5_year' | 'yearly' | 'monthly' | 'weekly' | 'daily';
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed';
export type TimerMode = 'pomodoro' | 'custom' | 'short_break' | 'long_break';
export type NotificationType =
  | 'morning_reminder'
  | 'deadline'
  | 'overdue'
  | 'progress'
  | 'monthly'
  | 'system';

export interface Profile {
  id: string;
  full_name: string;
  daily_focus_hours: number;
  morning_reminder_time: string;
  theme_preference: 'light' | 'dark' | 'system';
  browser_notifications_enabled: boolean;
  ai_provider: 'auto' | 'gemini' | 'openai' | 'builtin';
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  horizon: 'short_term' | 'long_term';
  target_date: string;
  current_skill_level: string;
  priority: Priority;
  status: 'active' | 'completed' | 'paused';
  progress_percent: number;
  created_at: string;
}

export interface RoadmapAnalysis {
  strengths: string[];
  skill_gaps: string[];
  dependencies: { from: string; to: string; reason: string }[];
  suggestions: string[];
  estimated_weekly_hours: number;
  horizon_years: number;
}

export interface Roadmap {
  id: string;
  title: string;
  vision_statement: string;
  horizon_years: number;
  ai_analysis: RoadmapAnalysis;
  created_at: string;
  updated_at: string;
}

export interface MilestoneSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapMilestone {
  id: string;
  roadmap_id: string;
  goal_id?: string | null;
  level: MilestoneLevel;
  title: string;
  description: string;
  category: string;
  start_date: string;
  deadline: string;
  priority: Priority;
  status: MilestoneStatus;
  progress_percent: number;
  dependencies: string[];
  required_skills?: string[];
  subtasks?: MilestoneSubtask[];
  notes?: string;
  ai_recommendations?: string[];
  order_index: number;
}

export interface MonthlyTarget {
  id: string;
  milestone_id?: string | null;
  month_key: string; // YYYY-MM
  title: string;
  description: string;
  category: string;
  priority: Priority;
  deadline: string;
  status: MilestoneStatus;
  progress_percent: number;
  created_at: string;
}

export interface DailyTask {
  id: string;
  monthly_target_id?: string | null;
  title: string;
  description: string;
  estimated_minutes: number;
  priority: Priority;
  due_date: string; // YYYY-MM-DD
  deadline: string; // ISO or YYYY-MM-DDTHH:mm
  category: string;
  completed: boolean;
  completed_at?: string | null;
  rescheduled_from?: string | null;
  reschedule_reason?: string | null;
  created_at: string;
}

export interface FocusSession {
  id: string;
  task_id?: string | null;
  task_title?: string | null;
  mode: TimerMode;
  duration_minutes: number;
  actual_seconds: number;
  completed: boolean;
  started_at: string;
  ended_at: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  action_url?: string | null;
  scheduled_for: string;
  created_at: string;
}

export interface RescheduledTaskLog {
  task_id: string;
  title: string;
  from_date: string;
  to_date: string;
  reason: string;
}

export interface DailyReview {
  id: string;
  review_date: string;
  completed_count: number;
  incomplete_count: number;
  focus_minutes: number;
  monthly_progress_delta: number;
  summary: string;
  ai_suggestions: string[];
  rescheduled_tasks: RescheduledTaskLog[];
  created_at: string;
}

export interface AIConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  extracted_goals?: Partial<Goal>[];
  follow_up_questions?: string[];
  created_at: string;
}

export interface Habit {
  id: string;
  title: string;
  category: string;
  target_days_per_week: number;
  completed_dates: string[]; // YYYY-MM-DD
  created_at: string;
}

export interface VaultNote {
  id: string;
  title: string;
  content: string;
  category: 'Note' | 'Resource' | 'Idea' | 'Playbook';
  resource_url?: string;
  goal_id?: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LifePilotData {
  profile: Profile;
  goals: Goal[];
  roadmap: Roadmap | null;
  milestones: RoadmapMilestone[];
  monthly_targets: MonthlyTarget[];
  daily_tasks: DailyTask[];
  focus_sessions: FocusSession[];
  notifications: AppNotification[];
  daily_reviews: DailyReview[];
  ai_conversations: AIConversationMessage[];
  habits: Habit[];
  vault_notes: VaultNote[];
}
