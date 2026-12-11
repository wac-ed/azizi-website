/* Fits the site to the screen.
   - Phones and narrow windows (under 1000px): a real phone layout at the screen's own width
     (html.ph, styles in mobile.css). Nothing is scaled, so nothing can zoom or drift.
   - Desktop: the 1920px artboard scaled with CSS zoom.
   - Tablets in portrait (iPad Pro included): the phone layout, sized up for tablets (home-mobile.css).
   - Tablets in landscape: the browser is told the page is 1920px wide, so it fits it itself.
   - Wide frames below 60% scale: CSS transform, because zooming far below ~60% makes WebKit
     enlarge tiny text past its box. */
(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="viewport"]');
  const top = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
  const touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  const noHover = !!(window.matchMedia && matchMedia('(hover: none)').matches);
  const NATIVE = 'width=device-width, initial-scale=1, viewport-fit=cover';

  let page = null, ro = null, lastMeta = '';
  const setMeta = c => { if (meta && c !== lastMeta) { meta.setAttribute('content', c); lastMeta = c; } };

  const apply = () => {
    // the screen's real width in the current orientation
    const land = window.innerWidth > window.innerHeight;
    const short = Math.min(screen.width, screen.height);
    // v1.39.0: iPad Pro (1024 / 1032 wide) counts too, but only without a mouse, so touch laptops stay desktop
    const tablet = top && touch && (short < 1000 || (short < 1100 && noHover));
    const realW = tablet ? (land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)) : window.innerWidth;
    const phone = realW < 1000 || (tablet && !land && realW < 1100);              // tablets in portrait get the phone / tablet layout
    if (tablet) setMeta(phone ? NATIVE : 'width=1920');

    const s = phone ? 1 : Math.min(window.innerWidth, 2560) / 1920;
    root.classList.toggle('ph', phone);
    root.classList.toggle('mobile', phone);
    root.style.setProperty('--ok', 1);
    root.style.setProperty('--zoom', s);
    root.style.setProperty('--vhA', `${Math.round(window.innerHeight / s)}px`);   // window height in artboard px (held sections)
    const t = !phone && s < 0.6;
    root.classList.toggle('tmode', t);
    page = page || document.querySelector('.page');
    if (page) page.style.marginBottom = t ? `${-page.offsetHeight * (1 - s)}px` : '';
    window.AZFit.s = s;
  };
  window.AZFit = { apply, s: 1 };
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 120));
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    page = document.querySelector('.page');
    if (page && 'ResizeObserver' in window) { ro = new ResizeObserver(() => root.classList.contains('tmode') && apply()); ro.observe(page); }
  });
})();

/* A refresh always opens the page at the top (browsers otherwise restore the old scroll position).
   Back / forward still return to where you were. */
(() => {
  try {
    const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    const reload = nav.type === 'reload' || (performance.navigation && performance.navigation.type === 1);
    if (!('scrollRestoration' in history)) return;
    history.scrollRestoration = reload ? 'manual' : 'auto';
    if (reload) {
      const top = () => window.scrollTo(0, 0);
      top();
      document.addEventListener('DOMContentLoaded', top, { once: true });
      window.addEventListener('load', () => { top(); setTimeout(top, 0); }, { once: true });
      window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
    }
  } catch (e) { /* ignore */ }
})();

/* Smooth landing on the inner pages (search, Ask Azizi results, project): see "page landing" in styles.css */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = document.documentElement; r.classList.add('pg-landing');
  setTimeout(() => r.classList.remove('pg-landing'), 2200);
})();
