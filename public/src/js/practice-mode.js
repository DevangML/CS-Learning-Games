// Free-form SQL Practice Mode
(function(){
  let history = [];
  let practiceActive = false;

  function ensureRunButton() {
    const group = document.querySelector('.button-group');
    if (!group) return;
    let btn = document.getElementById('runFreeQueryBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'runFreeQueryBtn';
      btn.className = 'btn btn-primary';
      btn.textContent = '▶️ Run Query';
      btn.onclick = runFreeQuery;
      group.insertBefore(btn, group.firstChild);
    }
  }

  async function runFreeQuery() {
    const ta = document.getElementById('sqlInput');
    const out = document.getElementById('resultArea');
    if (!ta || !out) return;
    const query = (ta.value || '').trim();
    if (!query) return;

    // Save to history
    history.unshift({ q: query, t: Date.now() });
    if (history.length > 20) history.pop();

    // Call server execute API (auth required)
    try {
      if (window.app && typeof window.app.showLoading === 'function') window.app.showLoading('Running query...');
      const res = await fetch('/execute-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await res.json();
      renderResults(data, out);
    } catch (e) {
      out.innerHTML = `<div class="error">Error: ${e.message}</div>`;
    } finally {
      if (window.app && typeof window.app.hideLoading === 'function') window.app.hideLoading();
    }
  }

  function renderResults(data, container) {
    if (!data || !data.success) {
      container.innerHTML = `<div class="error">${(data && data.message) || 'Query failed'}</div>`;
      return;
    }
    const rows = data.results || [];
    if (!rows.length) {
      container.innerHTML = '<div class="info">Query OK, no rows returned.</div>';
      return;
    }
    const cols = Object.keys(rows[0]);
    const thead = `<thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead>`;
    const tbody = `<tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td>${r[c]}</td>`).join('')}</tr>`).join('')}</tbody>`;
    container.innerHTML = `<div class="table-scroll"><table class="results-table">${thead}${tbody}</table></div>`;
  }

  function showTip() {
    const editor = document.querySelector('.sql-editor');
    if (!editor) return;
    if (document.getElementById('practice-tip')) return;
    const tip = document.createElement('div');
    tip.id = 'practice-tip';
    tip.style.cssText = 'margin:8px 0;color:#555;font-size:12px;';
    tip.textContent = 'Tip: Table/column names are matched case-insensitively here — focus on concepts.';
    editor.parentNode.insertBefore(tip, editor.nextSibling);
  }

  function enablePracticeMode() {
    practiceActive = true;
    ensureRunButton();
    showTip();
  }

  // Expose
  window.enablePracticeMode = enablePracticeMode;
  window.runFreeQuery = runFreeQuery;
})();

