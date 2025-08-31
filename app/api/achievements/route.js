import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../lib/api-helpers';
import { getUserAchievements } from '../../../lib/vercel-kv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = await getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  try {
    const list = await getUserAchievements(user.id);
    return NextResponse.json(list);
  } catch (e) {
    return NextResponse.json([], { status: 200 });
  }
}

