// The portfolio guide: an AI assistant that answers from this journal. It calls /api/twin (Gemini)
// and falls back to the built-in answers below when that service is unavailable.
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chat = $('#chat'), log = $('#chat-log'), form = $('#chat-form'), input = $('#chat-input'), sugg = $('#chat-sugg');
  if (!chat) return;
  const EMAIL = 'rosiwa648@gmail.com';

  /* local answers, used when the AI service is not reachable */
  const KB = [
    [/\b(hi|hey|hello|hii+|yo|namaste)\b/, "Hello. I'm an AI guide to Iwalani's journal. Ask about her projects, what she's learning, her experience or how to reach her."],
    [/\b(real|bot|human|are you)\b|ai twin|who are you/, "I'm an AI assistant, not Iwalani. I only answer from what's published in this journal, and I'll say when I don't know. To reach her directly, email " + EMAIL + "."],
    [/luna ?space|workspace|two.person|supabase/, "Luna Space is a private, installable web workspace for two collaborators who enter hackathons and build projects together: an opportunity tracker that pulls details from a pasted link, project rooms with guests, a shared calendar with reminders, chat, a notepad and a searchable vault. She specified it in six documents, recorded 24 design decisions, and shipped v1.0 in November 2026. It runs on React, TypeScript, Supabase and Cloudflare, and she's still adding features.\n/work/luna-space"],
    [/lunar|echoes|nasa|space apps|\bmoon\b|\bmars\b|rover/, "Lunar Echoes is her team's project from the NASA Space Apps Challenge 2026 at VIT University-AP. It helps school-age explorers discover the equipment NASA left on the Moon and Mars, with every statement labelled Verified, Interpretation, Unknown or Hypothetical and linked to its NASA record. It's plain HTML, CSS and JavaScript. Iwalani owns the repository and built most of it; Yaswanth Botu worked on the UI. The repo discloses how AI tools were used.\n/work/lunar-echoes"],
    [/srm orbit|\borbit\b|campus|solution hunt|google/, "SRM Orbit is a campus assistant students ask in plain language, built at Google Solution Hunt 2026. Iwalani led a team of three with Aislinn Shaikh and Damini Roy. Gemini detects the intent, a campus service layer finds the answer, and replies end in actions. It's a working prototype on sample campus data.\n/work/srm-orbit"],
    [/cardio|heart|coronary|medical|health ?care|shap|xgboost/, "CardioAI predicts coronary artery disease, and narrowing in each of three arteries, from routine clinical data, and paints the risk onto a 3D heart with SHAP explanations. On 61 held-out patients the overall model scored a ROC-AUC of 0.840. It's a learning project, not a diagnostic tool. The idea and research were Iwalani's; her collaborator Harsh wrote the code.\n/work/cardioai"],
    [/koda|agent|assistant|llm|ollama|prompt injection/, "Koda is her local study assistant. The model proposes each tool call as JSON, and Python checks it against an allowlist, a schema, permissions and a risk level before anything runs, with an audit log written first. It has a command line and a local web interface for chat, study sessions, flashcards and a dashboard. Gmail, Classroom and Chrome integrations are still proposals. Built solo with an AI coding assistant.\n/work/koda"],
    [/redis|key.?value|\bresp\b/, "mini-redis is a Redis-compatible key-value server in Python asyncio. The official redis-py client and redis-cli work with it unchanged, and CI runs the same conformance tests against it and a real Redis server. It supports expiry, pipelining and append-only-file persistence; it handles strings only.\n/work/mini-redis"],
    [/http|web ?server|socket|websocket|minihttp/, "minihttp is an HTTP/1.1 server written with only Python's socket module. It parses requests defensively, handles keep-alive and pipelining, implements WebSockets from RFC 6455 and runs a multi-room chat on top. 102 tests cover it.\n/work/minihttp"],
    [/neural|numpy|backprop|from scratch|digits|deep learning|gradient/, "Her NumPy neural network library has hand-written backprop checked against numerical gradients (agreement around 1e-10). On scikit-learn's digits it matches scikit-learn's own MLP over five seeds; the gap is smaller than the variation between seeds.\n/work/neural-net"],
    [/followthrough|meeting/, "Followthrough, from the Agentic AI Hackathon '26, turns meetings into decisions and action items and flags decisions that quietly contradict earlier ones before anything is posted.\nhttps://github.com/iwan-adler/followthrough"],
    [/safeclick|scam|phish/, "SafeClick AI is a privacy-first scam-awareness companion from a hackathon: paste a message or a screenshot and it explains the warning signs in plain language, on the device. Its README says it was built with substantial help from an AI coding assistant.\nhttps://github.com/iwan-adler/safeclick-ai"],
    [/repopilot|repo health/, "RepoPilot gives any public GitHub repository a rule-based health score with evidence and a fix-next plan. She built it solo for the Galuxium Nexus V2 hackathon.\nhttps://github.com/iwan-adler/repopilot"],
    [/resourcemind|crisis|\bheat\b|emergency/, "ResourceMind AI recommends where to move emergency response teams with an optimisation model on synthetic data, and CrisisSense AI, a team project, maps heat risk block by block. Both are prototypes."],
    [/spam|sms|classif|tf-?idf|svm/, "The SMS Spam Classifier is about honest evaluation: leakage-free grouped splits, baselines, cross-validation and a precision-first threshold.\nhttps://github.com/iwan-adler/sms-spam-classifier"],
    [/kiln|riscbox|ferrite|\bhush\b|blindfold|\bflock\b|backstep|earmark|waypoint|autodidact|\brust\b/, "Those are in the archive under Experimenting: ten repositories she published in December 2026, including an LLM inference engine (kiln), a RISC-V emulator (riscbox), a GPU in Verilog (ferrite) and visual SLAM (waypoint). The archive links to each README."],
    [/finish|complete|status|done|unfinished/, "The archive labels every project by where it stands. Completed: mini-redis, minihttp, the NumPy neural net, the SMS spam classifier and her first project. In progress: Luna Space and Koda. Prototypes include SRM Orbit, Lunar Echoes and CardioAI. The offline SOS mesh and disaster AI are ideas she's still researching."],
    [/learning|exploring|currently|\bnow\b|investigat/, "Right now she's learning networking and C, researching Linux internals and IoT, and experimenting with machine learning and personal AI agents. The Observations section says what she's trying to understand in each."],
    [/sos|mesh|offline|bluetooth|lora/, "The offline SOS mesh is a proposed design for sending emergency messages phone to phone over Bluetooth Low Energy, possibly with LoRa relays, when internet and cell networks are down. It isn't built yet."],
    [/disaster|flood|landslide|storm|geospatial|satellite/, "Disaster and geospatial AI is a concept she's researching: combining weather feeds, satellite imagery, sensors and public reports to see where floods or storms may get worse. It's a concept, not a project yet."],
    [/sarvam|hindi|language/, "In the Startup-Sarvam team project she worked on the language module for English and Hindi: a language specification and language-detection logic, with 12 Python tests passing during development. The speech integrations were her teammates' work."],
    [/intern|singularity|\bsrl\b/, "In Fall 2026 she did internship work with Singularity Research Lab: environment setup, NumPy fundamentals and a data mini-project. She's open to internships and research opportunities; email " + EMAIL + "."],
    [/logo|monogram|\bir\b/, "The IR mark beside her name is Iwalani's own monogram, which she designed as her identity across her portfolio, GitHub and LinkedIn."],
    [/opportunit|goal|career|future|looking for|open to|hire/, "She's working towards AI application engineering, with full-stack development and a growing interest in ML research. She's open to internships, research projects and hackathon teams. Email " + EMAIL + "."],
    [/e-?cell|wie|women in engineering|acm|unstop|igniter|experience|leader|role|lead|club|societ/, "At SRM University-AP she's in four clubs: E-Cell (events and operations team), Women in Engineering (WIE, operations management member), the ACM student chapter (events member) and the Unstop Igniters Club (associate member). She led her team of three at Google Solution Hunt 2026. She's also built projects at NASA Space Apps 2026 and several other hackathons; the Field Notes timeline lists them."],
    [/achieve|award|ncc|certif/, "Her certificates are the NCC A Certificate plus Spell Bee and sports certificates. She doesn't list any competition wins here."],
    [/study|college|university|degree|education|m\.?tech|graduat/, "She's a first-year Integrated M.Tech student in Computer Science and Engineering, specialising in AI and Machine Learning, at SRM University-AP, expected to graduate in 2031."],
    [/skill|stack|tech|programming|tools?|react|next|typescript|javascript|python|\bc\b/, "She works with Python, TypeScript, JavaScript, C, HTML and CSS, React, Next.js, FastAPI, scikit-learn, NumPy and Git. She's early in her studies, so her depth varies from tool to tool; the project pages show what each one involved."],
    [/project|built|build|work|portfolio|github|repo/, "The Experiments section has eight written up in detail: SRM Orbit, Luna Space, Lunar Echoes, CardioAI, Koda, mini-redis, minihttp and a NumPy neural net. The Archive lists everything else, each with an honest status."],
    [/contact|email|mail|reach|linkedin|connect|collab/, "Email: " + EMAIL + "\nLinkedIn: https://www.linkedin.com/in/iwalani-rosita-244806406\nGitHub: https://github.com/iwan-adler"],
    [/who|about|iwalani|rosita|tell me/, "Iwalani Rosita is a first-year Integrated M.Tech CSE (AI & ML) student at SRM University-AP. She learns by building: servers from scratch, machine learning experiments, and apps for problems she meets on campus and at hackathons."],
  ];
  const localAnswer = q => { const t = q.toLowerCase(); for (const [re, a] of KB) if (re.test(t)) return a; return "I don't know that from this journal, and I won't guess. Try asking about a project, what she's learning or her experience, or email her at " + EMAIL + "."; };

  /* rendering */
  const linkify = (el, text) => {
    const parts = text.split(/(https?:\/\/[^\s]+|\/work\/[\w-]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
    parts.forEach((p, i) => {
      if (!(i % 2)) { el.append(p); return; }
      const a = document.createElement('a'); a.textContent = p;
      if (p.startsWith('/work/')) { a.href = p; a.textContent = 'Read the case study'; }
      else if (p.includes('@') && !p.startsWith('http')) a.href = 'mailto:' + p;
      else { a.href = p; a.target = '_blank'; a.rel = 'noopener'; }
      el.append(a);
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
    let answer = null;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch('/api/twin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }), signal: ctl.signal });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); if (j && typeof j.reply === 'string' && j.reply.trim()) answer = j.reply.trim(); }
    } catch (e) {}
    if (!answer) answer = localAnswer(q);
    const wait = Math.max(0, 650 - (Date.now() - started));
    setTimeout(() => { t.remove(); add('bot', answer); history.push({ role: 'model', text: answer }); busy = false; }, wait);
  }

  const chips = ['What is Luna Space?', 'What did she build at NASA Space Apps?', 'Which projects are finished?', 'What is she learning now?', 'Tell me about mini-redis', 'How do I contact her?'];
  chips.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => ask(c)); sugg.append(b); });

  let lastFocus = null;
  function openTwin() {
    lastFocus = document.activeElement;
    chat.hidden = false;
    if (!greeted) { greeted = true; add('bot', "I'm an AI guide to Iwalani's journal, not Iwalani herself. I answer from what's published here and I'll say when I don't know. What would you like to find?"); }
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
