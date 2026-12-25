import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { DailyTask } from '@/types/lifepilot';

export async function POST() {
  try {
    const { data } = await loadLifePilotData();
    const today = new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();

    const activeTargets = data.monthly_targets
      .filter((mt) => mt.status !== 'completed')
      .slice(0, 3);

    const newTasks: DailyTask[] = activeTargets.map((mt, idx) => ({
      id: `task-${Date.now()}-${idx + 1}`,
      monthly_target_id: mt.id,
      title: `Execute: ${mt.title}`,
      description: `Daily action step connected to monthly target "${mt.title}".`,
      estimated_minutes: idx === 0 ? 60 : 45,
      priority: mt.priority,
      due_date: today,
      deadline: `${today}T21:00`,
      category: mt.category,
      completed: false,
      completed_at: null,
      created_at: nowIso,
    }));

    const updated = await mutateLifePilotData((current) => {
      const existingTodayTitles = new Set(
        current.daily_tasks
          .filter((t) => t.due_date === today)
          .map((t) => t.title.toLowerCase())
      );
      const unique = newTasks.filter(
        (t) => !existingTodayTitles.has(t.title.toLowerCase())
      );
      return {
        ...current,
        daily_tasks: [...unique, ...current.daily_tasks],
      };
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate daily tasks' },
      { status: 500 }
    );
  }
}
