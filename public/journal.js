// Journal page: experiment log search, timeline filter and the entry named in the URL.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /* ---------- 03 experiment log: search ---------- */
  const logQ = $('#log-q'), entries = $$('#log .entry'), logCount = $('#log-count'), logEmpty = $('#log-empty');
  const filterLog = () => {
    const words = norm(logQ.value).split(/\s+/).filter(Boolean);
    let n = 0;
    entries.forEach(e => {
      const hay = norm(e.dataset.q + ' ' + e.textContent);
      const show = words.every(w => hay.includes(w));
      e.hidden = !show; if (show) n++;
      if (words.length && show && !e.open) e.open = n <= 2;
    });
    logCount.textContent = plural(n, 'entry').replace('entrys', 'entries');
    logEmpty.hidden = n > 0;
    const eq = $('#log-empty-q'); if (eq) eq.textContent = logQ.value.trim();
  };
  if (logQ) {
    const pq = new URLSearchParams(location.search).get('q'); if (pq) logQ.value = pq;
    logQ.addEventListener('input', filterLog); filterLog();
    $$('[data-logq]').forEach(b => b.addEventListener('click', () => { logQ.value = b.dataset.logq; filterLog(); }));
    const lc = $('#log-clear'); if (lc) lc.addEventListener('click', () => { logQ.value = ''; filterLog(); logQ.focus(); });
  }

  /* ---------- 04 timeline filter ---------- */
  const tlBtns = $$('#tl-filter .chip'), tlItems = $$('#tl li');
  tlBtns.forEach(b => b.addEventListener('click', () => {
    tlBtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    tlItems.forEach(li => { li.hidden = !(b.dataset.k === 'all' || li.dataset.k === b.dataset.k); });
  }));
  tlBtns.forEach(b => { const n = b.dataset.k === 'all' ? tlItems.length : tlItems.filter(li => li.dataset.k === b.dataset.k).length; const s = document.createElement('span'); s.className = 'n'; s.textContent = n; b.append(s); });

  /* ---------- 04 timeline: each entry opens to its story and a related link ---------- */
  $$('#tl .tl-btn').forEach(b => {
    const more = document.getElementById(b.getAttribute('aria-controls'));
    more.hidden = true;
    b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); more.hidden = !o; });
  });

  /* ---------- open the entry named in the address, e.g. /journal#exp-002 ---------- */
  const openFromHash = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; setTimeout(() => el.scrollIntoView({ block: 'start' }), 60); }
  };
  openFromHash(); addEventListener('hashchange', openFromHash);
})();
