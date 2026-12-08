// Case pages: interactive architecture figures. Select a part of the system to read what it
// does, why it exists, what it talks to and what it is built with. Without JavaScript every
// description is simply shown in order.
(() => {
  const narrow = matchMedia('(max-width: 720px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-arch]').forEach(fig => {
    const nodes = [...fig.querySelectorAll('.arch-node')];
    const panels = nodes.map(n => document.getElementById(n.getAttribute('aria-controls')));
    const steps = [...fig.querySelectorAll('.arch-step')];
    const panel = fig.querySelector('.arch-panel');
    fig.classList.add('live');
    const select = (i, focus) => {
      nodes.forEach((n, k) => n.setAttribute('aria-pressed', k === i));
      panels.forEach((p, k) => { p.hidden = k !== i; });
      const si = steps.indexOf(nodes[i].closest('.arch-step'));
      steps.forEach((s, k) => { s.classList.toggle('past', k <= si); });
      if (focus) nodes[i].focus();
    };
    nodes.forEach((n, i) => {
      n.addEventListener('click', () => {
        select(i);
        if (narrow.matches) {
          const r = panel.getBoundingClientRect();
          if (r.top > innerHeight - 120) panel.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
        }
      });
      n.addEventListener('keydown', e => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + nodes.length) % nodes.length, true); }
        else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); select(nodes.length - 1, true); }
      });
    });
    select(0);
  });
})();
