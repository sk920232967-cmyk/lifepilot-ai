import { NextResponse } from 'next/server';
import { loadLifePilotData, mutateLifePilotData } from '@/lib/data-service';
import { createInitialData, saveUserStore } from '@/lib/server-store';

export async function GET() {
  try {
    const result = await loadLifePilotData();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load state' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (body.action === 'reset') {
      const { auth } = await loadLifePilotData();
      const fresh = createInitialData(auth.userId, body.full_name || 'Suraj');
      saveUserStore(auth.userId, fresh);
      return NextResponse.json({ data: fresh });
    }

    const updated = await mutateLifePilotData((current) => ({
      ...current,
      profile: {
        ...current.profile,
        ...(body.profile || {}),
      },
    }));

    return NextResponse.json({ data: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update state' },
      { status: 500 }
    );
  }
}
