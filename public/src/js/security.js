// Add CSRF header to same-origin mutating requests and register SW
(function(){
  function getCookie(name) {
    return document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.split('=')[1] || '';
  }

  const origFetch = window.fetch;
  window.fetch = function(input, init = {}) {
    try {
      const url = typeof input === 'string' ? input : (input?.url || '');
      const method = (init.method || 'GET').toUpperCase();
      const sameOrigin = url.startsWith('/') || url.startsWith(window.location.origin);
      if (sameOrigin && method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
        const token = decodeURIComponent(getCookie('csrf_token') || '');
        init.headers = new Headers(init.headers || {});
        if (token) init.headers.set('X-CSRF-Token', token);
        if (!init.credentials) init.credentials = 'same-origin';
      }
    } catch {}
    return origFetch(input, init);
  };

  // Register service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('/sw.js').catch(()=>{});
    });
  }
})();

