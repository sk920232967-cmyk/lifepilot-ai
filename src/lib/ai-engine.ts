import { cookies } from 'next/headers';
import {
  DailyTask,
  Goal,
  LifePilotData,
  MonthlyTarget,
  Priority,
  Roadmap,
  RoadmapMilestone,
} from '@/types/lifepilot';

export async function getServerAIConfig(): Promise<{
  apiKey: string | null;
  provider: 'gemini' | 'openai' | 'builtin';
}> {
  const cookieStore = await cookies();
  const cookieKey = cookieStore.get('lifepilot_ai_key')?.value || null;
  const cookieProvider = cookieStore.get('lifepilot_ai_provider')?.value;

  if (cookieKey) {
    return {
      apiKey: cookieKey,
      provider: cookieProvider === 'openai' ? 'openai' : 'gemini',
    };
  }
  if (process.env.GEMINI_API_KEY) {
    return { apiKey: process.env.GEMINI_API_KEY, provider: 'gemini' };
  }
  if (process.env.OPENAI_API_KEY) {
    return { apiKey: process.env.OPENAI_API_KEY, provider: 'openai' };
  }
  return { apiKey: null, provider: 'builtin' };
}

export async function callExternalLLMJSON<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  const { apiKey, provider } = await getServerAIConfig();
  if (!apiKey || provider === 'builtin') return null;

  try {
    if (provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.4,
            },
          }),
        }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) return null;
      return JSON.parse(text) as T;
    }

    if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          temperature: 0.4,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content;
      if (!text) return null;
      return JSON.parse(text) as T;
    }
  } catch {
    return null;
  }

  return null;
}

interface ParsedDomain {
  title: string;
  description: string;
  category: string;
  horizon: 'short_term' | 'long_term';
  priority: Priority;
  targetYear: number;
}

export function extractGoalsFromText(text: string): {
  domains: ParsedDomain[];
  targetYear: number;
  hoursPerDay: number | null;
  skillMentioned: boolean;
} {
  const lower = text.toLowerCase();
  const currentYear = new Date().getFullYear();
  const yearMatch = text.match(/\b(20[2-4][0-9])\b/);
  const targetYear = yearMatch ? Math.max(currentYear + 1, Number(yearMatch[1])) : currentYear + 10;

  const hoursMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)/);
  const hoursPerDay = hoursMatch ? Number(hoursMatch[1]) : null;
  const skillMentioned =
    /\b(beginner|intermediate|advanced|know|currently|experience|years?|student|working)\b/.test(
      lower
    );

  const domains: ParsedDomain[] = [];

  if (/\b(ai engineer|machine learning|ml|deep learning|llm|artificial intelligence)\b/.test(lower)) {
    domains.push({
      title: 'Become a Production AI Engineer',
      description:
        'Master Python, PyTorch, LLM systems, RAG architectures, evaluation, and scalable AI deployment.',
      category: 'AI & Engineering',
      horizon: 'short_term',
      priority: 'critical',
      targetYear: Math.min(targetYear, currentYear + 2),
    });
  }

  if (/\b(company|startup|business|founder|saas|entrepreneur)\b/.test(lower)) {
    domains.push({
      title: 'Build & Scale My Own AI Company',
      description:
        'Validate a high-value B2B problem, ship an MVP, acquire paying customers, and build recurring revenue.',
      category: 'Entrepreneurship',
      horizon: 'long_term',
      priority: 'high',
      targetYear: Math.min(targetYear, currentYear + 5),
    });
  }

  if (/\b(english|communication|speaking|fluency|writing)\b/.test(lower)) {
    domains.push({
      title: 'Achieve Fluent Executive English',
      description:
        'Daily speaking, technical writing, and presentation practice for global engineering & founder communication.',
      category: 'Communication',
      horizon: 'short_term',
      priority: 'high',
      targetYear: currentYear + 1,
    });
  }

  if (/\b(programming|coding|software|javascript|typescript|python|full[- ]?stack|dsa)\b/.test(lower)) {
    domains.push({
      title: 'Master Advanced Programming & Systems',
      description:
        'Deepen TypeScript, Python, data structures, system design, and production software architecture.',
      category: 'Programming',
      horizon: 'short_term',
      priority: 'critical',
      targetYear: currentYear + 2,
    });
  }

  if (/\b(financial|wealth|money|freedom|independence|invest|retire)\b/.test(lower)) {
    domains.push({
      title: `Achieve Financial Independence by ${targetYear}`,
      description:
        'Combine high-income engineering/founder equity with disciplined savings and compounding investments.',
      category: 'Finance',
      horizon: 'long_term',
      priority: 'critical',
      targetYear,
    });
  }

  if (/\b(health|fitness|gym|weight|marathon|workout)\b/.test(lower)) {
    domains.push({
      title: 'Build Peak Physical Energy & Fitness',
      description: 'Consistent strength training, cardio, and sleep hygiene to sustain high output.',
      category: 'Health',
      horizon: 'short_term',
      priority: 'medium',
      targetYear: currentYear + 1,
    });
  }

  if (domains.length === 0) {
    domains.push({
      title: text.slice(0, 72).trim() || 'Primary Personal Mastery Goal',
      description: text.trim(),
      category: 'Personal Growth',
      horizon: 'long_term',
      priority: 'high',
      targetYear,
    });
  }

  return { domains, targetYear, hoursPerDay, skillMentioned };
}

export function buildBuiltinRoadmapFromGoals(
  goals: Goal[],
  dailyHours = 4
): {
  roadmap: Roadmap;
  milestones: RoadmapMilestone[];
  monthly_targets: MonthlyTarget[];
  daily_tasks: DailyTask[];
} {
  const now = new Date();
  const currentYear = now.getFullYear();
  const today = now.toISOString().split('T')[0];
  const monthKey = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthEnd = `${monthKey}-28`;
  const nowIso = now.toISOString();
  const roadmapId = `rm-${Date.now()}`;

  const maxTargetYear = goals.reduce((max, g) => {
    const y = g.target_date ? Number(g.target_date.slice(0, 4)) : currentYear + 10;
    return Math.max(max, isNaN(y) ? currentYear + 10 : y);
  }, currentYear + 5);

  const horizonYears = Math.max(5, maxTargetYear - currentYear);

  const roadmap: Roadmap = {
    id: roadmapId,
    title: `${currentYear}–${currentYear + horizonYears} Master Execution Roadmap`,
    vision_statement: goals.map((g) => g.title).join(' • '),
    horizon_years: horizonYears,
    ai_analysis: {
      strengths: [
        `${goals.length} clear goal pillars identified across short-term & long-term horizons`,
        `Realistic ${dailyHours}h/day (${dailyHours * 7}h/week) deep-work budget`,
      ],
      skill_gaps: goals.map((g) => `Structured execution & measurable milestones for ${g.title}`),
      dependencies:
        goals.length >= 2
          ? [
              {
                from: goals[0].title,
                to: goals[1].title,
                reason: 'Foundational skill mastery accelerates downstream execution and leverage.',
              },
            ]
          : [],
      suggestions: [
        'Anchor every month to 3–5 high-leverage deliverables instead of vague learning.',
        'Use 50-minute deep focus blocks on your hardest skill before checking messages.',
        'Run AI Daily Review every evening to reschedule missed tasks without guilt.',
      ],
      estimated_weekly_hours: dailyHours * 6,
      horizon_years: horizonYears,
    },
    created_at: nowIso,
    updated_at: nowIso,
  };

  const milestones: RoadmapMilestone[] = [];
  let order = 1;

  // 10-year vision
  milestones.push({
    id: `ms-${Date.now()}-${order}`,
    roadmap_id: roadmapId,
    goal_id: goals[goals.length - 1]?.id || null,
    level: '10_year',
    title: `${currentYear + horizonYears} Long-Term Vision Realized`,
    description: goals.map((g) => g.title).join('; '),
    category: goals[goals.length - 1]?.category || 'Vision',
    start_date: today,
    deadline: `${currentYear + horizonYears}-12-31`,
    priority: 'critical',
    status: 'in_progress',
    progress_percent: 5,
    dependencies: [],
    order_index: order++,
  });

  // 5-year milestone
  milestones.push({
    id: `ms-${Date.now()}-${order}`,
    roadmap_id: roadmapId,
    goal_id: goals[1]?.id || goals[0]?.id || null,
    level: '5_year',
    title: `${currentYear + 5} Inflection Milestone`,
    description:
      'Transition from skill accumulation to high-leverage execution, leadership, or product revenue.',
    category: goals[1]?.category || goals[0]?.category || 'Growth',
    start_date: today,
    deadline: `${currentYear + 5}-12-31`,
    priority: 'critical',
    status: 'in_progress',
    progress_percent: 10,
    dependencies: [],
    order_index: order++,
  });

  // Yearly milestones per short-term/primary goal
  goals.slice(0, 3).forEach((g) => {
    milestones.push({
      id: `ms-${Date.now()}-${order}`,
      roadmap_id: roadmapId,
      goal_id: g.id,
      level: 'yearly',
      title: `${currentYear + 1} Target: ${g.title}`,
      description: g.description || `Achieve core competency and shipped proof for ${g.title}.`,
      category: g.category,
      start_date: today,
      deadline: `${currentYear + 1}-12-31`,
      priority: g.priority,
      status: 'in_progress',
      progress_percent: g.progress_percent || 15,
      dependencies: [],
      order_index: order++,
    });
  });

  // Monthly, Weekly, Daily anchor milestones
  const monthlyMsId = `ms-${Date.now()}-${order}`;
  milestones.push({
    id: monthlyMsId,
    roadmap_id: roadmapId,
    goal_id: goals[0]?.id || null,
    level: 'monthly',
    title: `${monthKey} Foundation Sprint`,
    description: 'Complete core skill modules and ship 2 tangible portfolio deliverables.',
    category: goals[0]?.category || 'Execution',
    start_date: `${monthKey}-01`,
    deadline: monthEnd,
    priority: 'critical',
    status: 'in_progress',
    progress_percent: 20,
    dependencies: [],
    order_index: order++,
  });

  const weekEnd = new Date(now.getTime() + 6 * 86400000).toISOString().split('T')[0];
  milestones.push({
    id: `ms-${Date.now()}-${order}`,
    roadmap_id: roadmapId,
    goal_id: goals[0]?.id || null,
    level: 'weekly',
    title: 'Weekly Execution Checkpoint',
    description: 'Complete 5 deep-work blocks and publish weekly progress summary.',
    category: goals[0]?.category || 'Execution',
    start_date: today,
    deadline: weekEnd,
    priority: 'high',
    status: 'in_progress',
    progress_percent: 25,
    dependencies: [],
    order_index: order++,
  });

  milestones.push({
    id: `ms-${Date.now()}-${order}`,
    roadmap_id: roadmapId,
    goal_id: goals[0]?.id || null,
    level: 'daily',
    title: `Daily ${dailyHours}h Deep-Work Habit`,
    description: 'Execute top 3 daily tasks linked to this month’s roadmap targets.',
    category: 'Habit',
    start_date: today,
    deadline: today,
    priority: 'high',
    status: 'in_progress',
    progress_percent: 0,
    dependencies: [],
    order_index: order++,
  });

  const monthly_targets: MonthlyTarget[] = goals.slice(0, 4).map((g, idx) => ({
    id: `mt-${Date.now()}-${idx + 1}`,
    milestone_id: monthlyMsId,
    month_key: monthKey,
    title: `Sprint ${idx + 1}: ${g.title.replace(/^Become a |^Achieve |^Build & Scale /i, '')} Deliverable`,
    description: `Concrete monthly milestone advancing "${g.title}".`,
    category: g.category,
    priority: g.priority,
    deadline: monthEnd,
    status: 'in_progress',
    progress_percent: 0,
    created_at: nowIso,
  }));

  const daily_tasks: DailyTask[] = monthly_targets.slice(0, 3).map((mt, idx) => ({
    id: `task-${Date.now()}-${idx + 1}`,
    monthly_target_id: mt.id,
    title: `Work on ${mt.title}`,
    description: `Focused ${idx === 0 ? 60 : 45}-minute execution block toward ${mt.title}.`,
    estimated_minutes: idx === 0 ? 60 : 45,
    priority: mt.priority,
    due_date: today,
    deadline: `${today}T20:00`,
    category: mt.category,
    completed: false,
    completed_at: null,
    created_at: nowIso,
  }));

  return { roadmap, milestones, monthly_targets, daily_tasks };
}

export function buildBuiltinDailyReview(data: LifePilotData): {
  completed_count: number;
  incomplete_count: number;
  focus_minutes: number;
  monthly_progress_delta: number;
  summary: string;
  ai_suggestions: string[];
  rescheduled_tasks: {
    task_id: string;
    title: string;
    from_date: string;
    to_date: string;
    reason: string;
  }[];
} {
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = data.daily_tasks.filter((t) => t.due_date === today);
  const completedToday = todayTasks.filter((t) => t.completed);
  const incompleteOrOverdue = data.daily_tasks.filter(
    (t) => !t.completed && t.due_date <= today
  );

  const todayFocusSeconds = data.focus_sessions
    .filter((s) => s.started_at.startsWith(today))
    .reduce((sum, s) => sum + s.actual_seconds, 0);
  const focusMinutes = Math.round(todayFocusSeconds / 60);

  // Intelligently reschedule incomplete tasks across next 1-3 days by priority
  const priorityOrder: Record<Priority, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  const sortedIncomplete = [...incompleteOrOverdue].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const rescheduled_tasks = sortedIncomplete.map((task, idx) => {
    const dayOffset = idx < 2 ? 1 : idx < 4 ? 2 : 3;
    const targetDate = new Date(Date.now() + dayOffset * 86400000)
      .toISOString()
      .split('T')[0];
    const reason =
      task.priority === 'critical' || task.priority === 'high'
        ? `High-priority task moved to tomorrow (${targetDate}) morning deep-work slot.`
        : `Balanced into ${targetDate} to avoid overloading tomorrow's schedule.`;
    return {
      task_id: task.id,
      title: task.title,
      from_date: task.due_date,
      to_date: targetDate,
      reason,
    };
  });

  const completionRate =
    todayTasks.length > 0
      ? Math.round((completedToday.length / todayTasks.length) * 100)
      : 100;

  const summary = `You completed ${completedToday.length} of ${todayTasks.length} tasks scheduled for today (${completionRate}%) and logged ${focusMinutes} minutes of deep focus. ${
    rescheduled_tasks.length > 0
      ? `${rescheduled_tasks.length} incomplete/overdue task(s) were intelligently rescheduled across the next few days without duplication.`
      : 'All scheduled tasks are complete — great execution!'
  }`;

  const ai_suggestions = [
    focusMinutes < 60
      ? 'Start tomorrow with one 25-minute Pomodoro block on your highest-priority task before checking notifications.'
      : 'Great focus discipline today! Maintain your morning deep-work streak.',
    rescheduled_tasks.length > 2
      ? 'You had several unfinished tasks — consider capping daily tasks to 3 high-impact items.'
      : 'Your daily task load is well-calibrated to your available hours.',
  ];

  return {
    completed_count: completedToday.length,
    incomplete_count: incompleteOrOverdue.length,
    focus_minutes: focusMinutes,
    monthly_progress_delta: completedToday.length * 4,
    summary,
    ai_suggestions,
    rescheduled_tasks,
  };
}
