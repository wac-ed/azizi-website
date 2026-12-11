/* Motion add-on (v1.16.0): depth while scrolling (parallax). Home page, and the project page since v1.40.0.
   Self-contained: remove the motion.js and motion.css lines from index.html / project.html to take it out.
   Add ?motion=off to the address to compare without it. Off for people who ask for reduced motion. */
(() => {
  const root = document.documentElement;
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
    ['.post--lead', 24],                    // v1.32.0: the lead article and the booking card float a little against the text
    ['.book__card', 24],
    // v1.40.0: the project page (project.js builds it before this runs)
    ['.pd__heroImg', 34, true],
    ['.pd__rowImg', 36],
    ['.pd__amenText', 24],
  ];
  const PHONE_ONLY = ['.hero__bg'];              // (the project banner stays still on phones: project-mobile.css)              // phones keep only a light drift on the hero photo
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
})();
