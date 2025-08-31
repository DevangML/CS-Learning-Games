import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const uptime = process.uptime();
    const ts = new Date().toISOString();
    return NextResponse.json({ ok: true, ts, uptime });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

