/* Globe scrub add-on (v1.40.0): the Invest globe follows the scroll instead of playing.
   The last six seconds of the globe film (Africa to the Dubai close-up) are 145 still frames in assets/globe/;
   the frame shown is set by how far the page has scrolled from the moment Invest comes up from the bottom of the
   screen until the gallery has fully covered it. Scrolling back runs it backwards; stopping holds the frame.
   Remove: take the globe-seq.js line out of index.html (the still photo then shows). */
(() => {
  const cv = document.querySelector('canvas.invest__seq');
  const sec = document.querySelector('.invest');
  if (!cv || !sec) return;
  const N = 145, root = document.documentElement;
  const phone = () => root.classList.contains('ph');
  const src = i => `assets/globe/${phone() ? 'm' : 'g'}${String(i).padStart(3, '0')}.webp`;
  const ctx = cv.getContext('2d');
  const frames = new Array(N);
  let set = '', shown = -1, want = 0, raf = 0, a = 0, b = 1;

  const draw = () => {
    raf = 0;
    let i = want;                                 // nearest frame that has arrived, looking back first
    for (let d = 0; d < N; d++) {
      if (frames[i - d] && frames[i - d].ok) { i -= d; break; }
      if (frames[i + d] && frames[i + d].ok) { i += d; break; }
    }
    const f = frames[i];
    if (!f || !f.ok || i === shown) return;
    if (cv.width !== f.naturalWidth) { cv.width = f.naturalWidth; cv.height = f.naturalHeight; }
    ctx.drawImage(f, 0, 0); shown = i;
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };

  // load every frame (the target and the ends first), once the section is near
  const load = () => {
    const k = phone() ? 'm' : 'g';
    if (set === k) return; set = k; shown = -1;
    const order = [want, N - 1, 0];
    for (let s = 1; s < N; s++) [want + s, want - s].forEach(i => { if (i >= 0 && i < N) order.push(i); });
    [...new Set(order)].forEach(i => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { im.ok = true; if (Math.abs(i - want) < 3 || shown < 0) ask(); };
      im.src = src(i); frames[i] = im;
    });
  };

  const measure = () => {
    const vh = window.innerHeight, y = window.scrollY;
    const stack = sec.parentElement.classList.contains('stack') ? sec.parentElement : sec;
    const next = sec.nextElementSibling;
    a = stack.getBoundingClientRect().top + y - vh;                       // Invest starts coming up
    b = next ? next.getBoundingClientRect().top + y : sec.getBoundingClientRect().bottom + y;   // the gallery has covered it
    if (b <= a) b = a + 1;
  };
  const onScroll = () => {
    const p = Math.min(1, Math.max(0, (window.scrollY - a) / (b - a)));
    want = Math.round(p * (N - 1));
    ask();
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // a still: the Dubai close-up
    const im = new Image(); im.onload = () => { cv.width = im.naturalWidth; cv.height = im.naturalHeight; ctx.drawImage(im, 0, 0); };
    im.src = src(N - 1); return;
  }
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) load(); }, { rootMargin: '1600px 0px' }).observe(sec);
  const re = () => { measure(); onScroll(); if (set) { set = ''; load(); } };
  measure(); onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', re);
  window.addEventListener('load', () => { measure(); onScroll(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
})();
