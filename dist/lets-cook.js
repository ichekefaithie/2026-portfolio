(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.cook-cta').forEach(link => {
    let busy = false, pointerType = '', resetTimer, emailTimer;
    const reset = () => {
      clearTimeout(resetTimer);
      link.classList.remove('is-tapped', 'is-clicked', 'is-steaming');
      busy = false;
    };
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || !hover.matches || reduced.matches) return;
      link.classList.add('is-hovered');
      if (!busy) link.classList.add('is-steaming');
    });
    link.addEventListener('pointerleave', () => {
      link.classList.remove('is-hovered');
      if (!busy) link.classList.remove('is-steaming');
    });
    link.addEventListener('pointerdown', event => { pointerType = event.pointerType; });
    link.addEventListener('pointercancel', () => { pointerType = ''; });
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (busy) { event.preventDefault(); return; }
      const touch = event.detail > 0 && (pointerType === 'touch' || pointerType === 'pen');
      pointerType = '';
      if (reduced.matches) return; // Native mail link, with no decorative movement or delay.
      busy = true;
      link.classList.remove('is-steaming');
      void link.offsetWidth;
      link.classList.add('is-steaming', touch ? 'is-tapped' : 'is-clicked');
      resetTimer = setTimeout(reset, 560);
      if (touch) {
        event.preventDefault();
        // Let the single tap sequence finish, then open the email action directly.
        clearTimeout(emailTimer);
        emailTimer = setTimeout(() => { window.location.href = link.href; }, 560);
      }
      // Desktop and keyboard activation retain native mailto behavior.
    });
    reduced.addEventListener('change', () => { reset(); link.classList.remove('is-hovered'); });
    window.addEventListener('pagehide', () => { reset(); clearTimeout(emailTimer); });
  });
})();
