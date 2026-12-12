(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const screens = $$('.screen');

  /* ---------- навигация точками ---------- */
  const nav = $('.dots');
  screens.forEach((s) => {
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.setAttribute('aria-label', s.dataset.name);
    a.innerHTML = '<span>' + s.dataset.name + '</span>';
    nav.appendChild(a);
  });
  const dots = $$('a', nav);

  /* ---------- что сейчас на экране ---------- */
  const onEnter = {};
  const onLeave = {};
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const s = e.target;
      if (e.isIntersecting) {
        s.classList.add('is-in');
        dots.forEach((d) => d.classList.toggle('active', d.hash === '#' + s.id));
        if (onEnter[s.id]) onEnter[s.id](!seen.has(s.id));
        seen.add(s.id);
      } else if (onLeave[s.id]) {
        onLeave[s.id]();
      }
    });
  }, { threshold: 0.45 });
  screens.forEach((s) => io.observe(s));

  /* ---------- пиксельные текстуры для кубического мира ---------- */
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
  function tex(draw, seed) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    const r = rng(seed);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      g.fillStyle = draw(x, y, r());
      g.fillRect(x, y, 1, 1);
    }
    return 'url(' + c.toDataURL() + ')';
  }
  const pick = (arr, v) => arr[Math.floor(v * arr.length) % arr.length];
  const grassC = ['#5fae3a', '#6cbd43', '#559c33', '#7ac64e', '#4e8f2e'];
  const dirtC = ['#866043', '#79553a', '#6b4a31', '#96704f', '#5e412b'];
  const stoneC = ['#7d7d7d', '#888', '#727272', '#6a6a6a', '#8f8f8f'];
  const edge = [3, 4, 3, 2, 3, 4, 5, 3, 2, 3, 4, 3, 2, 4, 3, 3];
  const root = document.documentElement.style;
  root.setProperty('--grass-top', tex((x, y, v) => pick(grassC, v), 7));
  root.setProperty('--dirt', tex((x, y, v) => pick(dirtC, v), 13));
  root.setProperty('--grass-side', tex((x, y, v) => (y < edge[x] ? pick(grassC, v) : pick(dirtC, v)), 21));
  root.setProperty('--stone', tex((x, y, v) => pick(stoneC, v), 33));
  $('.ground').style.backgroundImage = getComputedStyle(document.documentElement).getPropertyValue('--grass-side');

  /* ---------- магазин: таймер и 3D-модель ---------- */
  const timer = $('#shopTimer');
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    const now = new Date();
    const end = new Date(now); end.setHours(24, 0, 0, 0);
    let s = Math.floor((end - now) / 1000);
    timer.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor((s % 3600) / 60)) + ':' + pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  const slot = $('.mv-slot');
  let mvLoaded = false;
  function loadModel() {
    if (mvLoaded) return; mvLoaded = true;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = '/3d-showcase/vendor/model-viewer.min.js';
    script.onload = () => {
      const mv = document.createElement('model-viewer');
      mv.setAttribute('src', slot.dataset.src);
      mv.setAttribute('poster', slot.dataset.poster);
      mv.setAttribute('alt', '3D-модель кресла');
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('disable-zoom', '');
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('auto-rotate-delay', '0');
      mv.setAttribute('rotation-per-second', '24deg');
      mv.setAttribute('shadow-intensity', '1');
      mv.setAttribute('exposure', '1.1');
      mv.setAttribute('interaction-prompt', 'none');
      mv.addEventListener('load', () => { slot.replaceChildren(mv); }, { once: true });
      mv.addEventListener('error', () => mv.remove(), { once: true });
      mv.style.position = 'absolute'; mv.style.opacity = '0';
      slot.style.position = 'relative';
      slot.appendChild(mv);
      mv.addEventListener('load', () => { mv.style.position = ''; mv.style.opacity = ''; }, { once: true });
    };
    document.head.appendChild(script);
  }
  onEnter.shop = loadModel;
  onEnter.about = () => { setTimeout(loadModel, 1500); };

  /* ---------- печатная машинка ---------- */
  function typeText(el, speed = 18) {
    const full = el.textContent;
    if (reduce) return;
    el.textContent = '';
    el.classList.add('typing');
    let i = 0;
    const step = () => {
      i += 2;
      el.textContent = full.slice(0, i);
      if (i < full.length) setTimeout(step, speed);
      else el.classList.remove('typing');
    };
    step();
  }
  onEnter.cinema = (first) => { if (first) typeText($('[data-type]')); };

  /* ---------- инвентарь и осмотр ---------- */
  const invName = $('.inv-name');
  const lb = $('#lightbox');
  $$('.inv-grid button').forEach((b) => {
    const show = () => { invName.textContent = b.dataset.name; };
    b.addEventListener('mouseenter', show);
    b.addEventListener('focus', show);
    b.addEventListener('click', () => {
      $('img', lb).src = b.dataset.full;
      $('img', lb).alt = b.dataset.name;
      $('figcaption', lb).textContent = 'Осмотр: ' + b.dataset.name;
      lb.hidden = false;
      $('.lb-close', lb).focus();
    });
  });
  const closeLb = () => { lb.hidden = true; };
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-close')) closeLb(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- терминал ---------- */
  const term = $('#term');
  onEnter.gameai = (first) => {
    const v = $('.cam video'); v.play().catch(() => {});
    if (!first || reduce) return;
    const lines = $$('p', term);
    term.classList.add('typing');
    let k = 0;
    const next = () => {
      if (k >= lines.length) { term.classList.remove('typing'); return; }
      const p = lines[k++];
      p.classList.add('shown');
      setTimeout(next, p.classList.contains('t-cmd') ? 380 : 110);
    };
    next();
  };
  onLeave.gameai = () => $('.cam video').pause();

  /* ---------- помехи на ТВ ---------- */
  const st = $('.static');
  const sg = st.getContext('2d');
  const img = sg.createImageData(st.width, st.height);
  let staticOn = false;
  function noise() {
    if (!staticOn) return;
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    sg.putImageData(img, 0, 0);
    setTimeout(() => requestAnimationFrame(noise), 60);
  }
  onEnter.raster = () => { if (!reduce && !staticOn) { staticOn = true; noise(); } };
  onLeave.raster = () => { staticOn = false; };

  /* ---------- светлячки ---------- */
  const cv = $('.motes');
  const cg = cv.getContext('2d');
  let motes = [], motesOn = false, W = 0, H = 0;
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, W / 18));
    motes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.2 + .6,
      vy: -(Math.random() * .35 + .1), ph: Math.random() * 6.28, a: Math.random() * .6 + .3,
    }));
  }
  function draw(t) {
    if (!motesOn) return;
    cg.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y += m.vy; m.x += Math.sin(t / 1400 + m.ph) * .25;
      if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
      const a = m.a * (.6 + .4 * Math.sin(t / 700 + m.ph));
      const g = cg.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 6);
      g.addColorStop(0, 'rgba(220,235,255,' + a + ')');
      g.addColorStop(1, 'rgba(160,200,255,0)');
      cg.fillStyle = g;
      cg.beginPath(); cg.arc(m.x, m.y, m.r * 6, 0, 6.283); cg.fill();
    }
    requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { if (motesOn) resize(); });
  onEnter.sound = () => {
    $('.relic video').play().catch(() => {});
    if (reduce || motesOn) return;
    motesOn = true; resize(); requestAnimationFrame(draw);
  };
  onLeave.sound = () => { motesOn = false; $('.relic video').pause(); };

  /* ---------- тоны, как в демке ---------- */
  let ac;
  $('#playTones').addEventListener('click', (e) => {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const btn = e.currentTarget;
    const notes = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 1046.5];
    const t0 = ac.currentTime + .05;
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      const t = t0 + i * .2;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.18, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + .15);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + .16);
    });
    btn.classList.add('playing');
    setTimeout(() => btn.classList.remove('playing'), notes.length * 200);
  });

  /* ---------- ар-деко: лучи и почта ---------- */
  const rays = $('#rays');
  for (let i = 0; i <= 36; i++) {
    const a = Math.PI * (i / 36);
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 200 + Math.cos(a) * 64); l.setAttribute('y1', 200 - Math.sin(a) * 64);
    l.setAttribute('x2', 200 + Math.cos(a) * (i % 2 ? 150 : 200)); l.setAttribute('y2', 200 - Math.sin(a) * (i % 2 ? 150 : 200));
    rays.appendChild(l);
  }
  const toast = $('#toast');
  let tt;
  function say(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200); }
  $('#copyMail').addEventListener('click', (e) => {
    const mail = e.currentTarget.dataset.mail;
    (navigator.clipboard ? navigator.clipboard.writeText(mail) : Promise.reject())
      .then(() => say('Почта скопирована'))
      .catch(() => { location.href = 'mailto:' + mail; });
  });
})();
