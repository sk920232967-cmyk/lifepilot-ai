import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { buildBuiltinRoadmapFromGoals, callExternalLLMJSON } from '@/lib/ai-engine';
import { Roadmap, RoadmapMilestone } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const replaceExisting = body.replaceExisting !== false;
    const { data } = await loadLifePilotData();

    if (data.goals.length === 0) {
      return NextResponse.json(
        { error: 'Please share at least one goal with the AI Assistant first.' },
        { status: 400 }
      );
    }

    const built = buildBuiltinRoadmapFromGoals(
      data.goals,
      data.profile.daily_focus_hours || 4
    );

    // Optionally enrich with external LLM if configured
    const llmRoadmap = await callExternalLLMJSON<{
      title: string;
      vision_statement: string;
      milestones: Omit<RoadmapMilestone, 'id' | 'roadmap_id'>[];
    }>(
      `You are LifePilot AI. Generate a realistic multi-horizon roadmap (10_year, 5_year, yearly, monthly, weekly, daily) in JSON: {title, vision_statement, milestones: [{level, title, description, category, start_date, deadline, priority, status, progress_percent, dependencies, order_index}]}`,
      `Goals: ${JSON.stringify(data.goals)}. Daily focus hours: ${data.profile.daily_focus_hours}. Today: ${new Date().toISOString().split('T')[0]}.`
    );

    let finalRoadmap: Roadmap = built.roadmap;
    let finalMilestones: RoadmapMilestone[] = built.milestones;

    if (llmRoadmap && Array.isArray(llmRoadmap.milestones) && llmRoadmap.milestones.length > 0) {
      finalRoadmap = {
        ...built.roadmap,
        title: llmRoadmap.title || built.roadmap.title,
        vision_statement: llmRoadmap.vision_statement || built.roadmap.vision_statement,
      };
      finalMilestones = llmRoadmap.milestones.map((m, idx) => ({
        ...m,
        id: `ms-${Date.now()}-${idx + 1}`,
        roadmap_id: finalRoadmap.id,
        goal_id: data.goals[0]?.id || null,
        dependencies: Array.isArray(m.dependencies) ? m.dependencies : [],
        order_index: m.order_index ?? idx + 1,
      }));
    }

    const updated = await mutateLifePilotData((current) => ({
      ...current,
      roadmap: finalRoadmap,
      milestones: finalMilestones,
      monthly_targets: replaceExisting
        ? built.monthly_targets
        : [...current.monthly_targets, ...built.monthly_targets],
      daily_tasks: replaceExisting
        ? built.daily_tasks
        : [...current.daily_tasks, ...built.daily_tasks],
    }));

    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate roadmap' },
      { status: 500 }
    );
  }
}
