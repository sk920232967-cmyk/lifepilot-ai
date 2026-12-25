import fs from 'fs';
import path from 'path';
import { LifePilotData } from '@/types/lifepilot';

const DATA_DIR = process.env.VERCEL
  ? '/tmp/lifepilot-data'
  : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'lifepilot-db.json');

type DbRoot = Record<string, LifePilotData>;

function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

function getMonthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function createInitialData(userId: string, fullName = 'Suraj'): LifePilotData {
  const today = getTodayDateString();
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);
  const monthKey = getMonthKey();
  const monthEnd = `${monthKey}-28`;
  const nowIso = new Date().toISOString();

  const roadmapId = 'rm-initial-2036';

  return {
    profile: {
      id: userId,
      full_name: fullName,
      daily_focus_hours: 4,
      morning_reminder_time: '08:00',
      theme_preference: 'dark',
      browser_notifications_enabled: false,
      ai_provider: 'auto',
    },
    goals: [
      {
        id: 'goal-ai-engineer',
        title: 'Become a Senior AI Engineer',
        description:
          'Master Python, PyTorch, LLM engineering, RAG, and production AI systems.',
        category: 'AI & Engineering',
        horizon: 'short_term',
        target_date: '2028-12-31',
        current_skill_level: 'Intermediate',
        priority: 'critical',
        status: 'active',
        progress_percent: 28,
        created_at: nowIso,
      },
      {
        id: 'goal-ai-company',
        title: 'Build & Scale My Own AI Company',
        description:
          'Launch an AI SaaS product solving high-value workflow problems and reach sustainable ARR.',
        category: 'Entrepreneurship',
        horizon: 'long_term',
        target_date: '2032-12-31',
        current_skill_level: 'Beginner',
        priority: 'high',
        status: 'active',
        progress_percent: 12,
        created_at: nowIso,
      },
      {
        id: 'goal-english',
        title: 'Achieve Fluent Executive English',
        description:
          'Speak and write clearly in technical interviews, investor pitches, and global teams.',
        category: 'Communication',
        horizon: 'short_term',
        target_date: '2027-06-30',
        current_skill_level: 'Intermediate',
        priority: 'high',
        status: 'active',
        progress_percent: 45,
        created_at: nowIso,
      },
      {
        id: 'goal-fi-2036',
        title: 'Achieve Financial Independence by 2036',
        description:
          'Build compounding equity, high-margin AI products, and diversified investments.',
        category: 'Finance',
        horizon: 'long_term',
        target_date: '2036-12-31',
        current_skill_level: 'Foundation',
        priority: 'critical',
        status: 'active',
        progress_percent: 15,
        created_at: nowIso,
      },
    ],
    roadmap: {
      id: roadmapId,
      title: '2026–2036 AI Engineer & Founder Master Plan',
      vision_statement:
        'Become a world-class AI Engineer, communicate fluently on global stages, build a profitable AI company, and achieve financial independence by 2036.',
      horizon_years: 10,
      ai_analysis: {
        strengths: [
          'Clear 10-year horizon with concrete target year (2036)',
          'Strong synergy between AI engineering, advanced programming, and startup creation',
        ],
        skill_gaps: [
          'Production ML systems & distributed inference optimization',
          'Go-to-market, customer discovery, and B2B SaaS distribution',
          'Daily structured English speaking & technical writing practice',
        ],
        dependencies: [
          {
            from: 'Advanced Programming & Python/TS',
            to: 'Production AI Engineering',
            reason: 'Reliable systems engineering is required before scaling AI products.',
          },
          {
            from: 'AI Engineering Portfolio & Fluency',
            to: 'AI Startup MVP & First Customers',
            reason: 'Deep domain expertise and clear communication accelerate founder-market fit.',
          },
          {
            from: 'Profitable AI Company & Savings Rate',
            to: 'Financial Independence (2036)',
            reason: 'Compounding equity and cashflow fund long-term wealth.',
          },
        ],
        suggestions: [
          'Pair every theory module with a shipped public project on GitHub.',
          'Dedicate 30 minutes daily to active English speaking & technical summarization.',
          'Protect 2 hours every morning for deep-work coding before reactive tasks.',
        ],
        estimated_weekly_hours: 24,
        horizon_years: 10,
      },
      created_at: nowIso,
      updated_at: nowIso,
    },
    milestones: [
      {
        id: 'ms-10y-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-fi-2036',
        level: '10_year',
        title: 'Financial Independence & Global AI Company',
        description:
          'Own a profitable, self-sustaining AI company and investment portfolio covering 100%+ of living expenses.',
        category: 'Finance',
        start_date: '2026-01-01',
        deadline: '2036-12-31',
        priority: 'critical',
        status: 'in_progress',
        progress_percent: 15,
        dependencies: ['ms-5y-1'],
        required_skills: ['AI Architecture', 'Capital Allocation', 'B2B Leadership'],
        subtasks: [
          { id: 'st-1', title: 'Build profitable AI SaaS product', completed: false },
          { id: 'st-2', title: 'Compound diversified investment portfolio', completed: false },
        ],
        notes: 'Anchor annual net worth & recurring revenue checkpoints every December.',
        ai_recommendations: ['Reinvest early engineering income into high-leverage AI product R&D.'],
        order_index: 1,
      },
      {
        id: 'ms-5y-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-ai-company',
        level: '5_year',
        title: 'Launch & Scale AI SaaS to $50k+ MRR',
        description:
          'Transition from senior AI engineer to founder with a validated B2B AI product and recurring revenue.',
        category: 'Entrepreneurship',
        start_date: '2027-01-01',
        deadline: '2031-12-31',
        priority: 'critical',
        status: 'in_progress',
        progress_percent: 18,
        dependencies: ['ms-1y-1'],
        required_skills: ['Product Discovery', 'LLM Systems', 'SaaS Distribution'],
        subtasks: [
          { id: 'st-3', title: 'Validate B2B workflow pain point with 10 users', completed: true },
          { id: 'st-4', title: 'Launch MVP & reach first 20 paying teams', completed: false },
        ],
        notes: 'Focus on narrow, high-ROI enterprise workflows.',
        ai_recommendations: ['Ship weekly customer-requested improvements before scaling ads.'],
        order_index: 2,
      },
      {
        id: 'ms-1y-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-ai-engineer',
        level: 'yearly',
        title: 'Master Advanced Programming, Python & Applied AI Systems',
        description:
          'Ship 6 production-grade full-stack + AI projects, master TypeScript/Python, and reach fluent English.',
        category: 'AI & Engineering',
        start_date: '2026-01-01',
        deadline: '2027-12-31',
        priority: 'critical',
        status: 'in_progress',
        progress_percent: 32,
        dependencies: [],
        required_skills: ['Python', 'TypeScript', 'PyTorch', 'RAG & Agents', 'Executive English'],
        subtasks: [
          { id: 'st-5', title: 'Ship 6 full-stack AI apps on GitHub', completed: false },
          { id: 'st-6', title: 'Complete 180 days of 30m English speaking', completed: false },
        ],
        notes: 'Core foundation year for technical depth and communication fluency.',
        ai_recommendations: ['Pair every new concept with a deployed demo and written breakdown.'],
        order_index: 3,
      },
      {
        id: 'ms-m-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-ai-engineer',
        level: 'monthly',
        title: 'Complete Advanced JS/TS & Python AI Foundations',
        description:
          'Finish async patterns, build 2 JavaScript/TypeScript projects, and ship 1 RAG/AI prototype.',
        category: 'AI & Engineering',
        start_date: `${monthKey}-01`,
        deadline: monthEnd,
        priority: 'critical',
        status: 'in_progress',
        progress_percent: 40,
        dependencies: [],
        order_index: 4,
      },
      {
        id: 'ms-w-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-english',
        level: 'weekly',
        title: 'Ship AI Module + 5x 30-min English Speaking Sessions',
        description:
          'Complete core vector search module and record 5 daily technical summaries in English.',
        category: 'Communication',
        start_date: today,
        deadline: addDays(today, 6),
        priority: 'high',
        status: 'in_progress',
        progress_percent: 50,
        dependencies: [],
        order_index: 5,
      },
      {
        id: 'ms-d-1',
        roadmap_id: roadmapId,
        goal_id: 'goal-ai-engineer',
        level: 'daily',
        title: '2 Hours Deep Work on AI/Programming + 30m English',
        description:
          'Consistent daily execution block compounding toward 2027 engineering mastery.',
        category: 'AI & Engineering',
        start_date: today,
        deadline: today,
        priority: 'high',
        status: 'in_progress',
        progress_percent: 50,
        dependencies: [],
        order_index: 6,
      },
    ],
    monthly_targets: [
      {
        id: 'mt-1',
        milestone_id: 'ms-m-1',
        month_key: monthKey,
        title: 'Complete JavaScript & TypeScript Advanced Concepts',
        description: 'Closures, event loop, generics, async concurrency, and design patterns.',
        category: 'Programming',
        priority: 'critical',
        deadline: `${monthKey}-15`,
        status: 'in_progress',
        progress_percent: 60,
        created_at: nowIso,
      },
      {
        id: 'mt-2',
        milestone_id: 'ms-m-1',
        month_key: monthKey,
        title: 'Build Two Production JavaScript/Next.js Projects',
        description: 'Deploy two real-world apps with clean architecture and automated tests.',
        category: 'Programming',
        priority: 'high',
        deadline: `${monthKey}-22`,
        status: 'in_progress',
        progress_percent: 50,
        created_at: nowIso,
      },
      {
        id: 'mt-3',
        milestone_id: 'ms-w-1',
        month_key: monthKey,
        title: 'Practice English Daily (30 min Speaking & Writing)',
        description: 'Shadow native tech talks and summarize engineering articles aloud.',
        category: 'Communication',
        priority: 'high',
        deadline: monthEnd,
        status: 'in_progress',
        progress_percent: 45,
        created_at: nowIso,
      },
      {
        id: 'mt-4',
        milestone_id: 'ms-m-1',
        month_key: monthKey,
        title: 'Complete One End-to-End AI/ML Project',
        description: 'Build a semantic search & agentic assistant with evaluation metrics.',
        category: 'AI & Engineering',
        priority: 'critical',
        deadline: monthEnd,
        status: 'pending',
        progress_percent: 25,
        created_at: nowIso,
      },
    ],
    daily_tasks: [
      {
        id: 'task-1',
        monthly_target_id: 'mt-1',
        title: 'Complete 2 Advanced JavaScript & TypeScript Lessons',
        description: 'Study async iterators, type narrowing, and build 3 practice exercises.',
        estimated_minutes: 60,
        priority: 'critical',
        due_date: today,
        deadline: `${today}T18:00`,
        category: 'Programming',
        completed: true,
        completed_at: nowIso,
        created_at: nowIso,
      },
      {
        id: 'task-2',
        monthly_target_id: 'mt-3',
        title: 'Practice English Speaking & Technical Summary (30 min)',
        description: 'Read one AI engineering blog post and record a 5-minute verbal summary.',
        estimated_minutes: 30,
        priority: 'high',
        due_date: today,
        deadline: `${today}T20:00`,
        category: 'Communication',
        completed: false,
        created_at: nowIso,
      },
      {
        id: 'task-3',
        monthly_target_id: 'mt-4',
        title: 'Build RAG Chunking & Embedding Pipeline for AI Project',
        description: 'Implement document splitter, vector similarity search, and unit tests.',
        estimated_minutes: 90,
        priority: 'critical',
        due_date: today,
        deadline: `${today}T22:00`,
        category: 'AI & Engineering',
        completed: false,
        created_at: nowIso,
      },
      {
        id: 'task-4',
        monthly_target_id: 'mt-2',
        title: 'Refactor API Error Handling & State Persistence',
        description: 'Review yesterday’s project module and add Zod validation.',
        estimated_minutes: 45,
        priority: 'medium',
        due_date: yesterday,
        deadline: `${yesterday}T21:00`,
        category: 'Programming',
        completed: false,
        created_at: nowIso,
      },
      {
        id: 'task-5',
        monthly_target_id: 'mt-4',
        title: 'Review AI Startup Problem Statements (3 Customer Pain Points)',
        description: 'Document 3 recurring B2B workflow bottlenecks that AI agents can automate.',
        estimated_minutes: 40,
        priority: 'medium',
        due_date: tomorrow,
        deadline: `${tomorrow}T19:00`,
        category: 'Entrepreneurship',
        completed: false,
        created_at: nowIso,
      },
    ],
    focus_sessions: [
      {
        id: 'fs-1',
        task_id: 'task-1',
        task_title: 'Complete 2 Advanced JavaScript & TypeScript Lessons',
        mode: 'pomodoro',
        duration_minutes: 25,
        actual_seconds: 1500,
        completed: true,
        started_at: new Date(Date.now() - 7200 * 1000).toISOString(),
        ended_at: new Date(Date.now() - 5700 * 1000).toISOString(),
      },
      {
        id: 'fs-2',
        task_id: 'task-1',
        task_title: 'Complete 2 Advanced JavaScript & TypeScript Lessons',
        mode: 'pomodoro',
        duration_minutes: 25,
        actual_seconds: 1500,
        completed: true,
        started_at: new Date(Date.now() - 5000 * 1000).toISOString(),
        ended_at: new Date(Date.now() - 3500 * 1000).toISOString(),
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        type: 'morning_reminder',
        title: "Hey Suraj! Your today's target is ready.",
        message:
          "1. Complete 2 JavaScript & TypeScript lessons.\n2. Practice English for 30 minutes.\n3. Work on your AI RAG project.\n\nLet's complete today's goals!",
        read: false,
        action_url: '/tasks',
        scheduled_for: nowIso,
        created_at: nowIso,
      },
      {
        id: 'notif-2',
        type: 'overdue',
        title: '1 Overdue Task Needs Rescheduling',
        message:
          '"Refactor API Error Handling & State Persistence" was due yesterday. Run AI Daily Review to intelligently reschedule it.',
        read: false,
        action_url: '/review',
        scheduled_for: nowIso,
        created_at: nowIso,
      },
      {
        id: 'notif-3',
        type: 'monthly',
        title: 'Monthly Targets On Track (45% Avg)',
        message:
          'You are 45% through this month’s roadmap targets. Keep your daily focus streak alive!',
        read: true,
        action_url: '/monthly-goals',
        scheduled_for: nowIso,
        created_at: nowIso,
      },
    ],
    daily_reviews: [],
    habits: [
      {
        id: 'hab-1',
        title: '2 Hours Deep Work Coding',
        category: 'Engineering',
        target_days_per_week: 6,
        completed_dates: [today, yesterday],
        created_at: nowIso,
      },
      {
        id: 'hab-2',
        title: '30m English Speaking & Summary',
        category: 'Communication',
        target_days_per_week: 7,
        completed_dates: [today],
        created_at: nowIso,
      },
      {
        id: 'hab-3',
        title: '45m Strength & Mobility Training',
        category: 'Health',
        target_days_per_week: 5,
        completed_dates: [yesterday],
        created_at: nowIso,
      },
    ],
    vault_notes: [
      {
        id: 'note-1',
        title: 'Production RAG Architecture Checklist',
        content:
          '1. Hybrid search (BM25 + dense embeddings)\n2. Reranking top-20 chunks to top-5\n3. Grounded citation verification & latency budgeting (<800ms TTFT).',
        category: 'Playbook',
        resource_url: 'https://ai.google.dev',
        goal_id: 'goal-ai-engineer',
        tags: ['AI', 'RAG', 'Architecture'],
        created_at: nowIso,
        updated_at: nowIso,
      },
      {
        id: 'note-2',
        title: 'B2B AI SaaS Positioning Ideas',
        content:
          'Target repetitive back-office document & workflow bottlenecks where accuracy and auditability justify $299–$999/mo pricing.',
        category: 'Idea',
        goal_id: 'goal-ai-company',
        tags: ['Startup', 'SaaS', 'GTM'],
        created_at: nowIso,
        updated_at: nowIso,
      },
    ],
    ai_conversations: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content:
          "Welcome to **LifePilot AI**! I'm your personal planning architect. Tell me about your 1-year, 5-year, or 10-year goals, your current skills, and how many hours a day you can dedicate. I'll analyze dependencies, ask any missing questions, and build your complete roadmap.",
        follow_up_questions: [
          'What are your top 3–5 long-term goals and target year?',
          'How many hours per day can you realistically focus on deep work?',
          'What is your current skill level in programming, AI, and English?',
        ],
        created_at: nowIso,
      },
    ],
  };
}

function readDbFile(): DbRoot {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DbRoot;
  } catch {
    return {};
  }
}

function writeDbFile(db: DbRoot): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function getUserStore(userId = 'local-default', fullName = 'Suraj'): LifePilotData {
  const db = readDbFile();
  if (!db[userId]) {
    db[userId] = createInitialData(userId, fullName);
    writeDbFile(db);
  }
  const store = db[userId];
  // Hydrate newly added collections for existing stores
  if (!Array.isArray(store.habits) || !Array.isArray(store.vault_notes)) {
    const seed = createInitialData(userId, fullName);
    store.habits = store.habits || seed.habits;
    store.vault_notes = store.vault_notes || seed.vault_notes;
    writeDbFile(db);
  }
  return store;
}

export function saveUserStore(userId: string, data: LifePilotData): LifePilotData {
  const db = readDbFile();
  db[userId] = data;
  writeDbFile(db);
  return db[userId];
}

export function updateUserStore(
  userId: string,
  updater: (current: LifePilotData) => LifePilotData
): LifePilotData {
  const current = getUserStore(userId);
  const next = updater(current);
  return saveUserStore(userId, next);
}
