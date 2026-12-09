// The command line, on every page. It only moves around this site; it runs nothing on a computer.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  let data = { cases: [], total: 0 };
  try { data = JSON.parse(document.getElementById('ir-data').textContent); } catch (e) {}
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
  const pages = { home: '/', projects: '/projects', journal: '/journal', about: '/about', contact: '/contact', log: '/journal#under-the-hood', timeline: '/journal#field-notes', catalogue: '/projects#archive', archive: '/projects#archive' };
  const cases = data.cases.map(c => c.slug);
  const titleOf = slug => (data.cases.find(c => c.slug === slug) || {}).title || slug;
  const statusOf = slug => (data.cases.find(c => c.slug === slug) || {}).status || '';
  const go = href => { closeTerm(); const u = new URL(href, location.href); if (u.pathname === location.pathname && u.hash) { const el = document.getElementById(u.hash.slice(1)); if (el) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; } } location.href = href; };
  const cmds = {
    about: () => {
      line('Iwalani Rosita', 'g');
      line('First-year Integrated M.Tech, CSE (AI & ML), SRM University-AP. Graduating 2031.');
      line('Learns by building: an HTTP server on raw sockets, a Redis-compatible server, a neural network in plain NumPy, and apps for campus and hackathon problems.');
      line('Clubs: E-Cell (events and operations), WIE (operations management), ACM student chapter (events), Unstop Igniters Club (associate member).');
      line('Open to internships, research projects and hackathon teams.');
      line([{ cls: 'm', text: 'more: ' }, { href: '/about', text: 'the About page' }]);
    },
    projects: () => {
      line('Case studies (type open <name> to read one):', 'm');
      cases.forEach(c => line([{ cls: 'c', text: c.padEnd(14) }, { href: '/work/' + c, text: titleOf(c) }, { cls: 'm', text: '  ' + statusOf(c) }]));
      line([{ cls: 'm', text: 'everything else: ' }, { href: '/projects#archive', text: 'the catalogue' }, { cls: 'm', text: ' (' + data.total + ' projects)' }]);
    },
    skills: () => {
      [['languages ', 'Python, TypeScript, JavaScript, C, HTML and CSS'], ['frameworks', 'React, Next.js, FastAPI'], ['ml        ', 'scikit-learn, NumPy'], ['tools     ', 'Git, GitHub, Vercel']]
        .forEach(([k, v]) => line([{ cls: 'c', text: k + '  ' }, v]));
      line('Taken from the projects on this site. No ratings.', 'm');
    },
    experiments: () => {
      const entries = $$('#log .entry');
      if (!entries.length) { line([{ cls: 'm', text: 'The experiment log is in the journal: ' }, { href: '/journal#under-the-hood', text: '/journal' }]); return; }
      line('Experiment log (single questions tested while building):', 'm');
      entries.forEach(e => { const t = e.querySelector('.e-title'), no = e.querySelector('.e-no'); line([{ cls: 'c', text: (no ? no.textContent.trim() : '').padEnd(16) }, { href: '#' + e.id, text: t ? t.textContent.trim() : '' }]); });
    },
    help: () => {
      line('This command line only moves around this journal. It does not run anything on a computer.', 'm');
      [['about', 'who keeps this journal'], ['projects', 'the case studies, with links'], ['skills', 'languages and tools I use'], ['experiments', 'the experiment log'], ['ls', 'list the pages'], ['cd <page>', 'go to a page, e.g. cd journal'], ['open <project>', 'open a case study, e.g. open luna-space'], ['search <words>', 'search the project catalogue'], ['log <words>', 'search the experiment log'], ['contact', 'how to reach me'], ['guide', 'open the AI portfolio guide'], ['theme [light|dark]', 'switch the theme'], ['clear', 'clear the screen'], ['exit', 'close (or press Esc)']]
        .forEach(([c, d]) => line([{ cls: 'c', text: c.padEnd(20) }, d]));
      line('There are also a few undocumented commands. Guess away.', 'm');
    },
    ls: () => { ['home', 'projects', 'journal', 'about', 'contact'].forEach(p => line([{ cls: 'c', text: p.padEnd(10) }, { href: pages[p], text: pages[p] }])); line(['case studies: ', cases.join('  ')], 'm'); },
    cd: a => {
      const q = norm(a.join(' ')).replace(/^\/+/, '');
      const id = Object.keys(pages).find(k => k === q || (q && k.startsWith(q)));
      if (id) { line('→ ' + pages[id], 'g'); go(pages[id]); } else line('No page "' + a.join(' ') + '". Try: home, projects, journal, about, contact', 'm');
    },
    open: a => {
      const q = norm(a.join('-'));
      const slug = cases.find(c => c === q || (q && c.startsWith(q)));
      if (slug) { line('→ /projects/' + slug, 'g'); location.href = '/projects/' + slug; } else line('Case studies: ' + cases.join(', '), 'm');
    },
    search: a => { line('→ the catalogue, searching "' + a.join(' ') + '"', 'g'); go('/projects?q=' + encodeURIComponent(a.join(' ')) + '#archive'); },
    log: a => { line('→ the journal, searching "' + a.join(' ') + '"', 'g'); go('/journal?q=' + encodeURIComponent(a.join(' ')) + '#under-the-hood'); },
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
    wave: () => { if (window.twinFx) { window.twinFx.wave(); line('She waved. Fig. B is on the About page.', 'g'); } else line('Fig. B lives on the About page: cd about', 'm'); },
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
  out.addEventListener('click', e => { const a = e.target.closest('a[href^="#"], a[href^="/"]'); if (a) { e.preventDefault(); go(a.getAttribute('href')); } });
  $('#term-close').addEventListener('click', closeTerm);
  term.addEventListener('click', e => { if (e.target === term) closeTerm(); });
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi < hist.length - 1) input.value = hist[++hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.max(-1, hi - 1); input.value = hi < 0 ? '' : hist[hi]; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const [c, ...rest] = input.value.split(' ');
      const pool = rest.length ? (c === 'open' ? cases : c === 'cd' || c === 'goto' ? Object.keys(pages) : []) : shown;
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
