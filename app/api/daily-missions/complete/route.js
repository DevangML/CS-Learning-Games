import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../../lib/api-helpers';
import { completeDailyMission } from '../../../../lib/vercel-kv';
import { requireCsrf } from '../../../../lib/csrf';
import { startServerTiming, applyServerTiming } from '../../../../lib/server-timing';

export const runtime = 'nodejs';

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
    const { level_id, question_id } = await request.json();
    const today = new Date().toISOString().split('T')[0];
    const result = await completeDailyMission(user.id, level_id, question_id, today);
    const res = NextResponse.json({ success: true, completed_count: result.completed_count });
    return applyServerTiming(res, st);
  } catch (e) {
    const res = NextResponse.json({ error: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}
