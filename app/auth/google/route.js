import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  // Bridge legacy route to NextAuth sign-in
  const url = new URL(request.url);
  const dest = new URL('/api/auth/signin?provider=google', url.origin);
  return NextResponse.redirect(dest);
}
