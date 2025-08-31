import { NextResponse } from 'next/server';

export function middleware(request) {
  // Redirect base route to SPA index for consistent entry
  if (request.nextUrl.pathname === '/') {
    const url = new URL('/index.html', request.url);
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  // Security headers
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'no-referrer');
  res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  // Cache control for API
  if (request.nextUrl.pathname.startsWith('/api')) {
    res.headers.set('Cache-Control', 'no-store');
  }
  // Ensure CSRF cookie exists for same-origin SPA POSTs
  try {
    const hasCsrf = request.cookies.get('csrf_token');
    if (!hasCsrf) {
      const token = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
        ? globalThis.crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
      const xfProto = request.headers.get('x-forwarded-proto') || '';
      const isSecure = request.nextUrl.protocol === 'https:' || xfProto.includes('https');
      res.cookies.set('csrf_token', token, {
        path: '/',
        httpOnly: false, // must be readable by client to echo
        sameSite: 'Lax',
        secure: isSecure,
        maxAge: 60 * 60 * 24 * 7,
      });
    }
  } catch {}
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets/|src/).*)'],
};
