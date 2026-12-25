import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { FocusSession } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const session: FocusSession = {
      id: `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      task_id: body.task_id || null,
      task_title: body.task_title || null,
      mode: body.mode || 'pomodoro',
      duration_minutes: Number(body.duration_minutes) || 25,
      actual_seconds: Number(body.actual_seconds) || 1500,
      completed: body.completed !== false,
      started_at: body.started_at || new Date().toISOString(),
      ended_at: body.ended_at || new Date().toISOString(),
    };

    const data = await mutateLifePilotData((current) => ({
      ...current,
      focus_sessions: [session, ...current.focus_sessions],
    }));

    return NextResponse.json({ session, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to log focus session' },
      { status: 500 }
    );
  }
}
