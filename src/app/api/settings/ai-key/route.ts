import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const hasCookieKey = Boolean(cookieStore.get('lifepilot_ai_key')?.value);
  const hasEnvKey = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);
  const provider =
    cookieStore.get('lifepilot_ai_provider')?.value ||
    (process.env.GEMINI_API_KEY
      ? 'gemini'
      : process.env.OPENAI_API_KEY
      ? 'openai'
      : 'builtin');

  return NextResponse.json({
    configured: hasCookieKey || hasEnvKey,
    provider,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const apiKey = String(body.apiKey || '').trim();
    const provider = String(body.provider || 'gemini');

    const cookieStore = await cookies();
    if (!apiKey) {
      cookieStore.delete('lifepilot_ai_key');
      cookieStore.delete('lifepilot_ai_provider');
      return NextResponse.json({ configured: false, provider: 'builtin' });
    }

    cookieStore.set('lifepilot_ai_key', apiKey, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    cookieStore.set('lifepilot_ai_provider', provider, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({ configured: true, provider });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save AI configuration' },
      { status: 500 }
    );
  }
}
