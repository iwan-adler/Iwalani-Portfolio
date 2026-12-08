(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };

  const EMAIL = 'rosiwa648@gmail.com';
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const setTheme = t => { root.dataset.theme = t; store.set('ir-theme', t); };

  /* ---------- project filters ---------- */
  const minis = $$('.mini'), count = $('#proj-count');
  $$('.filter').forEach(f => f.addEventListener('click', () => {
    $$('.filter').forEach(x => { x.classList.toggle('on', x === f); x.setAttribute('aria-pressed', x === f); });
    let n = 0;
    minis.forEach(m => { const show = f.dataset.f === 'all' || m.dataset.cat === f.dataset.f; m.hidden = !show; m.classList.remove('pop', 'reveal', 'in'); if (show) { n++; if (!reduce) { void m.offsetWidth; m.classList.add('pop'); } } });
    if (count) count.textContent = n + (n === 1 ? ' project' : ' projects');
  }));

  /* ---------- terminal ---------- */
  const term = $('#term'), out = $('#term-out'), input = $('#term-input'), form = $('#term-form');
  let hist = [], hi = -1, lastFocus = null, booted = false;
  const line = (parts, cls) => {
    const d = document.createElement('div'); d.className = 'l' + (cls ? ' ' + cls : '');
    (Array.isArray(parts) ? parts : [parts]).forEach(p => {
      if (typeof p === 'string') d.append(p);
      else if (p.href) { const a = document.createElement('a'); a.href = p.href; a.textContent = p.text; a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
      else { const s = document.createElement('span'); s.className = p.cls; s.textContent = p.text; d.append(s); }
    });
    out.append(d); out.scrollTop = out.scrollHeight;
  };
  const sections = ['home', 'work', 'projects', 'experience', 'about', 'contact'];
  const go = id => { closeTerm(); setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 120); };
  const cmds = {
    help: () => {
      line('Available commands:', 'm');
      [['whoami', 'who I am'], ['about', 'a little about me'], ['projects', "things I've built"], ['experience', 'leadership & roles'], ['contact', 'how to reach me'], ['goto <section>', 'jump to a section'], ['theme [light|dark]', 'switch the theme'], ['twin', 'chat with my AI twin'], ['sudo hire-me', 'try it'], ['clear', 'clear the screen'], ['exit', 'close the terminal']]
        .forEach(([c, d]) => line([{ cls: 'c', text: c.padEnd(20) }, d]));
    },
    whoami: () => { line('Iwalani Rosita'); line('Integrated M.Tech · CSE (AI & ML) · SRM University-AP', 'm'); },
    about: () => line("I'm a CSE (AI & ML) student who learns by building. I'm into AI, ML and full-stack web development, and I spend my time on projects, hackathons and E-Cell at SRM University-AP."),
    projects: () => {
      line([{ cls: 'c', text: '★ SRM Orbit' }, ' · Contextual Campus OS (Google Solution Hunt 2026)']);
      line(['  ', { href: 'https://google-solution-hunt-2026-qm9up1z9e-rosiwa648-6115.vercel.app/', text: 'live demo' }, '  ', { href: 'https://github.com/iwan-adler/google-solution-hunt-2026', text: 'github' }]);
      line([{ cls: 'c', text: '★ CardioAI' }, ' · coronary risk prediction on a 3D heart']);
      line(['  ', { href: 'https://github.com/iwan-adler/Multimodal-CardioAI', text: 'github' }]);
      [['Personal AI Agent', 'personal-ai-agent'], ['Neural Net from Scratch', 'neural-net-from-scratch'], ['SMS Spam Classifier', 'sms-spam-classifier'], ['mini-redis', 'mini-redis'], ['minihttp', 'http-server-from-scratch'], ['AI Study Planner', 'ai-study-planner'], ['Campus Lost & Found', 'campus-lost-and-found'], ['API Health Monitor', 'api-health-monitor'], ['Career Inbox Automation', 'career-inbox-automation'], ['Student Management System', 'Student_management_system']]
        .forEach(([n, r]) => line([{ cls: 'c', text: '◦ ' + n.padEnd(27) }, { href: 'https://github.com/iwan-adler/' + r, text: 'github' }]));
    },
    experience: () => { line([{ cls: 'c', text: 'Team Leader' }, ' · Google Solution Hunt 2026 · SRM Orbit (with Aislinn Shaikh & Damini Roy)']); line([{ cls: 'c', text: 'Events & Operations Member' }, ' · E-Cell, SRM University-AP']); },
    skills: () => { line([{ cls: 'c', text: 'languages'.padEnd(13) }, 'Python · TypeScript · JavaScript · C · HTML · CSS']); line([{ cls: 'c', text: 'web'.padEnd(13) }, 'React · Next.js · Tailwind CSS · FastAPI']); line([{ cls: 'c', text: 'ml'.padEnd(13) }, 'scikit-learn · XGBoost · SHAP · NumPy']); line([{ cls: 'c', text: 'tools'.padEnd(13) }, 'Git · GitHub · Vercel']); },
    achievements: () => { line('· Google Solution Hunt 2026 · Team Leader'); line('· E-Cell · Events & Operations Member'); line('· NCC A Certificate'); line('· Spell Bee and sports certifications'); },
    contact: () => { line([{ cls: 'c', text: 'email    ' }, EMAIL]); line([{ cls: 'c', text: 'linkedin ' }, { href: 'https://www.linkedin.com/in/iwalani-rosita-244806406', text: 'linkedin.com/in/iwalani-rosita-244806406' }]); line([{ cls: 'c', text: 'github   ' }, { href: 'https://github.com/iwan-adler', text: 'github.com/iwan-adler' }]); },
    goto: a => { const id = (a[0] || '').toLowerCase(); if (sections.includes(id)) { line('→ ' + id, 'g'); go(id); } else line('Try one of: ' + sections.join(', '), 'm'); },
    theme: a => { const t = a[0] === 'light' || a[0] === 'dark' ? a[0] : (isDark() ? 'light' : 'dark'); setTheme(t); line('Theme set to ' + t + '.', 'g'); },
    sudo: a => { if ((a[0] || '') === 'hire-me') { line('[sudo] password for recruiter: ********', 'm'); line('Access granted ✓', 'g'); line(['The fastest way in: ', EMAIL]); } else line('sudo: try "sudo hire-me"', 'm'); },
    clear: () => { out.textContent = ''; },
    exit: () => closeTerm(),
    ls: () => line(sections.join('   '), 'c'),
    hello: () => line('Hi! Type help to look around.'),
    twin: () => { line('Calling my AI twin…', 'g'); closeTerm(); setTimeout(() => window.openTwin && window.openTwin(), 150); },
  };
  cmds.hi = cmds.hello; cmds.cd = cmds.goto;
  const run = raw => {
    const v = raw.trim(); line([{ cls: 'c', text: '~ $ ' }, v]);
    if (!v) return;
    hist.unshift(v); hi = -1;
    const [c, ...args] = v.split(/\s+/); const fn = cmds[c.toLowerCase()];
    fn ? fn(args) : line('command not found: ' + c + '. Type help.', 'm');
  };
  const chipList = ['help', 'whoami', 'projects', 'twin', 'contact', 'sudo hire-me'];
  chipList.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => { run(c); input.focus(); }); $('#term-chips').append(b); });
  function openTerm() {
    lastFocus = document.activeElement; term.hidden = false;
    if (!booted) { booted = true; line('iwalani.os v1.0 · ' + new Date().toDateString(), 'm'); line("Welcome! I'm Iwalani. Type help, or tap a command below.", 'g'); }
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
    else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(cmds).filter(k => k.startsWith(input.value)); if (m.length === 1) input.value = m[0] + ' '; else if (m.length) line(m.join('  '), 'm'); }
  });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === 'Escape' && !term.hidden) closeTerm();
    else if (((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); term.hidden ? openTerm() : closeTerm(); }
  });

})();

/* ===== AI twin chat ===== */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const twin = document.createElement('div');
  const chat = $('#chat'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-input'), sugg = $('#chat-sugg');
  if (!chat) return;
  const EMAIL = 'rosiwa648@gmail.com';

  const talk = () => {};

  /* local answers, used when the AI service is not reachable */
  const KB = [
    [/\b(hi|hey|hello|hii+|yo|namaste)\b/, "Hey there! I'm Iwalani's AI twin. Ask me about her projects, skills, experience or how to reach her."],
    [/sarvam|hindi|language detect|language module|multilingual/, "In the Startup-Sarvam team project I worked on the language module, starting with English and Hindi. I wrote the language specification and explored language detection, with 12 Python tests passing during development. The speech integrations (Sarvam, Deepgram, Cartesia) were my teammates' work."],
    [/qiskit|quantum|max-?cut|qaoa/, "At Qiskit Fall Fest I explored the weighted Max-Cut problem with QAOA and learned how algorithms have to adapt to different quantum processors. The final results aren't confirmed yet, so I won't claim any!"],
    [/sos|mesh|offline|bluetooth|lora|emergency/, "The Offline SOS Mesh is a design I've been working on for sending emergency messages when internet and cell networks are down: phone-to-phone over Bluetooth Low Energy, maybe LoRa relays, and store-carry-forward delivery with priorities and expiry timers. It's a proposed design for now."],
    [/disaster|flood|landslide|storm|geospatial|satellite/, "Disaster and geospatial AI is a concept I'm exploring: combining weather feeds, satellite imagery, sensors and public reports to spot where floods, landslides or storms may get worse before the impact is visible."],
    [/podcast|presentation|lonel/, "I prepared a podcast-style presentation called \"Are We More Connected Than Ever, Yet More Alone?\", with slides, a script and answers for my professor's questions."],
    [/logo|monogram|\bir\b|brand/, "That glowing IR in the middle of the orbit is my own monogram! Electric blue on dark navy, made to be my identity across my portfolio, GitHub and LinkedIn."],
    [/intern|opportunit|goal|career|future|looking for|open to|aspire/, "I'm aiming for AI application engineering, with full-stack development and a growing interest in ML research. I'm open to internships, research opportunities, hackathons and collaborations where I can contribute and learn. Reach me at " + EMAIL + "."],
    [/srm orbit|orbit|campus os|solution hunt|hackathon|google/, "SRM Orbit is my favourite build! It's a Contextual Campus OS we made at Google Solution Hunt 2026, an AI layer that lets students ask about wayfinding, academics, transport, student services, health and emergency support in plain language. I led a three-person team with Aislinn Shaikh and Damini Roy. Built with Next.js, React, TypeScript, Tailwind CSS, the Gemini API and Vercel.\nDemo: https://google-solution-hunt-2026-qm9up1z9e-rosiwa648-6115.vercel.app/\nCode: https://github.com/iwan-adler/google-solution-hunt-2026"],
    [/cardio|heart|coronary|medical|health ?care|shap|xgboost/, "CardioAI is my learning project on cardiovascular risk: it predicts coronary artery disease risk and stenosis in the LAD, LCX and RCA arteries and shows each artery's risk on an interactive 3D heart, with SHAP explaining why. The repo reports a test ROC-AUC of 0.840 using scikit-learn, XGBoost, SHAP, FastAPI and React Three Fiber. It's educational only, not a clinically validated tool.\nhttps://github.com/iwan-adler/Multimodal-CardioAI"],
    [/agent|koda|assistant|llm|ollama|hermes|prompt injection/, "Koda is my idea for a free, local personal AI assistant for Windows that helps with university work, studying, email drafts and summaries. I've explored Ollama and Hermes-family models so it doesn't need paid APIs, and I care a lot about explicit permissions and keeping important actions under the user's control. My personal-ai-agent repo has a command-line version where the LLM proposes and Python decides. Gmail, Classroom and Chrome integrations are still proposals.\nhttps://github.com/iwan-adler/personal-ai-agent"],
    [/neural|numpy|backprop|from scratch|digits|deep learning/, "My Neural Net from Scratch is a NumPy-only library: dense layers, dropout, Adam, early stopping, with every backward pass checked against numerical gradients. It hits 97.39% on scikit-learn's digits, on par with scikit-learn's own MLP.\nhttps://github.com/iwan-adler/neural-net-from-scratch"],
    [/spam|sms|classif|tf-?idf|svm/, "The SMS Spam Classifier is all about honest evaluation: leakage-free grouped splits, baselines, cross-validation and a precision-first threshold. The final linear SVM scores F1 0.955 and PR-AUC 0.988 on held-out data, and a small API explains each prediction.\nhttps://github.com/iwan-adler/sms-spam-classifier"],
    [/redis|key.?value|database server|resp/, "mini-redis is a Redis-compatible key-value server in pure Python asyncio. It speaks RESP2 and RESP3, so the official redis-py client and redis-cli work unchanged, with expiry, pipelining and append-only-file persistence, checked against real Redis in CI.\nhttps://github.com/iwan-adler/mini-redis"],
    [/http|web ?server|socket|websocket|minihttp/, "minihttp is an HTTP/1.1 server I built from raw sockets, no frameworks. It also implements WebSockets from scratch and has a multi-room real-time chat on top.\nhttps://github.com/iwan-adler/http-server-from-scratch"],
    [/study planner|planner|schedul|timetable/, "The AI Study Planner turns tasks, deadlines and weekly availability into a realistic schedule and replans when sessions are missed. The scheduler is rule-based, and AI only explains the plan. Built with FastAPI, SQLAlchemy and SQLite.\nhttps://github.com/iwan-adler/ai-study-planner"],
    [/lost|found|claim/, "Campus Lost & Found lets students report and search lost or found items, and finders verify a claim before handing anything over. Contact details are never public. Built with FastAPI and SQLite.\nhttps://github.com/iwan-adler/campus-lost-and-found"],
    [/monitor|uptime|health check|api health/, "API Health Monitor is a self-hosted uptime checker: it marks endpoints healthy, unhealthy or unreachable and serves history, uptime and latency through a REST API. Built with FastAPI, HTTPX and SQLite.\nhttps://github.com/iwan-adler/api-health-monitor"],
    [/inbox|gmail|n8n|automation|email workflow/, "Career Inbox Automation is an n8n workflow that sorts career emails in Gmail into internships, events, university and deadlines, extracts deadlines, and drafts replies for me to review. It never sends anything on its own.️\nhttps://github.com/iwan-adler/career-inbox-automation"],
    [/student management|first project|tkinter|sqlite|python/, "The Student Management System was my very first GitHub project. I built it to learn project structure and how to publish on GitHub. It uses Python, Tkinter and SQLite.\nhttps://github.com/iwan-adler/Student_management_system"],
    [/project|built|build|work|portfolio|github|repo/, "I've built quite a few things!\n• AI & ML: SRM Orbit, CardioAI, Personal AI Agent (Koda), Neural Net from Scratch, SMS Spam Classifier\n• Systems: mini-redis, minihttp\n• Web apps: AI Study Planner, Campus Lost & Found, API Health Monitor, Student Management System\n• Automation: Career Inbox Automation\nAsk me about any of them!"],
    [/skill|stack|tech|programming|know|tools?|react|next|typescript|javascript|python|\bc\b|gemini/, "My toolkit\n• Languages: Python, JavaScript, TypeScript, C, HTML and CSS\n• Frontend: React, Next.js, Tailwind CSS, Framer Motion\n• Tools: Git, GitHub, npm, ESLint, Vercel\n• Exploring: generative AI, local models with Ollama, language detection, speech tech, Qiskit\nI'm still building my foundations, so my experience varies from tool to tool."],
    [/e-?cell|experience|leader|role|lead|council|community|club/, "I'm on the Events & Operations team at E-Cell, SRM University-AP, and I took part in student council activities at school. I was also Team Leader of my three-person team at Google Solution Hunt 2026, where we built SRM Orbit."],
    [/achieve|award|ncc|certif|spell|sport/, "Beyond code: Team Leader at Google Solution Hunt 2026, E-Cell Events & Operations Member, the NCC A Certificate, plus Spell Bee and sports certifications."],
    [/study|college|university|degree|education|srm|m\.?tech|course|year|graduat/, "I'm a first-year Integrated M.Tech student in Computer Science & Engineering, specializing in AI & ML, at SRM University-AP. I'm expected to graduate in 2031."],
    [/contact|email|mail|reach|hire|linkedin|connect|github|collab/, "I'd love to hear from you!\nEmail: " + EMAIL + "\nLinkedIn: https://www.linkedin.com/in/iwalani-rosita-244806406\nGitHub: https://github.com/iwan-adler"],
    [/who|about|yourself|iwalani|rosita|tell me/, "I'm Iwalani Rosita's AI twin! She's a first-year Integrated M.Tech CSE (AI & ML) student at SRM University-AP, graduating in 2031. She loves building practical AI applications, AI agents and full-stack tools, and she's working toward a career in AI application engineering."],
    [/interest|hobby|passion|like|love|ai|ml|machine/, "I'm most excited about practical AI: AI agents, generative AI, machine learning and full-stack apps. I also enjoy systems (HTTP servers, Redis-style storage), language tech for English and Hindi, healthcare and disaster-resilience tech, and a bit of quantum computing."],
    [/real|bot|ai twin|are you/, "I'm an AI twin, not Iwalani herself. I only answer from what's on her portfolio. For anything else, email her at " + EMAIL + "!"],
  ];
  const localAnswer = q => { const t = q.toLowerCase(); for (const [re, a] of KB) if (re.test(t)) return a; return "Hmm, I'm not sure about that one, and I don't want to make things up! Try asking about her projects, skills or experience, or email her at " + EMAIL + "."; };

  /* rendering */
  const linkify = (el, text) => {
    const parts = text.split(/(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
    parts.forEach((p, i) => {
      if (i % 2) { const a = document.createElement('a'); a.textContent = p; a.href = p.includes('@') && !p.startsWith('http') ? 'mailto:' + p : p; a.target = '_blank'; a.rel = 'noopener'; el.append(a); }
      else el.append(p);
    });
  };
  const add = (who, text) => { const m = document.createElement('div'); m.className = 'msg ' + who; linkify(m, text); log.append(m); log.scrollTop = log.scrollHeight; return m; };
  const typing = () => { const m = document.createElement('div'); m.className = 'msg bot typing'; m.innerHTML = '<i></i><i></i><i></i>'; log.append(m); log.scrollTop = log.scrollHeight; return m; };

  const history = [];
  let busy = false, greeted = false;
  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; add('me', q); history.push({ role: 'user', text: q });
    const t = typing(); const started = Date.now();
    twin.classList.add('tilt');
    let answer = null;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch('/api/twin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }), signal: ctl.signal });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); if (j && typeof j.reply === 'string' && j.reply.trim()) answer = j.reply.trim(); }
    } catch (e) {}
    if (!answer) answer = localAnswer(q);
    const wait = Math.max(0, 650 - (Date.now() - started));
    setTimeout(() => { t.remove(); twin.classList.remove('tilt'); talk(Math.min(3200, 600 + answer.length * 18)); add('bot', answer); history.push({ role: 'model', text: answer }); busy = false; }, wait);
  }

  const chips = ['What have you built?', 'Tell me about SRM Orbit', 'What is CardioAI?', 'Tell me about mini-redis', 'What are your skills?', 'How do I contact you?'];
  chips.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => ask(c)); sugg.append(b); });

  let lastFocus = null;
  function openTwin() {
    lastFocus = document.activeElement;
    chat.hidden = false;
    if (!greeted) { greeted = true; add('bot', "Hey! I'm Iwalani's AI twin. I know all about her projects, skills and experience. What would you like to know?"); }
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  function closeTwin() {
    chat.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  window.openTwin = openTwin;
  document.querySelectorAll('[data-twin]').forEach(b => b.addEventListener('click', openTwin));
  $('#chat-close').addEventListener('click', closeTwin);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !chat.hidden) closeTwin(); });
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
})();
