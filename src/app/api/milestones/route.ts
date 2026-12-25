import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { RoadmapMilestone } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ms: RoadmapMilestone = {
      id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      roadmap_id: body.roadmap_id || 'rm-initial-2036',
      goal_id: body.goal_id || null,
      level: body.level || 'yearly',
      title: String(body.title || '').trim(),
      description: String(body.description || ''),
      category: body.category || 'General',
      start_date: body.start_date || new Date().toISOString().split('T')[0],
      deadline: body.deadline || new Date().toISOString().split('T')[0],
      priority: body.priority || 'high',
      status: body.status || 'pending',
      progress_percent: Number(body.progress_percent) || 0,
      dependencies: Array.isArray(body.dependencies) ? body.dependencies : [],
      order_index: Number(body.order_index) || 99,
    };

    if (!ms.title) {
      return NextResponse.json({ error: 'Milestone title is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      milestones: [...current.milestones, ms],
    }));

    return NextResponse.json({ milestone: ms, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create milestone' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'Milestone id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      milestones: current.milestones.map((ms) =>
        ms.id === id ? { ...ms, ...updates } : ms
      ),
    }), false);

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update milestone' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Milestone id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      milestones: current.milestones.filter((ms) => ms.id !== id),
    }));

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete milestone' },
      { status: 500 }
    );
  }
}
