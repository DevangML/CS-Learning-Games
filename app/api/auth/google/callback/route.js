import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Redirect legacy callback path to NextAuth's handler on same host, preserving query string (code, state)
  const url = new URL(request.url);
  const destPath = '/api/auth/callback/google' + (url.search || '');
  return NextResponse.redirect(destPath);
}
