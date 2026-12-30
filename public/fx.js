// The playful layer: a star trail behind the pointer or finger, headline letters that lift, lamps that
// swing and switch on, light that follows the pointer over pictures, and drawings that draw themselves.
// Nothing here runs with reduced motion, and the frame loops stop when there is nothing left to move.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const $$ = s => [...document.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('fx');

  /* ---------- star trail ---------- */
  const css = getComputedStyle(root);
  const INK = css.getPropertyValue('--ink').trim() || '#EEF2F7', DEEP = css.getPropertyValue('--deep').trim() || '#86ADFF';
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.className = 'fx-stars'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  let W = 0, H = 0, raf = 0, last = 0, lx = null, ly = null;
  let stars = [], rings = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);

  const star = (x, y, r, a) => {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r);
    for (let i = 0; i < 4; i++) { g.quadraticCurveTo(0, 0, r, 0); g.rotate(Math.PI / 2); }
    g.fill(); g.restore();
  };
  const frame = now => {
    const dt = Math.min(now - last, 40); last = now;
    g.clearRect(0, 0, W, H);
    stars = stars.filter(s => (s.t += dt) < s.life); rings = rings.filter(r => (r.t += dt) < 620);
    stars.forEach(s => { const k = dt / 16; s.x += s.vx * k; s.y += s.vy * k; s.vx *= .97; s.vy = s.vy * .97 + .012 * k; s.a += .02 * k; });
    // neighbours in the trail join up, like a constellation
    g.lineWidth = 1; g.strokeStyle = DEEP;
    for (let i = 1; i < stars.length; i++) {
      const a = stars[i - 1], b = stars[i];
      if (a.burst || b.burst || Math.hypot(a.x - b.x, a.y - b.y) > 90) continue;
      g.globalAlpha = .32 * (1 - a.t / a.life); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    }
    stars.forEach(s => { const u = s.t / s.life; g.globalAlpha = Math.min(1, u * 8) * (1 - u); g.fillStyle = s.c; star(s.x, s.y, s.r * (1 - u * .5), s.a); });
    rings.forEach(r => { const u = r.t / 620, e = 1 - (1 - u) ** 3; g.globalAlpha = .4 * (1 - u); g.strokeStyle = DEEP; g.beginPath(); g.arc(r.x, r.y, 4 + e * 26, 0, 7); g.stroke(); });
    g.globalAlpha = 1;
    raf = stars.length || rings.length ? requestAnimationFrame(frame) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const quiet = t => t instanceof Element && t.closest('input,textarea,.chat,.term,dialog');
  const trail = (x, y, t) => {
    if (quiet(t)) { lx = null; return; }
    if (lx !== null && Math.hypot(x - lx, y - ly) < 30) return;
    lx = x; ly = y;
    if (stars.length < 26) stars.push({ x: x + (Math.random() - .5) * 14, y: y + (Math.random() - .5) * 14, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: 2.5 + Math.random() * 4.5, a: Math.random(), t: 0, life: 700 + Math.random() * 500, c: Math.random() < .5 ? INK : DEEP });
    wake();
  };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') trail(e.clientX, e.clientY, e.target); }, { passive: true });
  addEventListener('touchmove', e => { const p = e.touches[0]; if (p) trail(p.clientX, p.clientY, e.target); }, { passive: true });
  addEventListener('pointerdown', e => {
    if (quiet(e.target)) return;
    rings.push({ x: e.clientX, y: e.clientY, t: 0 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.random() * .5, v = 1.6 + Math.random() * 2.2; stars.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5 + Math.random() * 4, a, t: 0, life: 520 + Math.random() * 380, c: i % 2 ? INK : DEEP, burst: true }); }
    wake();
  }, { passive: true });

  /* ---------- a faint night sky behind the page, with a rare shooting star ---------- */
  const sky = document.createElement('div');
  sky.className = 'fx-sky'; sky.setAttribute('aria-hidden', 'true');
  [[46, 1], [30, 1], [12, 2]].forEach(([n, px], i) => {
    const l = document.createElement('i');
    l.style.width = l.style.height = px + 'px';
    l.style.setProperty('--k', i);
    l.style.boxShadow = Array.from({ length: n }, () => `${(Math.random() * 100).toFixed(1)}vw ${(Math.random() * 120).toFixed(1)}vh ${Math.random() < .3 ? DEEP : INK}`).join(',');
    sky.append(l);
  });
  const meteor = document.createElement('b');
  sky.append(meteor);
  document.body.prepend(sky);
  const shoot = () => {
    if (!document.hidden) {
      meteor.style.left = 25 + Math.random() * 65 + 'vw'; meteor.style.top = 8 + Math.random() * 40 + 'vh';
      meteor.classList.remove('go'); void meteor.offsetWidth; meteor.classList.add('go');
    }
    setTimeout(shoot, 11000 + Math.random() * 12000);
  };
  setTimeout(shoot, 5000);

  /* ---------- headline letters lift and catch the light ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const svgs = [...hero.querySelectorAll('.pw')].map(svg => ({ svg, vb: svg.viewBox.baseVal, sheen: svg.querySelector('.pw-sheen'), lts: [...svg.querySelectorAll('.lt')].map(el => ({ el, x: +el.dataset.x })) }));
    let q = 0, ex = 0, ey = 0;
    const lift = () => {
      q = 0;
      svgs.forEach(({ svg, vb, sheen, lts }) => {
        const r = svg.getBoundingClientRect(); if (!r.width) return;
        const k = vb.width / r.width, x = (ex - r.left) * k, y = (ey - r.top) * k + vb.y;
        const inside = ey > r.top - 30 && ey < r.bottom + 60;
        sheen.setAttribute('cx', x.toFixed(0)); sheen.setAttribute('cy', (inside ? y : -4000).toFixed(0));
        lts.forEach(l => { const t = inside ? Math.max(0, 1 - Math.abs(x - l.x) / 760) : 0; l.el.style.setProperty('--up', (-t * t * 62).toFixed(1) + 'px'); });
      });
    };
    const rest = () => svgs.forEach(({ sheen, lts }) => { sheen.setAttribute('cy', -4000); lts.forEach(l => l.el.style.setProperty('--up', '0px')); });
    const at = (x, y) => { ex = x; ey = y; if (!q) q = requestAnimationFrame(lift); };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') at(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener('pointerleave', rest);
    hero.addEventListener('touchstart', e => at(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    hero.addEventListener('touchmove', e => at(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    hero.addEventListener('touchend', () => setTimeout(rest, 350), { passive: true });
  }

  /* ---------- lamps ---------- */
  $$('.lamp').forEach(l => {
    const swing = () => { l.classList.remove('swing'); void l.getBoundingClientRect(); l.classList.add('swing'); };
    if (fine) l.addEventListener('pointerenter', e => { l.style.setProperty('--dir', e.movementX < 0 ? 1 : -1); l.classList.add('on'); swing(); });
    if (fine) l.addEventListener('pointerleave', () => setTimeout(() => l.classList.remove('on'), 900));
    l.addEventListener('click', () => { if (!fine) l.classList.toggle('on'); swing(); });
    l.addEventListener('animationend', () => l.classList.remove('swing'));
  });

  /* ---------- light that follows the pointer ---------- */
  if (fine) {
    const LIT = '.ab-pic,.ab-pic2,.jp-pic,.page-head,.trio-c,.pp-img,.jp-card';
    let lit = null;
    const badge = document.createElement('div');
    badge.className = 'fx-badge'; badge.setAttribute('aria-hidden', 'true'); badge.innerHTML = '<span>View</span>';
    document.body.append(badge);
    addEventListener('pointermove', e => {
      const t = e.target instanceof Element ? e.target : null;
      const el = t && t.closest(LIT);
      if (el !== lit) { lit && lit.classList.remove('lit'); lit = el; lit && lit.classList.add('lit'); }
      if (lit) { const r = lit.getBoundingClientRect(); lit.style.setProperty('--lx', (e.clientX - r.left).toFixed(0) + 'px'); lit.style.setProperty('--ly', (e.clientY - r.top).toFixed(0) + 'px'); }
      const show = !!(t && t.closest('.pp-img,.exp-card .frame'));
      badge.classList.toggle('on', show);
      if (show) badge.style.translate = (e.clientX + 16) + 'px ' + (e.clientY + 16) + 'px';
    }, { passive: true });
    document.addEventListener('pointerleave', () => badge.classList.remove('on'));
    $$('.sf-go .ring, .sf-links .ring, .hero-line .ring, .st-ic').forEach(r => r.setAttribute('data-magnetic', ''));
  }

  /* ---------- arrivals: pictures open, titles rise, drawings draw themselves ---------- */
  if ('IntersectionObserver' in window) {
    const below = el => el.getBoundingClientRect().top > innerHeight * .92; // never hide what is already on screen
    // a clipped element reports no visible area, so those are watched through their parent
    const watch = new Map();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { watch.get(e.target).forEach(el => el.classList.add('fx-in')); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    const observe = (el, by) => { watch.set(by, [...(watch.get(by) || []), el]); io.observe(by); };
    const arrive = (sel, cls) => $$(sel).forEach((el, i) => { if (!below(el)) return; el.classList.add(cls); el.style.setProperty('--n', i % 5); observe(el, cls === 'fx-rise' || cls === 'fx-glint' ? el : el.parentElement); });
    arrive('.ab-pic, .ab-pic2, .jp-pic', 'fx-open');
    arrive('.band h2.big', 'fx-title');
    arrive('.pps > li, .steps li, .sk-chips li, .edu-row, .sf-links li, .ab-cols p, .trio-c > p', 'fx-rise');
    arrive('.sig', 'fx-write');
    arrive('.band, .site-foot', 'fx-glint');
    $$('.ln').forEach(svg => {
      if (!below(svg)) return;
      svg.querySelectorAll('path:not(.lamp-glow):not(.lamp-hit), circle').forEach((p, i) => { if (p.hasAttribute('stroke-dasharray')) return; p.setAttribute('pathLength', 1); p.classList.add('fx-line'); p.style.setProperty('--n', i); });
      svg.classList.add('fx-draw'); observe(svg, svg);
    });
  }

  /* ---------- the picture you click grows into the next page (browsers with view transitions) ---------- */
  document.addEventListener('click', e => {
    const a = e.target instanceof Element && e.target.closest('a.pp, .exp-card');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const img = a.querySelector('img'); if (img) img.style.viewTransitionName = 'shot';
  });
  addEventListener('pageshow', e => { if (e.persisted) $$('img').forEach(i => { i.style.viewTransitionName = ''; }); });
})();
