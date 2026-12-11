/* Home page on phones (Figma 1127:20845, v1.37.0). Only the phone-only pieces live here:
   the award and testimonial sliders, the gallery carousel, the footer accordions and the tab bar.
   Everything does nothing on desktop (html without .ph), where these blocks are hidden. */
(() => {
  const root = document.documentElement;
  const ph = () => root.classList.contains('ph');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- one-at-a-time sliders: awards (ticks) and testimonials (bar) ---------- */
  document.querySelectorAll('.recm, .voice').forEach(sec => {
    const slides = [...sec.querySelectorAll('.mslide')];
    if (slides.length < 2) return;
    const ticks = sec.querySelector('.mnavi__ticks');
    const thumb = sec.querySelector('.mnavi__bar i');
    if (ticks) slides.forEach(() => ticks.append(document.createElement('i')));
    if (thumb) thumb.style.width = `${100 / slides.length}%`;
    let i = 0;
    const paint = () => {
      slides.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      if (ticks) [...ticks.children].forEach((t, k) => t.classList.toggle('is-on', k === i));
      if (thumb) thumb.style.transform = `translateX(${i * 100}%)`;
    };
    const go = d => { i = (i + d + slides.length) % slides.length; paint(); };
    sec.querySelectorAll('.mnavi__btn').forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
    // a sideways swipe on the slide moves one
    const track = sec.querySelector('.mslides');
    let x0 = null, y0 = 0;
    track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    track.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    paint();
  });

  /* ---------- gallery: the picture in the middle is full strength, its caption under it ---------- */
  const track = document.getElementById('galmTrack');
  const cap = document.getElementById('galmCap');
  if (track && cap) {
    const items = [...track.children];
    let cur = -1, raf = 0;
    const pick = () => {
      raf = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      items.forEach((it, k) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
      if (best === cur) return;
      cur = best;
      items.forEach((it, k) => it.classList.toggle('is-on', k === best));
      cap.textContent = items[best].dataset.cap || '';
    };
    track.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pick); }, { passive: true });
    // start on the second picture, so there is one either side (as in the design)
    const start = () => {
      if (!ph() || !track.clientWidth) return;
      const it = items[1] || items[0];
      track.scrollLeft = it.offsetLeft + it.offsetWidth / 2 - track.clientWidth / 2;
      pick();
    };
    window.addEventListener('load', start);
    start();
    let wasPh = ph();
    window.addEventListener('resize', () => { if (ph() && !wasPh) start(); wasPh = ph(); });
  }

  /* ---------- journal: on phones the lead story is the first slide of the row (put back on desktop) ---------- */
  const lead = document.querySelector('.journal .post--lead');
  const jTrack = document.getElementById('jTrack');
  const side = document.querySelector('.journal__side');
  if (lead && jTrack && side) {
    const placeLead = () => {
      if (ph()) { if (lead.parentNode !== jTrack) { jTrack.prepend(lead); jTrack.scrollLeft = 0; jTrack.dispatchEvent(new Event('scroll')); } }
      else if (lead.parentNode === jTrack) { side.before(lead); jTrack.dispatchEvent(new Event('scroll')); }
    };
    placeLead();
    window.addEventListener('resize', placeLead);
  }

  /* ---------- footer: Explore, Services and Company fold away on phones (Explore starts open) ---------- */
  const cols = [...document.querySelectorAll('.foot__col')];
  const heads = cols.map(c => c.querySelector('.foot__h'));
  const syncFoot = () => heads.forEach((h, k) => {
    if (!h) return;
    if (ph()) { h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', String(cols[k].classList.contains('is-open'))); }
    else { h.removeAttribute('role'); h.removeAttribute('tabindex'); h.removeAttribute('aria-expanded'); }
  });
  if (cols[0]) cols[0].classList.add('is-open');
  heads.forEach((h, k) => {
    if (!h) return;
    const toggle = () => { if (!ph()) return; const open = cols[k].classList.toggle('is-open'); h.setAttribute('aria-expanded', String(open)); };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
  syncFoot();
  window.addEventListener('resize', syncFoot);

  /* ---------- tab bar: Wishlist opens the same panel as the header heart ---------- */
  const wl = document.querySelector('.mtab [data-mtab="wishlist"]');
  if (wl) wl.addEventListener('click', () => { const b = document.querySelector('.mnav__wl'); if (b) b.click(); });
  const home = document.querySelector('.mtab a[href="#top"]');
  if (home) home.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
})();
