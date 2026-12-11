/* Smooth scroll add-on (v1.18.0; heavier glide and on every page since v1.31.0): the mouse wheel / trackpad moves the page towards where you scrolled and
   eases into place, so every scroll glides and lands softly instead of jumping.
   Self-contained: remove the smooth.js line from a page to take it out; ?smooth=off compares without it.
   Off on phones and touch screens (they already glide), and for people who ask for reduced motion.
   Works with the held sections: the Venice slider and the categories row take the wheel first when they
   need it; this add-on steps aside whenever something else is moving the page. */
(() => {
  const root = document.documentElement;
  if (/[?&]smooth=off\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const EASE = 170;          // ms: how long the glide takes to close most of the distance (higher = floatier); settles in about 0.8s
  let target = window.scrollY, current = window.scrollY, last = window.scrollY, raf = 0, prevT = 0;
  const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
  const off = () => root.classList.contains('ph') || root.classList.contains('tmode');
  const cancel = () => { if (raf) cancelAnimationFrame(raf); raf = 0; target = current = last = window.scrollY; };
  window.AZSmooth = { target: () => (raf ? target : window.scrollY), cancel };

  const frame = now => {
    // someone else moved the page (the Venice glide, a Skip link, a jump to a section): step aside
    if (Math.abs(window.scrollY - last) > 2) { raf = 0; target = current = last = window.scrollY; return; }
    const dt = Math.min(64, now - (prevT || now - 16)); prevT = now;
    current += (target - current) * (1 - Math.exp(-dt / EASE));
    if (Math.abs(target - current) < 0.5) current = target;
    window.scrollTo({ top: current, behavior: 'instant' });
    last = window.scrollY;
    raf = current === target ? 0 : requestAnimationFrame(frame);
  };

  // what each element is (scrolls on its own? fixed?), remembered for half a second so a wheel flick doesn't
  // re-read the styles of every element under the pointer on every event
  let seen = new WeakMap();
  const kind = (el, now) => {
    let k = seen.get(el);
    if (!k || now - k.t > 500) {
      const cs = getComputedStyle(el);
      k = { t: now, scrolls: /(auto|scroll|overlay)/.test(cs.overflowY), fixed: cs.position === 'fixed' };
      seen.set(el, k);
    }
    return k;
  };
  // let the wheel through where something else should scroll: an open panel or list, a row, a locked page
  const scrollsItself = (el, dy) => {
    const now = performance.now();
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const k = kind(el, now);
      if (k.scrolls && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
      if (k.fixed) return true;     // drawers, chat, dialogs: never scroll the page behind them
    }
    return false;
  };

  window.addEventListener('wheel', e => {
    if (e.defaultPrevented || e.ctrlKey || off()) return;          // a held section already took it, or pinch-zoom
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          // sideways: the card rows handle it
    const cs = getComputedStyle(document.body), hs = getComputedStyle(root);
    if (cs.overflowY === 'hidden' || hs.overflowY === 'hidden') return;   // page locked behind a panel
    let dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (scrollsItself(e.target, dy)) return;
    e.preventDefault();
    if (!raf) { target = current = last = window.scrollY; prevT = 0; }
    target = Math.max(0, Math.min(maxY(), target + dy));
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: false });

  window.addEventListener('resize', () => { target = Math.min(target, maxY()); seen = new WeakMap(); });
  ['keydown', 'pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { if (raf) cancel(); }, { passive: true }));
})();
