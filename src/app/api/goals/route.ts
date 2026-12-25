import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { Goal } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const goal: Goal = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: String(body.title || '').trim(),
      description: String(body.description || ''),
      category: body.category || 'Career',
      horizon: body.horizon || 'long_term',
      target_date: body.target_date || '2036-12-31',
      current_skill_level: body.current_skill_level || 'Beginner',
      priority: body.priority || 'high',
      status: 'active',
      progress_percent: Number(body.progress_percent) || 0,
      created_at: new Date().toISOString(),
    };
    if (!goal.title) {
      return NextResponse.json({ error: 'Goal title is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      goals: [...cur.goals, goal],
    }), false);
    return NextResponse.json({ goal, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create goal' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'Goal id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      goals: cur.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update goal' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Goal id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      goals: cur.goals.filter((g) => g.id !== id),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete goal' },
      { status: 500 }
    );
  }
}
