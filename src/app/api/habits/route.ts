import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { Habit } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const habit: Habit = {
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: String(body.title || '').trim(),
      category: body.category || 'General',
      target_days_per_week: Number(body.target_days_per_week) || 5,
      completed_dates: [],
      created_at: new Date().toISOString(),
    };
    if (!habit.title) {
      return NextResponse.json({ error: 'Habit title is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      habits: [...(cur.habits || []), habit],
    }), false);
    return NextResponse.json({ habit, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create habit' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, toggleDate } = body;
    if (!id) {
      return NextResponse.json({ error: 'Habit id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      habits: (cur.habits || []).map((h) => {
        if (h.id !== id) return h;
        if (toggleDate) {
          const exists = h.completed_dates.includes(toggleDate);
          return {
            ...h,
            completed_dates: exists
              ? h.completed_dates.filter((d) => d !== toggleDate)
              : [...h.completed_dates, toggleDate],
          };
        }
        return { ...h, ...body };
      }),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update habit' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Habit id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      habits: (cur.habits || []).filter((h) => h.id !== id),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete habit' },
      { status: 500 }
    );
  }
}
