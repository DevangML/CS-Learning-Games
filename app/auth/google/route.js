import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  // Bridge legacy route to NextAuth sign-in on same host
  return NextResponse.redirect('/api/auth/signin?provider=google');
}
