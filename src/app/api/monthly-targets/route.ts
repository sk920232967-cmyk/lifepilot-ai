import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { MonthlyTarget } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const now = new Date();
    const defaultMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const newTarget: MonthlyTarget = {
      id: `mt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      milestone_id: body.milestone_id || null,
      month_key: body.month_key || defaultMonthKey,
      title: String(body.title || '').trim(),
      description: String(body.description || ''),
      category: body.category || 'General',
      priority: body.priority || 'high',
      deadline: body.deadline || `${body.month_key || defaultMonthKey}-28`,
      status: body.status || 'pending',
      progress_percent: Number(body.progress_percent) || 0,
      created_at: new Date().toISOString(),
    };

    if (!newTarget.title) {
      return NextResponse.json({ error: 'Target title is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      monthly_targets: [...current.monthly_targets, newTarget],
    }));

    return NextResponse.json({ target: newTarget, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create monthly target' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'Target id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      monthly_targets: current.monthly_targets.map((mt) =>
        mt.id === id ? { ...mt, ...updates } : mt
      ),
    }), false);

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update monthly target' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Target id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      monthly_targets: current.monthly_targets.filter((mt) => mt.id !== id),
    }));

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete monthly target' },
      { status: 500 }
    );
  }
}
