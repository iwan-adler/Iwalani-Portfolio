// Mouse-responsive details: a soft light on the blueprint, a grid that drifts with the pointer,
// gentle card tilt, magnetic primary buttons and slight depth on real image layers.
// Only for a fine pointer with hover, and never with reduced motion. One pointermove listener, one frame loop.
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;
  const root = document.documentElement;
  root.classList.add('mouse-fx');

  /* the light and the grid layer */
  const light = document.createElement('div');
  light.className = 'fx-light'; light.setAttribute('aria-hidden', 'true');
  document.body.prepend(light);

  let mx = innerWidth / 2, my = innerHeight / 3, cx = mx, cy = my, raf = 0, idle = 0;
  let tilt = null, mag = null, depth = null; // the element currently under the pointer, per effect

  const lerp = (a, b, t) => a + (b - a) * t;
  const frame = () => {
    cx = lerp(cx, mx, .18); cy = lerp(cy, my, .18);
    root.style.setProperty('--mx', cx.toFixed(1) + 'px');
    root.style.setProperty('--my', cy.toFixed(1) + 'px');
    // the grid drifts a few pixels against the pointer
    root.style.setProperty('--gx', (-(cx / innerWidth - .5) * 10).toFixed(2) + 'px');
    root.style.setProperty('--gy', (-(cy / innerHeight - .5) * 10).toFixed(2) + 'px');
    if (Math.abs(cx - mx) + Math.abs(cy - my) > .5 || ++idle < 4) raf = requestAnimationFrame(frame);
    else raf = 0;
  };
  const kick = () => { idle = 0; if (!raf) raf = requestAnimationFrame(frame); };

  const clear = (el, props) => { if (!el) return; props.forEach(p => el.style.removeProperty(p)); };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; kick();
    const t = e.target instanceof Element ? e.target : null;

    /* cards tilt a little toward the pointer */
    const card = t && t.closest('[data-tilt]');
    if (card !== tilt) { if (tilt) { tilt.classList.remove('tilting'); clear(tilt, ['--rx', '--ry', '--px', '--py', '--ix', '--iy']); } tilt = card; if (tilt) tilt.classList.add('tilting'); }
    if (tilt) {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (x * 3.2).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', (-y * 2.6).toFixed(2) + 'deg');
      tilt.style.setProperty('--px', ((x + .5) * 100).toFixed(1) + '%');
      tilt.style.setProperty('--py', ((y + .5) * 100).toFixed(1) + '%');
      tilt.style.setProperty('--ix', (x * -7).toFixed(1) + 'px');
      tilt.style.setProperty('--iy', (y * -5).toFixed(1) + 'px');
    }

    /* selected buttons lean toward the pointer, never far enough to miss */
    const m = t && t.closest('[data-magnetic]');
    if (m !== mag) { clear(mag, ['--tx', '--ty']); mag = m; }
    if (mag) {
      const r = mag.getBoundingClientRect();
      mag.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px');
      mag.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px');
    }

    /* images and drawings with real layers shift slightly */
    const d = t && t.closest('[data-depth]');
    if (d !== depth) { clear(depth, ['--dx', '--dy']); depth = d; }
    if (depth) {
      const r = depth.getBoundingClientRect();
      depth.style.setProperty('--dx', (((e.clientX - r.left) / r.width - .5) * -8).toFixed(1) + 'px');
      depth.style.setProperty('--dy', (((e.clientY - r.top) / r.height - .5) * -6).toFixed(1) + 'px');
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => { light.classList.add('off'); }, { passive: true });
  document.addEventListener('pointerenter', () => { light.classList.remove('off'); }, { passive: true });
  kick();
})();
