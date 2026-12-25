import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { AppNotification } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: body.type || 'system',
      title: String(body.title || 'LifePilot Reminder'),
      message: String(body.message || ''),
      read: false,
      action_url: body.action_url || '/tasks',
      scheduled_for: body.scheduled_for || new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    const data = await mutateLifePilotData((current) => ({
      ...current,
      notifications: [notif, ...current.notifications],
    }), false);

    return NextResponse.json({ notification: notif, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create notification' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();

    const data = await mutateLifePilotData((current) => ({
      ...current,
      notifications:
        body.action === 'mark_all_read'
          ? current.notifications.map((n) => ({ ...n, read: true }))
          : current.notifications.map((n) =>
              n.id === body.id ? { ...n, read: body.read ?? true } : n
            ),
    }), false);

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update notifications' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    const data = await mutateLifePilotData((current) => ({
      ...current,
      notifications: id
        ? current.notifications.filter((n) => n.id !== id)
        : [],
    }), false);

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete notification' },
      { status: 500 }
    );
  }
}
