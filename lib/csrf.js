// Lightweight CSRF helpers for same-origin SPA API calls
// Strategy: double-submit cookie. Middleware sets a lax cookie `csrf_token`.
// Clients must echo it in the `X-CSRF-Token` header for state-changing requests.

export function parseCookies(cookieHeader = '') {
  const out = {};
  cookieHeader.split(';').forEach((p) => {
    const [k, ...rest] = p.trim().split('=');
    if (!k) return;
    out[k] = decodeURIComponent(rest.join('='));
  });
  return out;
}

export function getCsrfFromRequest(request) {
  try {
    const cookie = request.headers.get('cookie') || '';
    const cookies = parseCookies(cookie);
    const header = request.headers.get('x-csrf-token') || '';
    const token = cookies['csrf_token'] || '';
    return { cookieToken: token, headerToken: header };
  } catch {
    return { cookieToken: '', headerToken: '' };
  }
}

export function requireCsrf(request) {
  // Only enforce on unsafe methods
  const method = (request.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const { cookieToken, headerToken } = getCsrfFromRequest(request);
  if (!cookieToken || !headerToken) return false;
  return cookieToken === headerToken;
}

