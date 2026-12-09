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

    /* hovering or focusing a part lights it and the steps it connects to, with a one-line tooltip */
    const tip = document.createElement('div');
    tip.className = 'arch-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
    fig.querySelector('.arch-body').append(tip);
    const first = p => { const dd = p && p.querySelector('dd'); if (!dd) return ''; const t = dd.textContent.trim(); const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t; };
    const hot = (i, on) => {
      const step = nodes[i].closest('.arch-step'), si = steps.indexOf(step);
      nodes[i].classList.toggle('hot', on);
      steps.forEach((st, k) => st.classList.toggle('linked', on && Math.abs(k - si) === 1));
      step.classList.toggle('lit', on);
      fig.classList.toggle('hovering', on);
      if (on) {
        tip.textContent = first(panels[i]);
        tip.hidden = !tip.textContent;
        const b = fig.querySelector('.arch-body').getBoundingClientRect(), r = nodes[i].getBoundingClientRect();
        tip.style.left = Math.max(0, Math.min(r.left - b.left, b.width - 280)) + 'px';
        tip.style.top = (r.bottom - b.top + 8) + 'px';
      } else tip.hidden = true;
    };
    nodes.forEach((n, i) => {
      n.addEventListener('mouseenter', () => hot(i, true));
      n.addEventListener('mouseleave', () => hot(i, false));
      n.addEventListener('focus', () => { if (n.matches(':focus-visible')) hot(i, true); });
      n.addEventListener('blur', () => hot(i, false));
      n.addEventListener('click', () => hot(i, false));
    });
  });
})();
