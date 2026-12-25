import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { DailyTask } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const today = new Date().toISOString().split('T')[0];
    const newTask: DailyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      monthly_target_id: body.monthly_target_id || null,
      title: String(body.title || '').trim(),
      description: String(body.description || ''),
      estimated_minutes: Number(body.estimated_minutes) || 30,
      priority: body.priority || 'medium',
      due_date: body.due_date || today,
      deadline: body.deadline || `${body.due_date || today}T20:00`,
      category: body.category || 'General',
      completed: false,
      completed_at: null,
      created_at: new Date().toISOString(),
    };

    if (!newTask.title) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      daily_tasks: [newTask, ...current.daily_tasks],
    }));

    return NextResponse.json({ task: newTask, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create task' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'Task id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      daily_tasks: current.daily_tasks.map((t) => {
        if (t.id !== id) return t;
        const completed =
          typeof updates.completed === 'boolean' ? updates.completed : t.completed;
        return {
          ...t,
          ...updates,
          completed,
          completed_at: completed ? t.completed_at || new Date().toISOString() : null,
        };
      }),
    }));

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update task' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Task id is required' }, { status: 400 });
    }

    const data = await mutateLifePilotData((current) => ({
      ...current,
      daily_tasks: current.daily_tasks.filter((t) => t.id !== id),
    }));

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete task' },
      { status: 500 }
    );
  }
}
