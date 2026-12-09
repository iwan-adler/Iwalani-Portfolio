/* Fig. A orbit and Fig. B illustrated character. Plain JS, no libraries. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* ---------- Plate I: the orrery ---------- */
  const svg = $('#orbit');
  if (svg) {
    const rows = $$('#archive details.row');
    const count = test => rows.filter(test).length;
    const bodies = [
      { name: 'AI & ML', n: count(r => r.dataset.c === 'ai'), f: 'ai', ring: 2, a: .5, saturn: true },
      { name: 'Systems', n: count(r => r.dataset.c === 'sys'), f: 'sys', ring: 1, a: 2.5 },
      { name: 'Apps', n: count(r => r.dataset.c === 'app'), f: 'app', ring: 2, a: 3.7 },
      { name: 'Hackathons', n: count(r => r.hasAttribute('data-h')), q: 'hackathon', ring: 0, a: 1.0 },
      { name: 'Ideas', n: count(r => r.dataset.c === 'idea'), f: 'idea', ring: 0, a: 4.2 },
    ];
    const C = { x: 280, y: 158 };
    const rings = [[92, 30], [158, 52], [232, 77]];
    const ringG = $('#orb-rings'), back = $('#orb-back'), front = $('#orb-front');
    const f = v => v.toFixed(1);

    /* a quiet field of stars, the same on every visit */
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stars = $('#orb-stars');
    for (let i = 0; i < 46; i++) {
      const x = 8 + rnd() * 544, y = 8 + rnd() * 284;
      if (Math.hypot((x - C.x) / 250, (y - C.y) / 95) < 1.02) continue;
      if (rnd() < .14) {
        const d = 'M' + f(x) + ' ' + f(y - 4) + 'L' + f(x + .9) + ' ' + f(y - .9) + 'L' + f(x + 4) + ' ' + f(y) + 'L' + f(x + .9) + ' ' + f(y + .9) + 'L' + f(x) + ' ' + f(y + 4) + 'L' + f(x - .9) + ' ' + f(y + .9) + 'L' + f(x - 4) + ' ' + f(y) + 'L' + f(x - .9) + ' ' + f(y - .9) + 'Z';
        stars.append(el('path', { class: 'orb-star big', d }));
      } else stars.append(el('circle', { class: 'orb-star', cx: f(x), cy: f(y), r: (.5 + rnd() * .8).toFixed(2) }));
    }

    /* rings: hairline, dotted, and a graduated outer ring */
    rings.forEach(([rx, ry], i) => ringG.append(el('ellipse', { class: 'orb-path' + (i === 1 ? ' dotted' : ''), cx: C.x, cy: C.y, rx, ry })));
    const [orx, ory] = rings[2];
    ringG.append(el('ellipse', { class: 'orb-path faint', cx: C.x, cy: C.y, rx: orx + 9, ry: ory + 3 }));
    for (let d = 0; d < 360; d += 5) {
      const a = d * Math.PI / 180, long = d % 30 === 0, k = long ? 9 : 4.5;
      ringG.append(el('line', { class: 'orb-tick' + (long ? ' long' : ''), x1: f(C.x + orx * Math.cos(a)), y1: f(C.y + ory * Math.sin(a)), x2: f(C.x + (orx + k) * Math.cos(a)), y2: f(C.y + (ory + k * .5) * Math.sin(a)) }));
    }
    /* engraved sun rays */
    const rays = $('#orb-rays');
    for (let d = 0; d < 360; d += 10) {
      const a = d * Math.PI / 180, r1 = 48, r2 = d % 30 === 0 ? 60 : 54;
      rays.append(el('line', { x1: f(C.x + r1 * Math.cos(a)), y1: f(C.y + r1 * Math.sin(a)), x2: f(C.x + r2 * Math.cos(a)), y2: f(C.y + r2 * Math.sin(a)) }));
    }

    const speed = [.16, .1, .065];
    bodies.forEach(b => {
      const r = 3.5 + Math.sqrt(b.n) * 2.6;
      const a = el('a', { href: '#archive', class: 'orb-body', 'aria-label': b.name + ': ' + b.n + ' records. Show them in the archive' });
      const hit = el('circle', { class: 'orb-hit' });
      const ringBack = b.saturn ? el('path', { class: 'orb-sat' }) : null;
      const ball = el('circle', { class: 'orb-p' });
      const shine = el('circle', { class: 'orb-shine' });
      const ringFront = b.saturn ? el('path', { class: 'orb-sat' }) : null;
      const lead = el('path', { class: 'orb-lead' });
      const name = el('text', { class: 'orb-name' }); name.textContent = b.name;
      const num = el('text', { class: 'orb-num' }); num.textContent = String(b.n).padStart(2, '0') + ' records';
      [hit, ringBack, ball, shine, ringFront, lead, name, num].forEach(x => x && a.append(x));
      a.addEventListener('click', e => {
        e.preventDefault();
        if (dragged) return;
        const q = $('#arc-q'), open = $('#arc-open');
        if (open && open.checked) { open.checked = false; open.dispatchEvent(new Event('change', { bubbles: true })); }
        const chip = $('#arc-filter [data-f="' + (b.f || 'all') + '"]'); chip && chip.click();
        if (q) { q.value = b.q || ''; q.dispatchEvent(new Event('input', { bubbles: true })); }
        $('#archive').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      });
      Object.assign(b, { r, node: a, hit, ball, shine, ringBack, ringFront, lead, name, num });
    });
    let spin = 0, dragged = false;
    const place = () => {
      bodies.forEach(b => {
        const [rx, ry] = rings[b.ring], ang = b.a + spin * speed[b.ring];
        const x = C.x + rx * Math.cos(ang), y = C.y + ry * Math.sin(ang);
        const depth = Math.sin(ang), r = b.r * (.86 + .14 * (depth + 1) / 2);
        [b.hit, b.ball, b.shine].forEach(c => { c.setAttribute('cx', f(x)); c.setAttribute('cy', f(y)); });
        b.ball.setAttribute('r', f(r)); b.shine.setAttribute('r', f(r)); b.hit.setAttribute('r', f(r + 10));
        if (b.saturn) {
          const R = r * 1.9, Ry = r * .5, rot = 'rotate(-14 ' + f(x) + ' ' + f(y) + ')';
          b.ringBack.setAttribute('d', 'M' + f(x - R) + ' ' + f(y) + 'A' + f(R) + ' ' + f(Ry) + ' 0 0 1 ' + f(x + R) + ' ' + f(y));
          b.ringFront.setAttribute('d', 'M' + f(x - R) + ' ' + f(y) + 'A' + f(R) + ' ' + f(Ry) + ' 0 0 0 ' + f(x + R) + ' ' + f(y));
          b.ringBack.setAttribute('transform', rot); b.ringFront.setAttribute('transform', rot);
        }
        Object.assign(b, { x, y, rr: r, depth });
        const want = depth >= 0 ? front : back;
        if (b.node.parentNode !== want && document.activeElement !== b.node) want.append(b.node);
        b.node.classList.toggle('behind', depth < 0);
      });
      /* labels on leader lines: try four corners, keep the first that collides with nothing */
      const boxes = [{ x1: C.x - 62, x2: C.x + 62, y1: C.y - 62, y2: C.y + 62 }];
      const hit = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
      [...bodies].sort((p, q) => q.depth - p.depth).forEach(b => {
        const { x, y, rr: r } = b, w = Math.max(b.name.getComputedTextLength(), b.num.getComputedTextLength()) + 4, fs = parseFloat(getComputedStyle(b.name).fontSize) || 15;
        const pref = [[x >= C.x ? 1 : -1, -1], [x >= C.x ? 1 : -1, 1], [x >= C.x ? -1 : 1, -1], [x >= C.x ? -1 : 1, 1]];
        let pick = null;
        for (const [sx, sy] of pref) {
          const lx = x + sx * (r + 14), ly = y + sy * (r + 10), tx = lx + sx * 11;
          const box = { x1: sx > 0 ? tx : tx - w, x2: sx > 0 ? tx + w : tx, y1: ly + 4 - fs, y2: ly + 4 + fs * 1.1 };
          const out = box.x1 < 2 || box.x2 > 558 || box.y1 < 34 || box.y2 > 290;
          const bad = (out ? 10 : 0) + boxes.filter(o => hit(o, box)).length * 3 + bodies.filter(o => o !== b && hit({ x1: o.x - o.rr, x2: o.x + o.rr, y1: o.y - o.rr, y2: o.y + o.rr }, box)).length;
          if (!pick || bad < pick.bad) pick = { sx, sy, lx, ly, tx, box, bad };
          if (!bad) break;
        }
        boxes.push(pick.box);
        const { sx, sy, lx, ly, tx } = pick;
        b.lead.setAttribute('d', 'M' + f(x + sx * r * .75) + ' ' + f(y + sy * r * .75) + 'L' + f(lx) + ' ' + f(ly) + 'H' + f(lx + sx * 8));
        [b.name, b.num].forEach(t => { t.setAttribute('x', f(tx)); t.setAttribute('text-anchor', sx > 0 ? 'start' : 'end'); });
        b.name.setAttribute('y', f(ly + 4)); b.num.setAttribute('y', f(ly + 4 + fs * .85));
      });
    };
    place();
    let last = 0, raf = 0, visible = false, paused = false;
    const tick = now => {
      if (last) spin += Math.min(.05, (now - last) / 1000);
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
      spin = down.s + dx / 25; place();
    }, { passive: true });
    addEventListener('pointerup', () => {
      if (!down) return; down = null; svg.classList.remove('dragging');
      setTimeout(() => { dragged = false; }, 0); if (!hover) { paused = false; start(); }
    });
    svg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); spin += e.key === 'ArrowLeft' ? -3 : 3; place(); }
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
    "Fun fact: the planets in Plate I are counted from the archive below.",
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
