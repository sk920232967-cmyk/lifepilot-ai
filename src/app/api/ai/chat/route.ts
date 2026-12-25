import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { callExternalLLMJSON, extractGoalsFromText } from '@/lib/ai-engine';
import { AIConversationMessage, Goal } from '@/types/lifepilot';

interface ChatLLMResponse {
  reply: string;
  follow_up_questions: string[];
  extracted_goals: {
    title: string;
    description: string;
    category: string;
    horizon: 'short_term' | 'long_term';
    priority: 'low' | 'medium' | 'high' | 'critical';
    target_date: string;
    current_skill_level: string;
  }[];
  ready_for_roadmap: boolean;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messageText = String(body.message || '').trim();
    if (!messageText) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const { data } = await loadLifePilotData();
    const nowIso = new Date().toISOString();

    const userMsg: AIConversationMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: messageText,
      created_at: nowIso,
    };

    const llmResult = await callExternalLLMJSON<ChatLLMResponse>(
      `You are LifePilot AI, a senior life & career planning architect.
Analyze the user's goals realistically. Never create random or unrealistic targets.
Return strict JSON with keys:
- reply (string, concise, insightful analysis of their goals, dependencies, realistic timeline, and improvements)
- follow_up_questions (array of 2-3 specific questions if skill level, weekly hours, or constraints are missing)
- extracted_goals (array of {title, description, category, horizon: "short_term"|"long_term", priority: "low"|"medium"|"high"|"critical", target_date: "YYYY-MM-DD", current_skill_level})
- ready_for_roadmap (boolean)`,
      `Current user profile: ${data.profile.full_name}, ${data.profile.daily_focus_hours}h/day available.
Existing goals: ${JSON.stringify(data.goals.map((g) => g.title))}
User message: "${messageText}"`
    );

    let reply = '';
    let followUps: string[] = [];
    let extractedGoals: Goal[] = [];

    if (llmResult && llmResult.reply) {
      reply = llmResult.reply;
      followUps = llmResult.follow_up_questions || [];
      extractedGoals = (llmResult.extracted_goals || []).map((g, idx) => ({
        id: `goal-${Date.now()}-${idx}`,
        title: g.title,
        description: g.description,
        category: g.category || 'General',
        horizon: g.horizon || 'long_term',
        target_date: g.target_date || '2030-12-31',
        current_skill_level: g.current_skill_level || 'Beginner',
        priority: g.priority || 'high',
        status: 'active',
        progress_percent: 0,
        created_at: nowIso,
      }));
    } else {
      const parsed = extractGoalsFromText(messageText);
      extractedGoals = parsed.domains.map((d, idx) => ({
        id: `goal-${Date.now()}-${idx}`,
        title: d.title,
        description: d.description,
        category: d.category,
        horizon: d.horizon,
        target_date: `${d.targetYear}-12-31`,
        current_skill_level: parsed.skillMentioned ? 'Intermediate' : 'Assessing',
        priority: d.priority,
        status: 'active',
        progress_percent: 0,
        created_at: nowIso,
      }));

      if (!parsed.hoursPerDay) {
        followUps.push('How many hours per day can you realistically commit on weekdays vs weekends?');
      }
      if (!parsed.skillMentioned) {
        followUps.push('What is your current skill level in programming, AI/ML, and English speaking?');
      }
      followUps.push('Which of these goals is your #1 priority for the next 90 days?');

      const shortTerm = extractedGoals.filter((g) => g.horizon === 'short_term');
      const longTerm = extractedGoals.filter((g) => g.horizon === 'long_term');

      reply = [
        `I've analyzed your plan across a **${parsed.targetYear - new Date().getFullYear()}-year horizon (to ${parsed.targetYear})** and structured **${extractedGoals.length} connected goal pillars**:`,
        shortTerm.length > 0
          ? `\n• **Short-Term Foundations (1–2 yrs):** ${shortTerm.map((g) => g.title).join(', ')}`
          : '',
        longTerm.length > 0
          ? `\n• **Long-Term Outcomes (5–10 yrs):** ${longTerm.map((g) => g.title).join(', ')}`
          : '',
        `\n\n**Dependency & Realism Check:** Mastering core engineering and communication first creates the leverage needed to build a sustainable AI company and reach financial independence. Click **"Generate My Complete Roadmap"** below whenever you're ready, or answer the follow-up questions to refine the estimates.`,
      ]
        .filter(Boolean)
        .join('');
    }

    const assistantMsg: AIConversationMessage = {
      id: `msg-${Date.now()}-a`,
      role: 'assistant',
      content: reply,
      extracted_goals: extractedGoals,
      follow_up_questions: followUps,
      created_at: new Date().toISOString(),
    };

    const updated = await mutateLifePilotData((current) => {
      // Merge newly extracted goals without duplicating identical titles
      const existingTitles = new Set(current.goals.map((g) => g.title.toLowerCase()));
      const newGoals = extractedGoals.filter(
        (g) => !existingTitles.has(g.title.toLowerCase())
      );
      return {
        ...current,
        goals: [...current.goals, ...newGoals],
        ai_conversations: [...current.ai_conversations, userMsg, assistantMsg],
      };
    }, false);

    return NextResponse.json({
      assistantMessage: assistantMsg,
      data: updated,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI chat failed' },
      { status: 500 }
    );
  }
}
