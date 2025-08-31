import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../lib/api-helpers';
import { getDailyReflection, saveDailyReflection } from '../../../lib/vercel-kv';
import { requireCsrf } from '../../../lib/csrf';
import { startServerTiming, applyServerTiming } from '../../../lib/server-timing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const st = startServerTiming();
  const user = await getAuthUser(request);
  if (!user) {
    const res = NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    return applyServerTiming(res, st);
  }
  try {
    const today = new Date().toISOString().split('T')[0];
    const reflection = await getDailyReflection(user.id, today);
    const res = NextResponse.json(reflection || null);
    return applyServerTiming(res, st);
  } catch (e) {
    const res = NextResponse.json({ error: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}

export async function POST(request) {
  const st = startServerTiming();
  if (!requireCsrf(request)) {
    const res = NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
    return applyServerTiming(res, st);
  }
  const user = await getAuthUser(request);
  if (!user) {
    const res = NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    return applyServerTiming(res, st);
  }
  try {
    const { takeaway } = await request.json();
    if (!takeaway || !takeaway.trim()) {
      const res = NextResponse.json({ error: 'Takeaway is required' }, { status: 400 });
      return applyServerTiming(res, st);
    }
    const today = new Date().toISOString().split('T')[0];
    await saveDailyReflection(user.id, takeaway.trim(), today);
    const res = NextResponse.json({ success: true, message: 'Daily reflection saved!' });
    return applyServerTiming(res, st);
  } catch (e) {
    const res = NextResponse.json({ error: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}
