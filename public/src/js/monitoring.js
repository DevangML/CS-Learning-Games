// Minimal client-side monitoring (no external services)
(function(){
  // Basic error capture to console with context
  window.addEventListener('error', function(e){
    try {
      const info = {
        type: 'error',
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        ts: new Date().toISOString(),
      };
      console.error('[SMQ ClientError]', info);
    } catch {}
  });

  window.addEventListener('unhandledrejection', function(e){
    try {
      const info = {
        type: 'unhandledrejection',
        reason: (e.reason && (e.reason.message || e.reason.toString())) || 'unknown',
        ts: new Date().toISOString(),
      };
      console.error('[SMQ ClientPromiseError]', info);
    } catch {}
  });

  // Navigation timing snapshot for quick perf checks
  window.addEventListener('load', function(){
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      if (!nav) return;
      const metrics = {
        ttfb: nav.responseStart, // ms from start to first byte
        domInteractive: nav.domInteractive,
        domContentLoaded: nav.domContentLoadedEventEnd,
        load: nav.loadEventEnd,
      };
      console.info('[SMQ Perf]', metrics);
    } catch {}
  });
})();

