/* Fig. A orbit and Fig. B illustrated character. Plain JS, no libraries. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* ---------- Fig. A: the orbit ---------- */
  const svg = $('#orbit');
  if (svg) {
    const rows = $$('#archive details.row');
    const count = test => rows.filter(test).length;
    const bodies = [
      { name: 'AI & ML', n: count(r => r.dataset.c === 'ai'), f: 'ai', ring: 2, a: .4 },
      { name: 'Systems', n: count(r => r.dataset.c === 'sys'), f: 'sys', ring: 1, a: 2.3 },
      { name: 'Apps', n: count(r => r.dataset.c === 'app'), f: 'app', ring: 2, a: 3.6 },
      { name: 'Hackathons', n: count(r => r.hasAttribute('data-h')), q: 'hackathon', ring: 0, a: 1.2 },
      { name: 'Ideas', n: count(r => r.dataset.c === 'idea'), f: 'idea', ring: 0, a: 4.3 },
    ];
    const C = { x: 260, y: 148 }, T = -9 * Math.PI / 180, cosT = Math.cos(T), sinT = Math.sin(T);
    const rings = [[100, 36], [150, 56], [200, 76]];
    const ringG = $('#orb-rings'), back = $('#orb-back'), front = $('#orb-front');
    rings.forEach(([rx, ry], i) => ringG.append(el('ellipse', { class: 'd orb-path', cx: C.x, cy: C.y, rx, ry, transform: `rotate(${T * 180 / Math.PI} ${C.x} ${C.y})` })));
    const speed = [.32, .2, .13]; // radians per second, inner rings faster
    bodies.forEach(b => {
      const r = 4 + Math.sqrt(b.n) * 3.2;
      const a = el('a', { href: '#archive', class: 'orb-body', 'aria-label': `${b.name}: ${b.n} records. Show them in the archive` });
      const c = el('circle', { r, class: 'orb-p' });
      const t = el('text', { class: 't-s orb-l' }); t.textContent = `${b.name} · ${b.n}`;
      a.append(c, t);
      a.addEventListener('click', e => {
        e.preventDefault();
        if (dragged) return;
        const q = $('#arc-q'), open = $('#arc-open');
        if (open && open.checked) { open.checked = false; open.dispatchEvent(new Event('change', { bubbles: true })); }
        const chip = $(`#arc-filter [data-f="${b.f || 'all'}"]`); chip && chip.click();
        if (q) { q.value = b.q || ''; q.dispatchEvent(new Event('input', { bubbles: true })); }
        $('#archive').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      });
      Object.assign(b, { r, node: a, c, t });
    });
    let spin = 0, dragged = false;
    const place = () => {
      bodies.forEach(b => {
        const [rx, ry] = rings[b.ring], ang = b.a + spin * speed[b.ring] / .2;
        const ex = rx * Math.cos(ang), ey = ry * Math.sin(ang);
        const x = C.x + ex * cosT - ey * sinT, y = C.y + ex * sinT + ey * cosT;
        const depth = Math.sin(ang); // >0 is in front of the core
        const scale = .82 + .18 * (depth + 1) / 2;
        b.c.setAttribute('cx', x.toFixed(1)); b.c.setAttribute('cy', y.toFixed(1)); b.c.setAttribute('r', (b.r * scale).toFixed(1));
        const w = b.t.textContent.length * 6.7 + 8;
        let right = x >= C.x;
        if (right && x + b.r + w > 520) right = false; else if (!right && x - b.r - w < 0) right = true;
        b.t.setAttribute('x', (x + (right ? 1 : -1) * (b.r * scale + 6)).toFixed(1)); b.t.setAttribute('y', (y + 4).toFixed(1));
        b.t.setAttribute('text-anchor', right ? 'start' : 'end');
        const want = depth >= 0 ? front : back;
        if (b.node.parentNode !== want && document.activeElement !== b.node) want.append(b.node);
        b.node.classList.toggle('behind', depth < 0);
      });
    };
    place();
    let last = 0, raf = 0, visible = false, paused = false;
    const tick = now => {
      if (last) spin += Math.min(.05, (now - last) / 1000) * .2;
      last = now; place();
      raf = visible && !paused ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!reduce && !raf && visible && !paused) { last = 0; raf = requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; start(); }).observe(svg);
    let hover = false;
    svg.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = paused = true; } });
    svg.addEventListener('pointerleave', () => { if (hover) { hover = false; if (!down) { paused = false; start(); } } });
    svg.addEventListener('focusin', () => { paused = true; });
    svg.addEventListener('focusout', () => { paused = false; start(); });

    /* drag to spin (pointer), arrow keys when a body has focus */
    let down = null;
    svg.addEventListener('pointerdown', e => { down = { x: e.clientX, s: spin }; dragged = false; paused = true; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 4) { dragged = true; svg.classList.add('dragging'); }
      spin = down.s + dx / 60; place();
    }, { passive: true });
    addEventListener('pointerup', () => {
      if (!down) return; down = null; svg.classList.remove('dragging');
      setTimeout(() => { dragged = false; }, 0); if (!hover) { paused = false; start(); }
    });
    svg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); spin += e.key === 'ArrowLeft' ? -.4 : .4; place(); }
    });
  }

  /* ---------- Fig. B: the illustrated character ---------- */
  const twin = $('#twin'), btn = $('#twin-btn'), say = $('#twin-say');
  if (!twin) return;
  const flash = (cls, ms) => { twin.classList.remove(cls); void twin.offsetWidth; twin.classList.add(cls); clearTimeout(flash[cls]); flash[cls] = setTimeout(() => twin.classList.remove(cls), ms); };
  const blink = () => { flash('blink', 200); if (Math.random() < .25) setTimeout(() => flash('blink', 200), 260); };
  const wave = () => flash('wave', 1750);
  const happy = ms => flash('happy', ms || 1400);
  btn.addEventListener('click', () => { happy(900); window.openTwin && window.openTwin(); });

  const lines = [
    "Hi. I'm the drawn version. She's the real one.",
    "I wave a lot. It's literally in my code.",
    "I blink every few seconds. Took one CSS animation and some JavaScript.",
    "Ask the guide which project to read first.",
    "Poke me and I'll open the guide. It's an AI, I'm just ink.",
    "Fun fact: the planets in Fig. A are counted from the archive below.",
  ];
  let li = 0, hovered = 0;
  const setLine = t => { say.classList.add('swap'); setTimeout(() => { say.textContent = t; say.classList.remove('swap'); }, reduce ? 0 : 250); };
  if (!reduce) {
    (function blinkLoop() { blink(); setTimeout(blinkLoop, 2400 + Math.random() * 3600); })();
    let seen = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es[0].isIntersecting && !seen) { seen = true; setTimeout(wave, 400); } }).observe(twin);
    (function idle() {
      const r = Math.random();
      if (r < .35) wave(); else if (r < .6) happy(1300); else flash('tilt', 2000);
      setTimeout(idle, 8000 + Math.random() * 6000);
    })();
    setInterval(() => { if (document.hidden) return; li = (li + 1) % lines.length; setLine(lines[li]); }, 7000);
    btn.addEventListener('pointerenter', () => {
      happy(1600); if (!twin.classList.contains('wave')) wave();
      hovered++;
      if (hovered === 5) setLine("Five hovers. You're either curious or testing my wave. Both fine.");
    });
    /* she leans a little toward the pointer */
    addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      btn.style.setProperty('--lean', Math.max(-3, Math.min(3, dx * 8)).toFixed(2) + 'deg');
    }, { passive: true });
  }
  window.twinFx = { wave, happy, say: setLine };
})();
