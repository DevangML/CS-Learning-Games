(function(){
  const PREF_KEY = 'smq_use_monaco';
  let editor = null;

  function schemaCompletions() {
    const items = [];
    try {
      const schema = window.SCHEMA || {};
      Object.keys(schema).forEach((table) => {
        items.push({ label: table, kind: 7, insertText: table, detail: 'table' });
        const cols = (schema[table] && schema[table].columns) ? Object.keys(schema[table].columns) : [];
        cols.forEach((c)=> items.push({ label: c, kind: 5, insertText: c, detail: table + '.' + c }));
      });
    } catch {}
    return items;
  }

  function applyTheme() {
    if (!window.monaco) return;
    const dark = document.body.classList.contains('theme-dark');
    window.monaco.editor.setTheme(dark ? 'vs-dark' : 'vs');
  }

  async function enableMonaco() {
    if (editor) return;
    const ok = await (window.loadMonaco ? window.loadMonaco() : Promise.resolve(false));
    if (!ok && !window.monaco) return;

    const ta = document.getElementById('sqlInput');
    if (!ta || !ta.parentNode) return;
    ta.style.display = 'none';

    const holder = document.createElement('div');
    holder.id = 'monaco-sql';
    holder.style.cssText = 'height:240px;border:1px solid #e0e6f0;border-radius:8px;';
    ta.parentNode.insertBefore(holder, ta);

    editor = window.monaco.editor.create(holder, {
      value: ta.value || '',
      language: 'sql',
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
    });
    editor.onDidChangeModelContent(()=>{
      ta.value = editor.getValue();
    });

    try {
      window.monaco.languages.registerCompletionItemProvider('sql', {
        provideCompletionItems: function(){
          const suggestions = schemaCompletions();
          return { suggestions: suggestions.map(x=>({
            label: x.label,
            kind: x.kind,
            insertText: x.insertText,
            detail: x.detail
          })) };
        }
      });
    } catch {}

    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function addToggleButton(){
    const group = document.querySelector('.button-group');
    if (!group || document.getElementById('toggleAdvancedEditor')) return;
    const btn = document.createElement('button');
    btn.id = 'toggleAdvancedEditor';
    btn.className = 'btn btn-secondary';
    btn.textContent = '🧠 Advanced Editor';
    btn.onclick = async function(){
      localStorage.setItem(PREF_KEY, '1');
      await enableMonaco();
    };
    group.appendChild(btn);
  }

  document.addEventListener('DOMContentLoaded', async function(){
    addToggleButton();
    if (localStorage.getItem(PREF_KEY) !== '0') {
      if (!localStorage.getItem(PREF_KEY)) localStorage.setItem(PREF_KEY, '1');
      if (!window.loadMonaco) {
        const s = document.createElement('script');
        s.src = '/src/js/monaco-loader.js';
        s.onload = enableMonaco;
        document.head.appendChild(s);
      } else {
        enableMonaco();
      }
    }
  });

  window.enableAdvancedEditor = async function(){
    localStorage.setItem(PREF_KEY, '1');
    if (!window.loadMonaco) {
      const s = document.createElement('script');
      s.src = '/src/js/monaco-loader.js';
      s.onload = enableMonaco;
      document.head.appendChild(s);
    } else {
      await enableMonaco();
    }
  };
})();
