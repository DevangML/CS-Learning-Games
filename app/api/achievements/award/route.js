import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../../../lib/api-helpers';
import { addAchievement } from '../../../../../lib/vercel-kv';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const user = await getAuthUser(request);
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  try {
    const body = await request.json();
    const list = await addAchievement(user.id, { type: body.type, title: body.title });
    return NextResponse.json({ success: true, achievements: list });
  } catch (e) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

