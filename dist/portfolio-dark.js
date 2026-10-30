(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll('.featured-cover,.paired-studies,.interactive-study,.history-presentation,.invite-gallery,.cover-grid');
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { if (!reduced.matches) e.target.classList.add('enter'); observer.unobserve(e.target); }
  }), { threshold:.08 });
  targets.forEach(el => observer.observe(el));
  const dialog = document.querySelector('.image-dialog');
  let lastTrigger;
  document.querySelectorAll('[data-full-image]').forEach(button => button.addEventListener('click', () => {
    if (!dialog) return;
    lastTrigger = button;
    const img = dialog.querySelector('img');
    img.src = button.dataset.fullImage; img.hidden = false;
    img.alt = button.getAttribute('aria-label') || 'Full design screen';
    dialog.showModal(); dialog.scrollTop = 0;
  }));
  dialog?.querySelector('.close-dialog')?.addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => lastTrigger?.focus());
  const study = document.querySelector('[data-home-study]');
  if (!study) return;
  const states = {
    today: { source:'home', height:1691, main:0, detail:115, title:'Today’s tasks' },
    completed: { source:'completed', height:1691, main:0, detail:115, title:'Completed tasks' },
    tomorrow: { source:'home', height:1691, main:360, detail:540, title:'Plan tomorrow' },
    spaces: { source:'home', height:1691, main:610, detail:790, title:'Active Spaces' }
  };
  study.querySelectorAll('[data-home-state]').forEach(button => button.addEventListener('click', () => {
    const state = states[button.dataset.homeState];
    study.querySelectorAll('[data-home-state]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const main = study.querySelector('[data-live-main]');
    main.src = `light-screens/${state.source}.png`;
    main.alt = state.title;
    const nav=study.querySelector('[data-live-nav]'); if(nav) nav.src=main.src;
    
    
    
    const content=main.closest('.editorial-content'); main.closest('.editorial-display').scrollTop=0; if(content) content.style.height=`${state.height-94}px`;
  }));
})();
