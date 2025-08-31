(function(){
  const THEME_KEY = 'smq_theme';
  function apply(theme) {
    const body = document.body;
    if (!body) return;
    if (theme === 'dark') body.classList.add('theme-dark');
    else body.classList.remove('theme-dark');
  }
  const themeManager = {
    current: null,
    load() {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) this.current = saved;
      else this.current = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
      apply(this.current);
    },
    toggle() {
      this.current = (this.current === 'dark') ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, this.current);
      apply(this.current);
    }
  };
  document.addEventListener('DOMContentLoaded', () => themeManager.load());
  window.themeManager = themeManager;
})();
