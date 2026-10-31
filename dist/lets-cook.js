(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let audioContext;
  // A tiny synthesized rubber squish: no downloads, autoplay, or hover audio.
  function playSquish() {
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      audioContext ||= new AudioEngine();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const now = audioContext.currentTime;
      const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * .15), audioContext.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const noise = audioContext.createBufferSource();
      noise.buffer = buffer;
      const filter = audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + .07);
      filter.frequency.exponentialRampToValueAtTime(800, now + .15);
      const volume = audioContext.createGain();
      volume.gain.setValueAtTime(0, now);
      volume.gain.linearRampToValueAtTime(.12, now + .015);
      volume.gain.exponentialRampToValueAtTime(.001, now + .15);
      noise.connect(filter);
      filter.connect(volume);
      volume.connect(audioContext.destination);
      noise.onended = () => { noise.disconnect(); filter.disconnect(); volume.disconnect(); };
      noise.start(now);
      noise.stop(now + .15);
    } catch { /* Audio availability must never block the contact action. */ }
  }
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
      playSquish();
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
