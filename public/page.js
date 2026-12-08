// Shared by every page: theme toggle, mobile menu, copy email, local time, work-row previews.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };

  /* theme */
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const themeBtn = $('#theme-btn');
  if (themeBtn) themeBtn.addEventListener('click', () => { const t = isDark() ? 'light' : 'dark'; root.dataset.theme = t; store.set('ir-theme', t); });

  /* menu */
  const menuBtn = $('#menu-btn'), links = $('#nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', () => { const o = links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
    links.addEventListener('click', e => { if (e.target.tagName === 'A') { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });
  }

  /* copy email */
  const EMAIL = 'rosiwa648@gmail.com', copyBtn = $('#copy-btn'), copyState = $('#copy-state');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const done = t => { copyState.textContent = t; setTimeout(() => { copyState.textContent = ''; }, 2400); };
    try { navigator.clipboard.writeText(EMAIL).then(() => done('Copied'), () => done(EMAIL)); } catch(e) { done(EMAIL); }
  });

  /* local time */
  const clock = $('#clock');
  const tick = () => { try { clock.textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date()).toUpperCase() + ' IST'; } catch(e){} };
  if (clock) { tick(); setInterval(tick, 30000); }

  /* selected work: a screenshot follows the cursor over each row */
  const peek = $('#peek'), peekImg = $('#peek-img');
  if (peek && fine) {
    let x = 0, y = 0, px = 0, py = 0, on = false, raf = 0;
    const k = reduce ? 1 : .18;
    const loop = () => {
      px += (x - px) * k; py += (y - py) * k;
      peek.style.transform = 'translate(' + px + 'px,' + py + 'px)';
      raf = (on || Math.abs(x - px) > .5) ? requestAnimationFrame(loop) : 0;
    };
    $$('.case').forEach(c => {
      c.addEventListener('pointerenter', e => {
        peekImg.src = c.dataset.img;
        if (!on) { px = x = e.clientX; py = y = e.clientY; }
        on = true; peek.classList.add('on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      c.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
      c.addEventListener('pointerleave', () => { on = false; peek.classList.remove('on'); });
    });
  }
})();
