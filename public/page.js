// Shared by every page: theme, contents menu, copy email, local time, reveal on scroll,
// current-section highlight in the nav, and the figure lightbox.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };

  /* theme: light paper by default, dark navy on request */
  const setTheme = t => { if (t === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme; store.set('ir-theme', t); };
  window.irTheme = { isDark: () => root.dataset.theme === 'dark', set: setTheme };
  const themeBtn = $('#theme-btn');
  if (themeBtn) themeBtn.addEventListener('click', () => setTheme(window.irTheme.isDark() ? 'light' : 'dark'));

  /* contents menu on small screens */
  const menuBtn = $('#menu-btn'), links = $('#nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', () => { const o = links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
    links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });
  }

  /* copy email */
  const EMAIL = 'rosiwa648@gmail.com', copyBtn = $('#copy-btn'), copyState = $('#copy-state');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const done = t => { copyState.textContent = t; setTimeout(() => { copyState.textContent = ''; }, 2400); };
    try { navigator.clipboard.writeText(EMAIL).then(() => done('Copied'), () => done(EMAIL)); } catch(e) { done(EMAIL); }
  });

  /* local time in India */
  const clocks = $$('#clock, #clock-top');
  const tick = () => { try { const t = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date()).toUpperCase() + ' IST'; clocks.forEach(c => { c.textContent = t; }); } catch(e){} };
  if (clocks.length) { tick(); setInterval(tick, 30000); }

  /* links to the old one-page sections now live on their own pages */
  if (location.pathname === '/' && location.hash) {
    const moved = { '#author': '/about', '#observations': '/journal#observations', '#experiments': '/projects#experiments', '#under-the-hood': '/journal#under-the-hood', '#field-notes': '/journal#field-notes', '#archive': '/projects#archive', '#correspondence': '/contact' };
    if (moved[location.hash]) location.replace(moved[location.hash]);
  }

  /* the nav gets more compact once you scroll */
  const navEl = $('.nav');
  if (navEl) { let q = false; const set = () => { q = false; navEl.classList.toggle('scrolled', scrollY > 24); }; addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(set); } }, { passive: true }); set(); }

  /* highlight the section in view in the nav (home page only) */
  const navLinks = $$('#nav-links a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.removeAttribute('aria-current'));
      const a = byId.get(e.target.id); if (a) a.setAttribute('aria-current', 'true');
    }), { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* reveal: section titles slide out of a mask, blocks fade up */
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js-reveal');
    $$('.sec-head h2').forEach(h => { if (!h.querySelector('.mask')) h.innerHTML = '<span class="mask"><span>' + h.innerHTML + '</span></span>'; });
    const items = [...$$('.sec-head'), ...$$('.rv, .cs-sec, .cs-fig, .cs-meta, .mail-big, .entry, .shot, .scribble, .tile, .page-head > *, .ledger-row')];
    items.forEach(el => { if (!el.classList.contains('sec-head')) el.classList.add('rv'); });
    $$('.obs .ob, .shots .shot, .catalogue .tile, .ledger-row').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 });
    items.forEach(el => io.observe(el));
  }

  /* reading progress: a thin line under the nav */
  const bar = $('#progress');
  if (bar) {
    let queued = false;
    const draw = () => { queued = false; const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'; };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener('resize', draw); draw();
  }

  /* margin notes: select one to read the rest of the story */
  document.addEventListener('click', e => {
    const n = e.target.closest('button.note');
    if (n) n.setAttribute('aria-expanded', n.getAttribute('aria-expanded') !== 'true');
  });

  /* blueprint figures draw their lines the first time they come into view */
  if (!reduce && 'IntersectionObserver' in window) {
    const svgs = $$('svg.bp');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const svg = e.target, parts = [...svg.querySelectorAll('.w, .n')];
      svg.classList.add('drawing');
      parts.forEach((p, i) => { p.style.transition = 'stroke-dashoffset 1s var(--ease) ' + Math.min(i * 45, 700) + 'ms'; p.style.strokeDashoffset = '0'; });
      setTimeout(() => { svg.classList.remove('pre', 'drawing'); parts.forEach(p => { p.style.transition = p.style.strokeDasharray = p.style.strokeDashoffset = ''; }); }, 1900);
    }), { rootMargin: '0px 0px -10% 0px', threshold: .15 });
    svgs.forEach(svg => {
      svg.classList.add('pre');
      svg.querySelectorAll('.w, .n').forEach(p => { const L = p.getTotalLength ? Math.ceil(p.getTotalLength()) : 0; if (L) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L; } });
      io.observe(svg);
    });
  }

  /* lightbox for screenshots and diagrams */
  const lb = $('#lightbox'), lbIn = $('#lb-in'), lbNav = $('#lb-nav'), lbCount = $('#lb-count');
  if (lb && lbIn && typeof lb.showModal === 'function') {
    let set = [], at = -1;
    const show = z => {
      const fig = z.closest('figure');
      const cap = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent.trim() : '';
      const img = z.querySelector('img'), svg = z.querySelector('svg.bp');
      lbIn.textContent = '';
      if (img) { const i = new Image(); i.src = img.currentSrc || img.src; i.alt = img.alt; lbIn.append(i); }
      else if (svg) lbIn.append(svg.cloneNode(true));
      if (cap) { const p = document.createElement('p'); p.textContent = cap; lbIn.append(p); }
      if (lbNav) { lbNav.hidden = set.length < 2; if (lbCount) lbCount.textContent = (at + 1) + ' / ' + set.length; }
    };
    const step = d => { if (set.length < 2) return; at = (at + d + set.length) % set.length; show(set[at]); };
    document.addEventListener('click', e => {
      const z = e.target.closest('[data-zoom]');
      if (!z) return;
      e.preventDefault();
      const gallery = z.closest('.shots');
      set = gallery ? [...gallery.querySelectorAll('[data-zoom]')] : [z];
      at = set.indexOf(z);
      show(z);
      if (!lb.open) lb.showModal();
    });
    $('#lb-close').addEventListener('click', () => lb.close());
    if ($('#lb-prev')) { $('#lb-prev').addEventListener('click', () => step(-1)); $('#lb-next').addEventListener('click', () => step(1)); }
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } });
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', () => { const z = set[at]; if (z && z.focus) z.focus(); });
  }

  /* a missing screenshot shows a clean placeholder instead of a broken image */
  $$('.shot img, .frame img').forEach(img => {
    const fail = () => { const f = img.closest('.shot, .frame'); if (f) f.classList.add('missing'); };
    if (img.complete && img.naturalWidth === 0 && img.src) fail(); else img.addEventListener('error', fail);
  });
})();
