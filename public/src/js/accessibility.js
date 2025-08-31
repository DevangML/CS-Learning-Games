(function(){
  // Move focus to main on route changes for screen readers
  function focusMain() {
    const main = document.getElementById('main') || document.querySelector('[role="main"]');
    if (!main) return;
    main.setAttribute('tabindex','-1');
    main.focus({ preventScroll: false });
  }
  // Listen to navigation
  window.addEventListener('popstate', focusMain);
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-route]');
    if (link) setTimeout(focusMain, 50);
  });
})();
