/* Motion add-on (v1.16.0): depth while scrolling (parallax) and cards in the Possibilities strip that lean with scroll speed.
   Self-contained: remove the motion.js and motion.css lines from index.html to take it out.
   Add ?motion=off to the address to compare without it. Off for people who ask for reduced motion. */
(() => {
  const root = document.documentElement;
  if (root.classList.contains('lx')) return;   // the luxe motion layer (luxe.js) replaces this add-on while it is loaded
  if (/[?&]motion=off\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('mx');
  const phone = () => root.classList.contains('ph');

  /* ---------- 5. Depth: each item drifts a little against the page as it passes through the screen ----------
     [selector, artboard px of drift at the screen edges (+ lags behind the page, - runs ahead), background?] */
  const DEPTH = [
    ['.hero__bg', 34, true],
    ['.invest__bg', 30, true],
    ['.about__media', 40],
    ['.slides__info', 30],
    ['div.location__tower', 40],
    ['.burj__bg', 30, true],
    ['.clouds__bg', 30, true],
  ];
  const PHONE_ONLY = ['.hero__bg'];              // phones keep only a light drift on the hero photo
  const PHONE_SCALE = 0.5;
  const items = [];
  DEPTH.forEach(([sel, amt, bg]) => document.querySelectorAll(sel).forEach(el => {
    el.classList.add(bg ? 'mx-bg' : 'mx-depth');
    items.push({ el, sel, amt, y: 0 });
  }));
  const zoom = () => parseFloat(getComputedStyle(root).getPropertyValue('--zoom')) || 1;
  let raf = 0;
  const depth = () => {
    raf = 0;
    const vh = window.innerHeight, z = phone() ? 1 : zoom();
    items.forEach(it => {
      const amt = phone() ? (PHONE_ONLY.includes(it.sel) ? it.amt * PHONE_SCALE : 0) : it.amt;
      const r = it.el.getBoundingClientRect();
      const top = r.top - it.y * z;              // where it would be without the drift
      const centre = top + r.height / 2;
      const p = (centre - vh / 2) / ((vh + r.height) / 2);   // -1 leaving at the top … 1 entering at the bottom
      if (p < -1.2 || p > 1.2) return;           // off screen: leave it alone
      const y = amt ? Math.round(-Math.max(-1, Math.min(1, p)) * amt * 10) / 10 : 0;
      if (y !== it.y) { it.y = y; it.el.style.setProperty('--mx-y', `${y}px`); }
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(depth); };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  ask();

  /* ---------- 6. Lean: pictures in a moving row tilt a little with its speed, then ease back ---------- */
  const MAX = 3;          // degrees at full speed
  const PER = 0.9;        // degrees per (px per ms) of row speed
  const rows = [...document.querySelectorAll('.possibilities .cards')].map(row => ({
    row, media: [...row.querySelectorAll('.card__media')], last: row.scrollLeft, t: performance.now(), want: 0, now: 0,
  }));
  rows.forEach(r => r.media.forEach(m => m.classList.add('mx-lean')));
  let spin = 0;
  const lean = () => {
    spin = 0;
    let moving = false;
    const t = performance.now();
    rows.forEach(r => {
      const dt = Math.max(8, t - r.t), dx = r.row.scrollLeft - r.last;
      r.last = r.row.scrollLeft; r.t = t;
      const v = dx / dt;                                        // px per ms; + when the cards travel left
      r.want = phone() ? 0 : Math.max(-MAX, Math.min(MAX, v * PER * 10));
      r.now += (r.want - r.now) * (Math.abs(r.want) > Math.abs(r.now) ? 0.25 : 0.1);   // lean in quickly, settle slowly
      if (Math.abs(r.now) < 0.02 && !r.want) r.now = 0;
      r.row.style.setProperty('--mx-lean', `${r.now.toFixed(3)}deg`);
      r.row.style.setProperty('--mx-stretch', (1 + Math.abs(r.now) / MAX * 0.015).toFixed(4));
      if (r.now || r.want) moving = true;
    });
    if (moving) spin = requestAnimationFrame(lean);
  };
  const go = () => { if (!spin) spin = requestAnimationFrame(lean); };
  rows.forEach(r => r.row.addEventListener('scroll', go, { passive: true }));
})();
