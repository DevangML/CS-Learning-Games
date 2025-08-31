import { NextResponse } from 'next/server';
import { encode, cookieOptions } from '../../../../lib/session';
import { getUserById, createUser, updateUserLogin } from '../../../../lib/vercel-kv';
import { rateLimit } from '../../../../lib/rate-limit';
import { requireCsrf } from '../../../../lib/csrf';
import { startServerTiming, applyServerTiming } from '../../../../lib/server-timing';

export const runtime = 'nodejs';

export async function POST(request) {
  const st = startServerTiming();
  if (!requireCsrf(request)) {
    const res = NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
    return applyServerTiming(res, st);
  }
  const allowed = await rateLimit(request, 'auth-demo', 5, 60);
  if (!allowed) {
    const res = NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    return applyServerTiming(res, st);
  }
  try {
    console.log('Demo auth POST request received');
    console.log('Environment check - SESSION_SECRET exists:', !!process.env.SESSION_SECRET);
    console.log('Environment check - KV_REST_API_URL exists:', !!process.env.KV_REST_API_URL);
    
    let user = await getUserById('demo_user_123');
    if (!user) {
      console.log('Creating new demo user');
      user = await createUser({
        google_id: 'demo_user_123',
        name: 'Demo User',
        email: 'demo@sqlquest.com',
        avatar: 'https://via.placeholder.com/40',
      });
    } else {
      console.log('Demo user found:', user.id);
    }
    
    await updateUserLogin('demo_user_123');

    const secret = process.env.SESSION_SECRET || 'sql-mastery-quest-secret';
    const token = encode({ sub: user.google_id, name: user.name, email: user.email }, secret);

    const res = NextResponse.json({ user, message: 'Demo mode activated' });
    res.headers.set('Set-Cookie', `auth_token=${token}; ${cookieOptions({})}`);
    return applyServerTiming(res, st);
  } catch (e) {
    console.error('Demo auth error:', e.message, e.stack);
    const res = NextResponse.json({ error: 'Demo setup failed', details: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}
