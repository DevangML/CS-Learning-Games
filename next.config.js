/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ensure serverless functions run on Node (needed for sqlite)
  experimental: {
    // Keep this empty unless needed; using route-level runtime flags
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://*.googleapis.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-src 'self' https://accounts.google.com; connect-src 'self' https://*.googleapis.com https://accounts.google.com;",
          },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(), microphone=(), camera=(), interest-cohort=()'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'no-referrer'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin'
          },
          {
            key: 'Cross-Origin-Resource-Policy',
            value: 'same-origin'
          },
          {
            key: 'Timing-Allow-Origin',
            value: '*'
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // Always serve SPA index for root path
      {
        source: '/',
        destination: '/index.html',
      },
      // Map legacy auth endpoints to App Router API routes
      {
        source: '/auth/:path*',
        destination: '/api/auth/:path*',
      },
      // Legacy execute-query endpoint
      {
        source: '/execute-query',
        destination: '/api/execute-query',
      },
      // Legacy test-connection path (non-API)
      {
        source: '/test-connection',
        destination: '/api/test-connection',
      },
      // SPA fallback: send non-API/non-static routes to index.html
      {
        source: '/((?!api|_next|assets|src|favicon\\.ico|.*\\..*).*)',
        destination: '/index.html',
      },
    ];
  },
};

module.exports = nextConfig;
