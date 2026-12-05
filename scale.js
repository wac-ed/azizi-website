/* Scales the 1920px artboard to the screen.
   - Opened directly on a phone or tablet: tell the browser the page is 1920px wide, so it shrinks
     the whole page itself (text stays crisp and pinch-zoom works).
   - Desktop: CSS zoom.
   - Small screens where the viewport can't be set (e.g. inside a frame): CSS transform, because
     zooming far below ~60% makes WebKit enlarge tiny text past its box. */
(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="viewport"]');
  const top = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
  const forced = !!(top && meta && Math.min(screen.width, screen.height) < 1000);
  if (forced) meta.setAttribute('content', 'width=1920');

  let page = null, ro = null;
  const apply = () => {
    const s = Math.min(window.innerWidth, 2560) / 1920;
    root.style.setProperty('--zoom', s);
    // Phone layout: the real width of the screen in device pixels, and how many layout
    // pixels make one real pixel (--ok) so the phone header and menu keep real-world sizes.
    const land = window.innerWidth > window.innerHeight;
    const realW = forced ? (land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)) : window.innerWidth;
    root.classList.toggle('mobile', realW < 1000);
    root.style.setProperty('--ok', forced ? window.innerWidth / realW : 1);
    const t = s < 0.6;
    root.classList.toggle('tmode', t);
    page = page || document.querySelector('.page');
    if (page) page.style.marginBottom = t ? `${-page.offsetHeight * (1 - s)}px` : '';
    window.AZFit.s = s;
  };
  window.AZFit = { apply, s: 1 };
  apply();
  window.addEventListener('resize', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    page = document.querySelector('.page');
    if (page && 'ResizeObserver' in window) { ro = new ResizeObserver(() => root.classList.contains('tmode') && apply()); ro.observe(page); }
  });
})();
