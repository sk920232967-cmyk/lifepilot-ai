import { NextResponse } from 'next/server';
import { mutateLifePilotData } from '@/lib/data-service';
import { VaultNote } from '@/types/lifepilot';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const nowIso = new Date().toISOString();
    const note: VaultNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: String(body.title || '').trim(),
      content: String(body.content || ''),
      category: body.category || 'Note',
      resource_url: body.resource_url || '',
      goal_id: body.goal_id || null,
      tags: Array.isArray(body.tags)
        ? body.tags
        : String(body.tags || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
      created_at: nowIso,
      updated_at: nowIso,
    };
    if (!note.title) {
      return NextResponse.json({ error: 'Note title is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      vault_notes: [note, ...(cur.vault_notes || [])],
    }), false);
    return NextResponse.json({ note, data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create note' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'Note id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      vault_notes: (cur.vault_notes || []).map((n) =>
        n.id === id ? { ...n, ...updates, updated_at: new Date().toISOString() } : n
      ),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update note' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Note id is required' }, { status: 400 });
    }
    const data = await mutateLifePilotData((cur) => ({
      ...cur,
      vault_notes: (cur.vault_notes || []).filter((n) => n.id !== id),
    }), false);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete note' },
      { status: 500 }
    );
  }
}
