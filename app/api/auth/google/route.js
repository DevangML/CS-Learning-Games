import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Build an absolute URL for NextResponse.redirect (relative URLs are not allowed)
  const url = new URL('/api/auth/signin?provider=google', request.url);
  return NextResponse.redirect(url);
}
