import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { MonthlyTarget } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const now = new Date();
    const monthKey =
      body.month_key ||
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthEnd = `${monthKey}-28`;

    const { data } = await loadLifePilotData();
    const nowIso = new Date().toISOString();

    const yearlyOrMonthly = data.milestones.filter(
      (m) => m.level === 'yearly' || m.level === 'monthly'
    );
    const sourceGoals = data.goals.slice(0, 4);

    const generated: MonthlyTarget[] = sourceGoals.map((g, idx) => ({
      id: `mt-${Date.now()}-${idx + 1}`,
      milestone_id: yearlyOrMonthly[idx % Math.max(1, yearlyOrMonthly.length)]?.id || null,
      month_key: monthKey,
      title: `Advance ${g.title} — Monthly Milestone ${idx + 1}`,
      description: `AI-prioritized deliverable for ${monthKey} aligned with "${g.title}".`,
      category: g.category,
      priority: g.priority,
      deadline: monthEnd,
      status: 'pending',
      progress_percent: 0,
      created_at: nowIso,
    }));

    const updated = await mutateLifePilotData((current) => {
      const existingTitles = new Set(
        current.monthly_targets
          .filter((m) => m.month_key === monthKey)
          .map((m) => m.title.toLowerCase())
      );
      const uniqueNew = generated.filter(
        (m) => !existingTitles.has(m.title.toLowerCase())
      );
      return {
        ...current,
        monthly_targets: [...current.monthly_targets, ...uniqueNew],
      };
    }, false);

    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate monthly targets' },
      { status: 500 }
    );
  }
}
