import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Forward code/state from legacy path to NextAuth callback
  const url = new URL(request.url);
  const dest = new URL('/api/auth/callback/google', url.origin);
  dest.search = url.search;
  return NextResponse.redirect(dest);
}
