(function(){
  function loadScript(src){
    return new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = src; s.async = true; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  async function loadMonacoBase(){
    if (window.monaco) return true;
    // AMD loader for monaco
    var base = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs';
    await loadScript(base + '/loader.js');
    return new Promise(function(resolve){
      /* global require */
      window.require.config({ paths: { 'vs': base } });
      window.require(['vs/editor/editor.main'], function(){ resolve(true); });
    });
  }
  window.loadMonaco = loadMonacoBase;
})();
