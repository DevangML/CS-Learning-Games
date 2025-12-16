import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Bridge legacy route to NextAuth sign-in on same host using an absolute URL
  const url = new URL('/api/auth/signin?provider=google', request.url);
  return NextResponse.redirect(url);
}
