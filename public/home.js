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
    const eq = $('#log-empty-q'); if (eq) eq.textContent = logQ.value.trim();
  };
  if (logQ) {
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
    arcCount.textContent = plural(n, 'record') + (n < rows.length ? ' of ' + rows.length : '');
    const rb = $('#arc-reset'); if (rb) rb.disabled = !(words.length || area !== 'all' || arcOpen.checked);
    arcEmpty.hidden = n > 0;
    const aq = $('#arc-empty-q');
    if (aq) { const bits = []; if (words.length) bits.push('\u201c' + arcQ.value.trim() + '\u201d'); if (area !== 'all') bits.push('in ' + arcBtns.find(x => x.dataset.f === area).firstChild.textContent.trim()); if (arcOpen.checked) bits.push('among unfinished work'); aq.textContent = bits.join(' ') || 'those filters'; }
  };
  if (arcQ) {
    arcQ.addEventListener('input', filterArc);
    arcOpen.addEventListener('change', filterArc);
    arcBtns.forEach(b => b.addEventListener('click', () => { area = b.dataset.f; arcBtns.forEach(x => x.setAttribute('aria-pressed', x === b)); filterArc(); }));
    const reset = () => {
      arcQ.value = ''; arcOpen.checked = false; area = 'all';
      arcBtns.forEach(x => x.setAttribute('aria-pressed', x.dataset.f === 'all'));
      rows.forEach(r => { r.open = false; });
      filterArc();
    };
    $$('#arc-reset, [data-reset]').forEach(b => b.addEventListener('click', () => { reset(); arcQ.focus(); }));
    // links elsewhere on the page that open the archive with a search already typed
    $$('[data-arc]').forEach(a => a.addEventListener('click', () => { reset(); arcQ.value = a.dataset.arc; filterArc(); }));
    $$('[data-arcq]').forEach(b => b.addEventListener('click', () => { reset(); arcQ.value = b.dataset.arcq; filterArc(); }));
    arcBtns.forEach(b => { const n = b.dataset.f === 'all' ? rows.length : rows.filter(r => r.dataset.c === b.dataset.f).length; const s = document.createElement('span'); s.className = 'n'; s.textContent = n; b.append(s); });
    filterArc();
  }

  /* ---------- 05 archive: screenshot preview on hover (mouse only) ---------- */
  const arcBox = $('#arc');
  if (arcBox && matchMedia('(hover: hover) and (min-width: 900px)').matches) {
    const peek = document.createElement('img');
    peek.className = 'arc-peek'; peek.alt = ''; peek.setAttribute('aria-hidden', 'true'); peek.decoding = 'async';
    arcBox.append(peek);
    let cur = null;
    rows.forEach(r => {
      if (!r.dataset.shot) return;
      r.addEventListener('mouseenter', () => {
        cur = r;
        if (peek.getAttribute('src') !== r.dataset.shot) peek.src = r.dataset.shot;
        peek.style.top = (r.offsetTop + r.querySelector('summary').offsetHeight / 2) + 'px';
        peek.classList.add('on');
      });
      r.addEventListener('mouseleave', () => { if (cur === r) peek.classList.remove('on'); });
      r.addEventListener('toggle', () => { if (r.open) peek.classList.remove('on'); });
    });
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
  const titleOf = slug => { const a = document.querySelector('.card-link[href="/work/' + slug + '"]'); return a ? a.textContent.trim() : slug; };
  const statusOf = slug => { const c = document.querySelector('.card-link[href="/work/' + slug + '"]'); const st = c && c.closest('.exp').querySelector('.st'); return st ? st.textContent.trim() : ''; };
  const cmds = {
    about: () => {
      line('Iwalani Rosita', 'g');
      line('First-year Integrated M.Tech, CSE (AI & ML), SRM University-AP. Graduating 2031.');
      line('Learns by building: an HTTP server on raw sockets, a Redis-compatible server, a neural network in plain NumPy, and apps for campus and hackathon problems.');
      line('Clubs: E-Cell (events and operations), WIE (operations management), ACM student chapter (events), Unstop Igniters Club (associate member).');
      line('Open to internships, research projects and hackathon teams.');
      line([{ cls: 'm', text: 'more: ' }, { href: '#author', text: '00 The Author' }]);
    },
    projects: () => {
      line('Case studies (type open <name> to read one):', 'm');
      cases.forEach(c => line([{ cls: 'c', text: c.padEnd(14) }, { href: '/work/' + c, text: titleOf(c) }, { cls: 'm', text: '  ' + statusOf(c) }]));
      line([{ cls: 'm', text: 'everything else: ' }, { href: '#archive', text: '05 The Archive' }, { cls: 'm', text: ' (' + rows.length + ' records)' }]);
    },
    skills: () => {
      [['languages ', 'Python, TypeScript, JavaScript, C, HTML and CSS'], ['frameworks', 'React, Next.js, FastAPI'], ['ml        ', 'scikit-learn, NumPy'], ['tools     ', 'Git, GitHub, Vercel']]
        .forEach(([k, v]) => line([{ cls: 'c', text: k + '  ' }, v]));
      line('Taken from the projects on this site. No ratings.', 'm');
    },
    experiments: () => {
      line('Experiment log (single questions tested while building):', 'm');
      entries.forEach(e => { const t = e.querySelector('.e-title'), no = e.querySelector('.e-no'); line([{ cls: 'c', text: (no ? no.textContent.trim() : '').padEnd(10) }, t ? t.textContent.trim() : '']); });
      line([{ cls: 'm', text: 'read them: ' }, { href: '#under-the-hood', text: '03 Under the Hood' }, { cls: 'm', text: '  or try: log sockets' }]);
    },
    help: () => {
      line('This command line only moves around this journal. It does not run anything on a computer.', 'm');
      [['about', 'who keeps this journal'], ['projects', 'the case studies, with links'], ['skills', 'languages and tools I use'], ['experiments', 'the experiment log'], ['ls', 'list the sections'], ['cd <section>', 'go to a section, e.g. cd archive'], ['open <project>', 'open a case study, e.g. open luna-space'], ['search <words>', 'search the archive'], ['log <words>', 'search the experiment log'], ['contact', 'how to reach me'], ['guide', 'open the AI portfolio guide'], ['theme [light|dark]', 'switch the theme'], ['clear', 'clear the screen'], ['exit', 'close (or press Esc)']]
        .forEach(([c, d]) => line([{ cls: 'c', text: c.padEnd(20) }, d]));
      line('There are also a few undocumented commands. Guess away.', 'm');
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
  cmds.goto = cmds.cd; cmds.twin = cmds.guide; cmds.find = cmds.search; cmds.whoami = cmds.about;
  const shown = Object.keys(cmds);
  /* undocumented, and harmless: none of these touch anything outside this page */
  const eggs = {
    sudo: () => line('Nice try. This is a pretend command line inside a web page. There is no root here to give you.', 'm'),
    rm: () => line('Nothing to delete. This command line only knows about this journal, and it is quite attached to it.', 'm'),
    coffee: () => { line('HTTP 418: I\'m a teapot.', 'g'); line('minihttp doesn\'t actually implement 418. It should.', 'm'); },
    hire: () => { line('Excellent choice.', 'g'); line('She is open to internships, research projects and hackathon teams.'); cmds.contact(); },
    vim: () => line('You are safe. There is no vim here to get stuck in. (Type exit, or press Esc.)', 'm'),
    ping: () => line('+PONG', 'g'),
    hello: () => line('Hello! Type help to see what works, or about to meet the author.', 'g'),
    make: () => line("make: *** No rule to make target 'sense'. Stop.", 'm'),
    konami: () => line('Not here. Try it on the page itself, outside any text box.', 'm'),
    wave: () => { if (window.twinFx) { window.twinFx.wave(); line('She waved. Check Fig. B in 00 The Author.', 'g'); } else line('Fig. B lives on the home page.', 'm'); },
  };
  Object.assign(cmds, eggs);
  cmds.chai = cmds.tea = cmds.coffee; cmds['hire-me'] = cmds.hire; cmds.emacs = cmds.nano = cmds.vim; cmds.hi = cmds.hey = cmds.hello;
  const run = raw => {
    const v = raw.trim(); line([{ cls: 'm', text: '> ' }, v]);
    if (!v) return;
    hist.unshift(v); hi = -1;
    const [c, ...args] = v.split(/\s+/); const fn = cmds[c.toLowerCase()];
    if (fn) return fn(args);
    const near = shown.filter(k => k.startsWith(c.toLowerCase().slice(0, 2)));
    line('Unknown command "' + c + '". ' + (near.length ? 'Did you mean ' + near.slice(0, 3).join(', ') + '? ' : '') + 'Type help to see what works.', 'm');
  };
  ['help', 'about', 'projects', 'skills', 'experiments', 'contact'].forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = c;
    b.addEventListener('click', () => { run(c); input.focus(); }); $('#term-chips').append(b);
  });
  function openTerm() {
    lastFocus = document.activeElement; term.hidden = false;
    if (!greeted) { greeted = true; line('A keyboard way around this journal. Type help, or pick a command below.', 'm'); }
    setTimeout(() => input.focus(), 30);
  }
  function closeTerm() { term.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  $$('#term-btn, [data-term]').forEach(b => b.addEventListener('click', openTerm));
  out.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); scrollTo(a.getAttribute('href').slice(1)); } });
  $('#term-close').addEventListener('click', closeTerm);
  term.addEventListener('click', e => { if (e.target === term) closeTerm(); });
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi < hist.length - 1) input.value = hist[++hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(-1, hi - 1); input.value = hi < 0 ? '' : hist[hi]; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const [c, ...rest] = input.value.split(' ');
      const pool = rest.length ? (c === 'open' ? cases : c === 'cd' || c === 'goto' ? Object.keys(sections) : []) : shown;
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
