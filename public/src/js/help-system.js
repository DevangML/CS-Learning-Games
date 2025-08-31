(function(){
  function createModal() {
    if (document.getElementById('help-modal')) return;
    const d = document.createElement('div');
    d.id = 'help-modal';
    d.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.5);z-index:10002;';
    d.innerHTML = `
      <div style="background:#fff;max-width:640px;width:92%;border-radius:10px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,0.25);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0">❓ Help & Shortcuts</h3>
          <button id="help-close" class="btn btn-secondary" style="margin-left:8px">Close</button>
        </div>
        <div style="margin-top:10px;color:#445;">
          <p>Welcome to SQL Mastery Quest! Tips:</p>
          <ul>
            <li>Table/column names are matched case-insensitively — focus on concepts.</li>
            <li>Use Demo Mode to explore quickly without signing in.</li>
            <li>Quick Quiz gives you 5 random questions with a 60s timer.</li>
            <li>Keyboard: <code>?</code> to open this help, <code>Esc</code> to close.</li>
          </ul>
        </div>
      </div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) hide(); });
    d.querySelector('#help-close').addEventListener('click', hide);
  }
  function show() { createModal(); const d = document.getElementById('help-modal'); if (d) d.style.display='flex'; }
  function hide() { const d = document.getElementById('help-modal'); if (d) d.style.display='none'; }
  document.addEventListener('keydown', (e)=>{ if (e.key === '?') show(); if (e.key === 'Escape') hide(); });
  window.helpSystem = { open: show, close: hide };
})();
