/* Small surprises, shared by every page. Everything here is true or plainly a joke. */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* a hello for people who open the console */
  try {
    console.log('%cHello, person who opens the console.', 'font:600 14px Georgia,serif;color:#2A5BD7');
    console.log('%cThis journal is hand-written HTML plus a few plain JS files in /public. No animation library.\nThe source is public: github.com/iwan-adler/Iwalani-Portfolio\nIf you are hiring for an internship: rosiwa648@gmail.com', 'font:12px monospace;color:#9CA9BC');
  } catch (e) {}

  /* a toast that matches the paper */
  let toastT;
  const toast = msg => {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 4200);
  };
  window.irToast = toast;

  /* margin facts: one at random per visit, and another on request */
  const facts = [
    'minihttp answers a 9 KB request line with 414. It has opinions about long URLs.',
    "redis-cli talks to mini-redis and doesn't notice it isn't Redis.",
    'Every backward pass in the NumPy network is checked against numerical gradients. Trust issues, but for calculus.',
    "Koda's one rule: the model proposes, Python decides.",
    'First GitHub repository: 17 Sep 2026. Everything in here is younger than that.',
    '14 of the archive records started in October. October was a lot.',
    'The person in the big silver letters is a drawing. The real one is at SRM University-AP.',
    'The planets on the About page are counted from the project archive. No made-up numbers.',
    'There is a command line on every page. Press / and try typing coffee.',
    'Old-school gamers: there is a code for this page. Up, up, down, down…',
    "CardioAI's 3D heart is for learning only. It's still a very nice heart.",
    'Lunar Echoes lists equipment left on the Moon and Mars. Every fact has a source.',
    'SRM Orbit was built at Google Solution Hunt 2026 by a team of three.',
    'The spam classifier puts precision first: losing a real message is worse than letting one spam through.',
  ];
  const factEl = $('#fact'), more = $('#fact-more');
  if (factEl) {
    let i = Math.floor(Math.random() * facts.length);
    factEl.textContent = facts[i];
    more && more.addEventListener('click', () => { i = (i + 1 + Math.floor(Math.random() * (facts.length - 1))) % facts.length; factEl.textContent = facts[i]; });
  }

  /* the Konami code shows the layout's construction lines */
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let k = 0;
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    k = key === code[k] ? k + 1 : key === code[0] ? 1 : 0;
    if (k === code.length) {
      k = 0;
      const on = document.body.classList.toggle('gridlines');
      toast(on ? 'Construction lines on: 12 columns, 24 px rhythm. Enter the code again to hide them.' : 'Construction lines off. Back to the clean copy.');
      window.twinFx && window.twinFx.wave();
    }
  });

  /* a note in the tab while you're away */
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Still here. Come back' : title; });
})();
