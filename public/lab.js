// Small working models of real projects, run in the browser.
// Fig. 0 tracer: follow one request through minihttp. mini-redis lab: see the RESP bytes.
// Both copy the rules and messages from the projects' source; neither talks to a server.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- Fig. 0: request tracer ---------- */
  const tracer = document.getElementById('tracer');
  if (tracer) {
    const svg = tracer.parentElement.querySelector('svg.bp'), pkt = svg.querySelector('#pkt'), log = tracer.querySelector('#tr-log');
    const node = n => svg.querySelector('[data-n="' + n + '"]');
    const P = { C: [80, 100], A: [265, 100], Pl: [440, 100], P2: [440, 160], M: [275, 160], R: [275, 209], RT: [275, 292] };
    const toHandler = [[240, 314], [240, 340], [110, 340], [110, 376]], toStatic = [[310, 314], [310, 376]];
    const back = x => [[x, 398], [x, 420], [20, 420], [20, 122], [60, 111]];
    const head = [
      { p: P.C, n: 'client' }, { p: P.A, n: 'accept', t: ['accept loop', 'connection accepted, handed to the worker pool'] },
      { p: P.Pl, n: 'pool', t: ['worker pool', 'one of 32 threads takes it; 5 s idle timeout'] }, { p: P.P2 }, { p: P.M },
    ];
    const S = {
      ok: { first: ['client', 'GET /api/hello/iwa HTTP/1.1 · Host: localhost:8080'], path: [...head,
        { p: P.R, n: 'parse', t: ['read_request', 'request line valid, 1 header, no body'] },
        { p: P.RT, n: 'router', t: ['router', 'matched /api/hello/{name}, name = "iwa"'] },
        ...toHandler.map((p, i) => i === 3 ? { p, n: 'handler', t: ['route handler', 'builds a JSON reply'] } : { p }),
        ...back(110).map((p, i, a) => i === a.length - 1 ? { p, t: ['response', 'HTTP/1.1 200 OK · {"message": "Hello, iwa!"} · connection kept alive', 'ok'] } : { p })] },
      trav: { first: ['client', 'GET /../../etc/passwd HTTP/1.1'], path: [...head,
        { p: P.R, n: 'parse', t: ['read_request', 'valid request line; path is "/../../etc/passwd"'] },
        { p: P.RT, n: 'router', t: ['router', 'no API route matches, so it falls through to static files at "/"'] },
        ...toStatic.map((p, i) => i === 1 ? { p, n: 'static', t: ['static files', 'resolved path is outside the public folder: refused'], bad: 1 } : { p }),
        ...back(310).map((p, i, a) => i === a.length - 1 ? { p, t: ['response', 'HTTP/1.1 404 Not Found · {"error": "Not Found", "detail": "Not found"}', 'bad'] } : { p })] },
      boom: { first: ['client', 'GET /api/boom HTTP/1.1'], path: [...head,
        { p: P.R, n: 'parse', t: ['read_request', 'request line valid, 1 header, no body'] },
        { p: P.RT, n: 'router', t: ['router', 'matched /api/boom'] },
        ...toHandler.map((p, i) => i === 3 ? { p, n: 'handler', t: ['route handler', 'raises RuntimeError on purpose'], bad: 1 } : { p }),
        ...back(110).map((p, i, a) => i === a.length - 1 ? { p, t: ['response', 'HTTP/1.1 500 Internal Server Error · the stack trace goes to the server log, never to the client', 'bad'] } : { p })] },
      long: { first: ['client', 'GET /aaaa… (9,000 bytes) HTTP/1.1'], path: [...head,
        { p: P.R, n: 'parse', t: ['read_request', 'line is over 8,192 bytes: HTTPError 414'], bad: 1 },
        { p: [200, 209] }, { p: [20, 209] }, { p: [20, 122] },
        { p: [60, 111], t: ['response', 'HTTP/1.1 414 URI Too Long · connection closed, because the parser has lost its place in the stream', 'bad'] }] },
    };
    let run = 0;
    const say = ([who, what, cls]) => { const li = el('li', cls); li.append(el('b', null, who), el('span', null, what)); log.append(li); };
    const play = key => {
      const id = ++run, sc = S[key];
      log.textContent = ''; svg.querySelectorAll('[data-n]').forEach(r => r.classList.remove('on', 'bad'));
      pkt.classList.remove('bad'); pkt.classList.add('show');
      tracer.querySelectorAll('[data-req]').forEach(b => b.setAttribute('aria-pressed', b.dataset.req === key));
      node('client').classList.add('on'); say(sc.first);
      const hit = s => { if (s.n) node(s.n).classList.add('on'); if (s.bad) { node(s.n).classList.add('bad'); pkt.classList.add('bad'); } if (s.t) say(s.t); };
      if (reduce) { sc.path.forEach(hit); pkt.setAttribute('cx', 60); pkt.setAttribute('cy', 111); return; }
      let i = 0, from = sc.path[0].p, t0 = null;
      const speed = 0.32; // px per ms
      const frame = ts => {
        if (id !== run) return;
        const to = sc.path[i + 1]; if (!to) return;
        const d = Math.hypot(to.p[0] - from[0], to.p[1] - from[1]) || 1;
        if (t0 == null) t0 = ts;
        const k = Math.min(1, (ts - t0) * speed / d);
        pkt.setAttribute('cx', from[0] + (to.p[0] - from[0]) * k); pkt.setAttribute('cy', from[1] + (to.p[1] - from[1]) * k);
        if (k >= 1) { hit(to); from = to.p; i++; t0 = null; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    tracer.querySelectorAll('[data-req]').forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => play(b.dataset.req)); });
  }

  /* ---------- mini-redis: protocol lab ---------- */
  const lab = document.querySelector('[data-resp]');
  if (lab) {
    const form = lab.querySelector('#resp-form'), input = lab.querySelector('#resp-in'), out = lab.querySelector('#resp-out');
    const data = new Map(), exp = new Map(); // key -> value, key -> expiry (ms since epoch)
    const now = () => Date.now();
    const alive = k => { if (exp.has(k) && exp.get(k) <= now()) { data.delete(k); exp.delete(k); } return data.has(k); };
    const err = m => ({ err: m }), ok = { simple: 'OK' };
    const NOT_INT = err('ERR value is not an integer or out of range');
    const toInt = s => /^-?\d+$/.test(s) && Math.abs(Number(s)) <= Number.MAX_SAFE_INTEGER ? Number(s) : null;
    const incr = (k, d) => {
      const v = alive(k) ? toInt(data.get(k)) : 0;
      if (v == null) return [NOT_INT];
      const r = v + d; data.set(k, String(r));
      return [r, ['SET', k, String(r), 'KEEPTTL']];
    };
    const C = {
      ping: [0, 1, a => [a.length ? a[0] : { simple: 'PONG' }]],
      echo: [1, 1, a => [a[0]]],
      get: [1, 1, a => [alive(a[0]) ? data.get(a[0]) : null]],
      set: [2, null, a => {
        const [k, v, opt, amt] = a; let at = null;
        if (opt) { const o = opt.toUpperCase(); const n = toInt(amt || ''); if (!['EX', 'PX'].includes(o) || amt == null || a.length > 4) return [err('ERR syntax error')]; if (n == null) return [NOT_INT]; if (n <= 0) return [err("ERR invalid expire time in 'set' command")]; at = now() + n * (o === 'EX' ? 1000 : 1); }
        data.set(k, v); if (at) exp.set(k, at); else exp.delete(k);
        return [ok, at ? ['SET', k, v, 'PXAT', String(at)] : ['SET', k, v]];
      }],
      incr: [1, 1, a => incr(a[0], 1)], decr: [1, 1, a => incr(a[0], -1)],
      del: [1, null, a => { const d = a.filter(k => alive(k) && data.delete(k) && (exp.delete(k), true)); return [d.length, d.length ? ['DEL', ...d] : null]; }],
      exists: [1, null, a => [a.filter(alive).length]],
      expire: [2, 2, a => { const n = toInt(a[1]); if (n == null) return [NOT_INT]; if (!alive(a[0])) return [0]; const at = now() + n * 1000; if (n <= 0) { data.delete(a[0]); exp.delete(a[0]); return [1, ['DEL', a[0]]]; } exp.set(a[0], at); return [1, ['PEXPIREAT', a[0], String(at)]]; }],
      ttl: [1, 1, a => [!alive(a[0]) ? -2 : !exp.has(a[0]) ? -1 : Math.floor((exp.get(a[0]) - now() + 500) / 1000)]],
    };
    const enc = v => v === null ? '$-1\r\n' : v.err ? '-' + v.err + '\r\n' : v.simple ? '+' + v.simple + '\r\n' : typeof v === 'number' ? ':' + v + '\r\n' : '$' + new TextEncoder().encode(v).length + '\r\n' + v + '\r\n';
    const encCmd = a => '*' + a.length + '\r\n' + a.map(x => '$' + new TextEncoder().encode(x).length + '\r\n' + x + '\r\n').join('');
    const bytes = s => { const span = el('code', 'bytes'); s.split(/(\r\n)/).forEach(p => { if (p === '\r\n') { span.append(el('i', null, '\\r\\n')); span.append(document.createElement('br')); } else if (p) span.append(p); }); return span; };
    const row = (label, content) => { const d = el('div', 'lab-row'); d.append(el('span', 'label', label)); d.append(typeof content === 'string' ? el('span', 'lab-txt', content) : content); return d; };
    const send = raw => {
      const args = (raw.match(/"[^"]*"|\S+/g) || []).map(s => s.replace(/^"(.*)"$/, '$1'));
      if (!args.length) return;
      const name = args[0].toLowerCase(), spec = C[name];
      let reply, logged = null;
      if (!spec) reply = err("ERR unknown command '" + args[0] + "', with args beginning with: " + args.slice(1, 4).map(a => "'" + a + "'").join(' '));
      else if (args.length - 1 < spec[0] || (spec[1] != null && args.length - 1 > spec[1])) reply = err("ERR wrong number of arguments for '" + name + "' command");
      else [reply, logged = null] = spec[2](args.slice(1));
      const empty = out.querySelector('.lab-empty'); if (empty) empty.remove();
      const card = el('div', 'lab-card');
      card.append(el('p', 'lab-cmd', 'resp> ' + args.join(' ')));
      card.append(row('Client sends', bytes(encCmd(args))));
      card.append(row('mini-redis replies', bytes(enc(reply))));
      card.append(row('Append-only file', logged ? bytes(encCmd(logged)) : el('span', 'lab-txt', reply && reply.err ? 'nothing: the command failed' : 'nothing: read-only commands are not logged')));
      out.prepend(card);
      while (out.children.length > 4) out.lastElementChild.remove();
    };
    form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
    lab.querySelectorAll('.lab-ex .chip').forEach(b => b.addEventListener('click', () => send(b.textContent)));
  }
})();
