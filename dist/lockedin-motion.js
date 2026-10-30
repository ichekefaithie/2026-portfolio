/* Native motion studies using real Figma exports. Swap assets in lockedin-assets.json;
   every crop and interaction coordinate below uses the original 390px screen width. */
(async () => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  const toggle = document.querySelector('.motion-toggle');
  const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const mix = (a, b, t) => a + (b - a) * t;
  const films = [...document.querySelectorAll('[data-film-video]')];
  const filmObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    const video = entry.target;
    video.dataset.visible = String(entry.isIntersecting);
    if (entry.isIntersecting && !paused && !document.hidden) video.play().catch(() => {});
    else video.pause();
  }), { threshold: .15 });
  films.forEach(video => {
    if (matchMedia('(max-width: 767px)').matches && video.closest('[data-film]')?.dataset.film !== 'cover') video.poster = video.poster.replace('-poster.jpg', '-mobile-poster.jpg');
    filmObserver.observe(video);
    video.closest('.film-stage')?.querySelector('.replay')?.addEventListener('click', () => {
      video.currentTime = 0; video.loop = !paused; video.play().catch(() => {});
    });
  });
  function syncFilms() {
    films.forEach(video => {
      if (!paused && video.dataset.visible === 'true' && !document.hidden) { video.loop = true; video.play().catch(() => {}); }
      else video.pause();
    });
  }
  let assets;
  try {
    const response = await fetch('lockedin-assets.json');
    if (!response.ok) throw Error('Screens unavailable');
    assets = (await response.json()).screens;
  } catch {
    document.querySelectorAll('[data-player],[data-static]').forEach(el => {
      el.innerHTML = '<div class="asset-error">The design preview couldn’t load. Please refresh to try again.</div>';
    });
    const error = document.querySelector('#motion-error'); if (error) error.textContent = 'Design previews could not load.';
    if (toggle) toggle.hidden = true;
    return;
  }
  const definitions = {
    cover: { duration: 4500, once: true, keys: [{ at:0, screen:'home', y:0 }, { at:2200, screen:'completed', y:0, tap:[190,202] }] },
    hero: { duration: 11800, keys: [
      { at:0, screen:'home', y:0 }, { at:2400, screen:'completed', y:0, tap:[190,202] },
      { at:4700, screen:'home', y:0 }, { at:6200, screen:'home', y:610, scroll:true },
      { at:8700, screen:'space', y:0, tap:[333,244] }, { at:10600, screen:'space', y:210, scroll:true }
    ] },
    ownership: { duration: 8500, keys: [
      { at:0, screen:'spaces', y:0, label:'Your Spaces' },
      { at:3000, screen:'progress', y:0, tap:[235,751], label:'Your progress' },
      { at:5500, screen:'progress', y:480, scroll:true, label:'Your progress' }
    ] },
    home: { duration: 13200, keys: [
      { at:0, screen:'home', y:0, label:'Today’s tasks' },
      { at:2400, screen:'completed', y:0, tap:[190,202], label:'Completed tasks' },
      { at:4700, screen:'home', y:0, label:'Active Spaces on Home' },
      { at:6500, screen:'home', y:610, scroll:true, label:'Active Spaces on Home' },
      { at:9300, screen:'space', y:0, tap:[333,244], label:'Inside the Space' },
      { at:11100, screen:'space', y:180, scroll:true, label:'Inside the Space' }
    ] },
    invite: { duration: 8000, keys: [
      { at:0, screen:'invite', y:0, label:'Invite by email' },
      { at:3000, screen:'sent', y:0, tap:[195,306], label:'Pending invitations' },
      { at:5300, screen:'sent', y:150, scroll:true, label:'Confirmation above the screen' }
    ] }
  };
  function image(name, alt = '') {
    const img = document.createElement('img');
    img.src = assets[name].src; img.alt = alt; img.draggable = false;
    return img;
  }
  function device(el, names) {
    const hardware = document.createElement('div'); hardware.className = 'phone-hardware'; hardware.setAttribute('aria-hidden','true');
    hardware.innerHTML = '<i class="phone-island"></i><i class="phone-time">9:41</i><i class="phone-battery"></i><i class="phone-volume"></i><i class="phone-power"></i>';
    el.append(hardware);
    const screen = document.createElement('div'); screen.className = 'device-screen';
    const layers = {};
    names.forEach(name => {
      const layer = document.createElement('div'); layer.className = 'screen-layer';
      const img = image(name); layer.append(img);
      const nav = document.createElement('div'); nav.className = 'device-nav'; nav.append(image(name)); layer.append(nav);
      layer.style.opacity = '0'; screen.append(layer); layers[name] = { layer, img };
    });
    const pointer = document.createElement('div'); pointer.className = 'tap'; pointer.setAttribute('aria-hidden', 'true');
    pointer.innerHTML = '<div class="tap-ring"></div>'; screen.append(pointer); el.append(screen);
    return { layers, pointer };
  }
  const setCrop = (item, y, el) => {
    const width = item.layer.clientWidth;
    y = Math.min(y, Math.max(0, (item.img.naturalHeight || 2000) - 794));
    item.img.style.transform = `translateY(${-y * width / 390}px)`;
  };
  document.querySelectorAll('[data-static]').forEach(el => {
    const name = el.dataset.static;
    const d = device(el, [name]); d.layers[name].layer.style.opacity = '1';
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', assets[name].alt);
  });
  const scenes = [];
  document.querySelectorAll('[data-scene]').forEach(root => {
    const def = definitions[root.dataset.scene]; if (!def) return;
    const el = root.querySelector('[data-player]'); if (!el) return;
    const names = [...new Set(def.keys.map(x => x.screen))];
    const d = device(el, names);
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', assets[def.keys[0].screen].alt);
    const scene = { root, def, el, ...d, time:0, last:0, visible:false, label:'', status:root.querySelector('[data-status]') };
    scenes.push(scene);
    root.querySelector('.replay')?.addEventListener('click', () => {
      scene.time = 0; scene.last = 0; scene.previewUntil = performance.now() + def.duration;
      render(scene, 0);
    });
  });
  function render(s, t) {
    const keys = s.def.keys;
    let index = 0;
    for (let i = 1; i < keys.length; i++) if (t >= keys[i].at) index = i;
    const key = keys[index], previous = keys[Math.max(0, index - 1)];
    const elapsed = t - key.at;
    const same = previous.screen === key.screen;
    const transition = index ? ease(elapsed / (key.scroll ? 1300 : 600)) : 1;
    Object.values(s.layers).forEach(x => { x.layer.style.opacity = '0'; x.layer.style.transform = 'none'; });
    const current = s.layers[key.screen];
    const crop = same && key.scroll ? mix(previous.y, key.y, transition) : key.y;
    setCrop(current, crop, s.el);
    current.layer.style.opacity = '1';
    if (index && !same && transition < 1) {
      const old = s.layers[previous.screen]; setCrop(old, previous.y, s.el);
      old.layer.style.opacity = String(1 - transition);
      old.layer.style.transform = `translateX(${-18 * transition}px) scale(${1 - .025 * transition})`;
      current.layer.style.opacity = String(transition);
      current.layer.style.transform = `translateX(${24 * (1 - transition)}px) scale(${.975 + .025 * transition})`;
    }
    let action = keys.find(k => k.tap && t >= k.at - 1000 && t <= k.at + 550);
    const pointer = s.pointer, ring = pointer.firstChild;
    if (action && !reduced.matches) {
      const approach = ease((t - action.at + 1000) / 750);
      const x = action.tap[0] + (1 - approach) * 60;
      const y = action.tap[1] + (1 - approach) * 55;
      pointer.style.left = `${x / 390 * 100}%`; pointer.style.top = `${y / 794 * 100}%`;
      pointer.style.opacity = String(ease((t - action.at + 1000) / 200) * (1 - ease((t - action.at - 260) / 290)));
      const press = ease((t - action.at + 100) / 220);
      pointer.style.transform = `scale(${1 - .22 * Math.sin(press * Math.PI)})`;
      const pulse = Math.max(0, (t - action.at + 80) / 650);
      ring.style.transform = `scale(${.5 + pulse * 1.8})`; ring.style.opacity = String(pulse > 0 && pulse < 1 ? .8 * (1 - pulse) : 0);
    } else pointer.style.opacity = '0';
    if (s.status && key.label && key.label !== s.label) { s.status.textContent = key.label; s.label = key.label; }
    if (s.root.dataset.scene === 'home') {
      const img = s.root.querySelector('[data-focus-image]');
      const isSpace = index >= 3;
      const source = key.screen === 'completed' ? 'completed' : 'home';
      if (!img.src.endsWith(assets[source].src)) img.src = assets[source].src;
      // Detail follows the same screen: first the checklist, then the Space preview.
      const yy = isSpace ? 790 : 115;
      img.style.transform = `translateY(${-yy / assets[source].height * 100}%)`;
    }
    if (s.root.dataset.scene === 'invite') {
      const a = s.root.querySelector('[data-invite-before]');
      const b = s.root.querySelector('[data-invite-after]');
      const f = s.root.querySelector('[data-feedback]');
      const sent = ease((t - 3000) / 600);
      a.style.opacity = String(1 - sent); b.style.opacity = String(sent);
      b.style.transform = `translateY(${12 * (1 - sent)}px)`;
      const feedback = ease((t - 3550) / 500);
      f.style.opacity = String(feedback); f.style.transform = `translateY(${12 * (1 - feedback)}px)`;
    }
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    const s = scenes.find(x => x.root === entry.target); if (!s) return;
    s.visible = entry.isIntersecting; s.last = 0; if (s.visible) s.root.classList.add('is-visible');
  }), { threshold:.12 });
  scenes.forEach(s => { render(s, 0); observer.observe(s.root); });
  function updateToggle() {
    syncFilms();
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.innerHTML = paused ? 'Play motion <span aria-hidden="true">▷</span>' : 'Pause motion <span aria-hidden="true">Ⅱ</span>';
  }
  toggle?.addEventListener('click', () => { paused = !paused; scenes.forEach(s => s.last = 0); updateToggle(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; scenes.forEach(s => s.last = 0); updateToggle(); });
  document.addEventListener('visibilitychange', () => { scenes.forEach(s => s.last = 0); syncFilms(); });
  updateToggle();
  function frame(now) {
    scenes.forEach(s => {
      const manuallyPlaying = s.previewUntil > now;
      if (!s.visible || document.hidden || (paused && !manuallyPlaying)) { s.last = 0; return; }
      if (s.last) s.time += Math.min(now - s.last, 70);
      s.last = now;
      if (s.def.once && s.time >= s.def.duration) { render(s, s.def.duration - 1); return; }
      if (s.time > s.def.duration) s.time %= s.def.duration;
      render(s, s.time);
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
