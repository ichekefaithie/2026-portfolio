(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.cook-cta').forEach(link => {
    let busy = false, pointerType = '', resetTimer, navigationTimer;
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
      const target = link.hash && document.getElementById(link.hash.slice(1));
      if (target) event.preventDefault();
      const touch = event.detail > 0 && (pointerType === 'touch' || pointerType === 'pen');
      pointerType = '';
      if (!reduced.matches) {
        busy = true;
        link.classList.remove('is-steaming');
        // Restart the same two SVG wisps, with no accumulating animation instances.
        void link.offsetWidth;
        link.classList.add('is-steaming', touch ? 'is-tapped' : 'is-clicked');
        resetTimer = setTimeout(reset, 560);
      }
      if (target) {
        const navigate = () => {
          target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
          history.replaceState(null, '', link.hash);
          // Place keyboard focus at the destination without a second scroll.
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        };
        clearTimeout(navigationTimer);
        // A short head start makes the tap visible before the button scrolls away.
        navigationTimer = setTimeout(navigate, touch && !reduced.matches ? 180 : 0);
      }
    });
    reduced.addEventListener('change', () => { reset(); link.classList.remove('is-hovered'); });
    window.addEventListener('pagehide', () => { reset(); clearTimeout(navigationTimer); });
  });
})();
