import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../../lib/api-helpers';
import { getUserProgress, upsertUserProgress } from '../../../../lib/vercel-kv';
import { requireCsrf } from '../../../../lib/csrf';
import { startServerTiming, applyServerTiming } from '../../../../lib/server-timing';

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
    const progress = await getUserProgress(user.id);
    const res = NextResponse.json({ progress: progress || [] });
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
    const body = await request.json();
    const { level_id, question_id, completed, xp_earned, hints_used } = body;
    const totals = await upsertUserProgress(user.id, {
      level_id,
      question_id,
      completed,
      xp_earned,
      hints_used,
    });
    const res = NextResponse.json({ success: true, ...totals });
    return applyServerTiming(res, st);
  } catch (e) {
    const res = NextResponse.json({ error: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}
