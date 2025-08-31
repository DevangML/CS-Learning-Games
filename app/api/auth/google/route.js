import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  // Use a relative redirect so host/port is not hardcoded (works on Render, Vercel, local)
  return NextResponse.redirect('/api/auth/signin?provider=google');
}
