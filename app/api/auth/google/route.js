import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Delegate to NextAuth's signin flow using the current origin
  const url = new URL(request.url);
  const dest = new URL('/api/auth/signin?provider=google', url.origin);
  return NextResponse.redirect(dest);
}
