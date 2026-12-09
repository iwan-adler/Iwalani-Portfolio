// Projects page: search, category and status filters, technology tags, and filters kept in the address.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const cat = $('#cat'); if (!cat) return;
  const norm = s => (s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  const tiles = $$('#cat .tile'), q = $('#cat-q'), count = $('#cat-count'), empty = $('#cat-empty'), reset = $('#cat-reset');
  const areaBtns = $$('#cat-area .chip'), statusBtns = $$('#cat-status .chip');
  let area = 'all', status = 'all';
  const label = (btns, v) => { const b = btns.find(x => (x.dataset.area || x.dataset.status) === v); return b ? b.firstChild.textContent.trim() : v; };

  const apply = (push = true) => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    let n = 0;
    tiles.forEach(t => {
      const inArea = area === 'all' || (area === 'hack' ? t.dataset.hack === '1' : t.dataset.area === area);
      const inStatus = status === 'all' || t.dataset.status === status;
      const show = inArea && inStatus && words.every(w => t.dataset.q.includes(w));
      t.hidden = !show; if (show) n++;
    });
    areaBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.area === area));
    statusBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.status === status));
    count.textContent = n + (n === 1 ? ' project' : ' projects') + (n < tiles.length ? ' of ' + tiles.length : '');
    const active = words.length || area !== 'all' || status !== 'all';
    reset.disabled = !active;
    empty.hidden = n > 0;
    const bits = [];
    if (words.length) bits.push('“' + q.value.trim() + '”');
    if (area !== 'all') bits.push('in ' + label(areaBtns, area));
    if (status !== 'all') bits.push('marked ' + label(statusBtns, status).toLowerCase());
    $('#cat-empty-q').textContent = bits.join(' ') || 'those filters';
    if (push) {
      const u = new URL(location.href);
      ['q', 'area', 'status'].forEach(k => u.searchParams.delete(k));
      if (words.length) u.searchParams.set('q', q.value.trim());
      if (area !== 'all') u.searchParams.set('area', area);
      if (status !== 'all') u.searchParams.set('status', status);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  };
  const clear = () => { q.value = ''; area = 'all'; status = 'all'; };

  q.addEventListener('input', () => apply());
  areaBtns.forEach(b => b.addEventListener('click', () => { area = b.dataset.area; apply(); }));
  statusBtns.forEach(b => b.addEventListener('click', () => { status = b.dataset.status; apply(); }));
  [reset, ...$$('[data-cat-reset]')].forEach(b => b.addEventListener('click', () => { clear(); apply(); q.focus(); }));
  $$('[data-catq]').forEach(b => b.addEventListener('click', () => { clear(); q.value = b.dataset.catq; apply(); }));
  // technology tags search for that technology
  cat.addEventListener('click', e => {
    const tag = e.target.closest('.tag'); if (!tag) return;
    clear(); q.value = tag.dataset.tag; apply();
    $('#cat-tools').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  // the whole tile opens its link, unless a tag or a link inside it was pressed
  cat.addEventListener('click', e => {
    if (e.target.closest('a, button')) return;
    const t = e.target.closest('.tile'); const a = t && t.querySelector('.tile-title');
    if (a && !getSelection().toString()) a.click();
  });

  // filters can arrive in the address: /projects?area=hack, ?status=experimenting, ?q=rust
  const p = new URLSearchParams(location.search);
  if (p.get('q')) q.value = p.get('q');
  if (p.get('area') && areaBtns.some(b => b.dataset.area === p.get('area'))) area = p.get('area');
  if (p.get('status') && statusBtns.some(b => b.dataset.status === p.get('status'))) status = p.get('status');
  apply(false);
  if ([...p.keys()].length && !location.hash) $('#archive').scrollIntoView();
})();
