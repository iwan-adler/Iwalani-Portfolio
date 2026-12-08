// Home page: experiment log search, timeline filter, archive search and filters, command line.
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
  };
  if (logQ) { logQ.addEventListener('input', filterLog); filterLog(); }

  /* ---------- 04 timeline filter ---------- */
  const tlBtns = $$('#tl-filter .chip'), tlItems = $$('#tl li');
  tlBtns.forEach(b => b.addEventListener('click', () => {
    tlBtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    tlItems.forEach(li => { li.hidden = !(b.dataset.k === 'all' || li.dataset.k === b.dataset.k); });
  }));

  /* ---------- 05 archive: search, area filter, unfinished toggle ---------- */
  const rows = $$('#arc .row'), arcQ = $('#arc-q'), arcOpen = $('#arc-open'), arcCount = $('#arc-count'), arcEmpty = $('#arc-empty');
  const arcBtns = $$('#arc-filter .chip');
  let area = 'all';
  const unfinished = s => s !== 'completed';
  const filterArc = () => {
    const words = norm(arcQ.value).split(/\s+/).filter(Boolean);
    let n = 0;
    rows.forEach(r => {
      const hay = norm(r.textContent);
      const show = (area === 'all' || r.dataset.c === area) && (!arcOpen.checked || unfinished(r.dataset.s)) && words.every(w => hay.includes(w));
      r.hidden = !show; if (show) n++;
    });
    arcCount.textContent = plural(n, 'record');
    arcEmpty.hidden = n > 0;
  };
  if (arcQ) {
    arcQ.addEventListener('input', filterArc);
    arcOpen.addEventListener('change', filterArc);
    arcBtns.forEach(b => b.addEventListener('click', () => { area = b.dataset.f; arcBtns.forEach(x => x.setAttribute('aria-pressed', x === b)); filterArc(); }));
    filterArc();
  }

  /* ---------- command line ---------- */
  const term = $('#term'), out = $('#term-out'), input = $('#term-input'), form = $('#term-form');
  if (!term) return;
  const EMAIL = 'rosiwa648@gmail.com';
  let hist = [], hi = -1, lastFocus = null, greeted = false;
  const line = (parts, cls) => {
    const d = document.createElement('div'); d.className = 'l' + (cls ? ' ' + cls : '');
    (Array.isArray(parts) ? parts : [parts]).forEach(p => {
      if (typeof p === 'string') d.append(p);
      else if (p.href) { const a = document.createElement('a'); a.href = p.href; a.textContent = p.text; if (/^https?:/.test(p.href)) { a.target = '_blank'; a.rel = 'noopener'; } d.append(a); }
      else { const s = document.createElement('span'); s.className = p.cls; s.textContent = p.text; d.append(s); }
    });
    out.append(d); out.scrollTop = out.scrollHeight;
  };
  const sections = { author: '00', observations: '01', experiments: '02', 'under-the-hood': '03', 'field-notes': '04', archive: '05', correspondence: '06' };
  const cases = ['srm-orbit', 'luna-space', 'lunar-echoes', 'cardioai', 'koda', 'mini-redis', 'minihttp', 'neural-net'];
  const scrollTo = id => { closeTerm(); setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 100); };
  const cmds = {
    help: () => {
      line('Commands:', 'm');
      [['ls', 'list the sections'], ['cd <section>', 'go to a section, e.g. cd archive'], ['open <project>', 'open a case study, e.g. open luna-space'], ['search <words>', 'search the archive'], ['log <words>', 'search the experiment log'], ['contact', 'how to reach me'], ['guide', 'open the AI portfolio guide'], ['theme [light|dark]', 'switch the theme'], ['clear', 'clear the screen'], ['exit', 'close (or press Esc)']]
        .forEach(([c, d]) => line([{ cls: 'c', text: c.padEnd(20) }, d]));
    },
    ls: () => { Object.entries(sections).forEach(([id, n]) => line([{ cls: 'm', text: n + '  ' }, { cls: 'c', text: id }])); line(['case studies: ', cases.join('  ')], 'm'); },
    cd: a => {
      const q = norm(a.join(' ')).replace(/^0?(\d)$/, '0$1');
      const id = Object.keys(sections).find(k => k === q || sections[k] === q || k.startsWith(q) && q);
      if (id) { line('→ ' + id, 'g'); scrollTo(id); } else line('No section "' + a.join(' ') + '". Try: ' + Object.keys(sections).join(', '), 'm');
    },
    open: a => {
      const q = norm(a.join('-'));
      const slug = cases.find(c => c === q || (q && c.startsWith(q)));
      if (slug) { line('→ /work/' + slug, 'g'); location.href = '/work/' + slug; } else line('Case studies: ' + cases.join(', '), 'm');
    },
    search: a => {
      if (!arcQ) return;
      arcQ.value = a.join(' '); filterArc();
      line(arcCount.textContent + ' in the archive for "' + a.join(' ') + '"', 'g'); scrollTo('archive');
    },
    log: a => {
      if (!logQ) return;
      logQ.value = a.join(' '); filterLog();
      line(logCount.textContent + ' in the log for "' + a.join(' ') + '"', 'g'); scrollTo('under-the-hood');
    },
    contact: () => { line([{ cls: 'c', text: 'email    ' }, { href: 'mailto:' + EMAIL, text: EMAIL }]); line([{ cls: 'c', text: 'linkedin ' }, { href: 'https://www.linkedin.com/in/iwalani-rosita-244806406', text: 'linkedin.com/in/iwalani-rosita-244806406' }]); line([{ cls: 'c', text: 'github   ' }, { href: 'https://github.com/iwan-adler', text: 'github.com/iwan-adler' }]); },
    guide: () => { closeTerm(); setTimeout(() => window.openTwin && window.openTwin(), 120); },
    theme: a => { const t = a[0] === 'light' || a[0] === 'dark' ? a[0] : (window.irTheme.isDark() ? 'light' : 'dark'); window.irTheme.set(t); line('Theme: ' + t, 'g'); },
    clear: () => { out.textContent = ''; },
    exit: () => closeTerm(),
  };
  cmds.goto = cmds.cd; cmds.twin = cmds.guide; cmds.find = cmds.search;
  const run = raw => {
    const v = raw.trim(); line([{ cls: 'm', text: '> ' }, v]);
    if (!v) return;
    hist.unshift(v); hi = -1;
    const [c, ...args] = v.split(/\s+/); const fn = cmds[c.toLowerCase()];
    fn ? fn(args) : line('Unknown command "' + c + '". Type help.', 'm');
  };
  ['help', 'ls', 'cd archive', 'open luna-space', 'search rust', 'contact'].forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c;
    b.addEventListener('click', () => { run(c); input.focus(); }); $('#term-chips').append(b);
  });
  function openTerm() {
    lastFocus = document.activeElement; term.hidden = false;
    if (!greeted) { greeted = true; line('A keyboard way around this journal. Type help, or pick a command below.', 'm'); }
    setTimeout(() => input.focus(), 30);
  }
  function closeTerm() { term.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $('#term-btn').addEventListener('click', openTerm);
  $('#term-close').addEventListener('click', closeTerm);
  term.addEventListener('click', e => { if (e.target === term) closeTerm(); });
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi < hist.length - 1) input.value = hist[++hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(-1, hi - 1); input.value = hi < 0 ? '' : hist[hi]; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const [c, ...rest] = input.value.split(' ');
      const pool = rest.length ? (c === 'open' ? cases : c === 'cd' || c === 'goto' ? Object.keys(sections) : []) : Object.keys(cmds);
      const part = rest.length ? rest.join(' ') : c;
      const m = pool.filter(k => k.startsWith(part));
      if (m.length === 1) input.value = (rest.length ? c + ' ' : '') + m[0] + (rest.length ? '' : ' ');
      else if (m.length) line(m.join('  '), 'm');
    }
  });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === 'Escape' && !term.hidden) closeTerm();
    else if (((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); term.hidden ? openTerm() : closeTerm(); }
  });
})();
