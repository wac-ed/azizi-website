/* Home page intro (hero fades in, short pause, then about 3.8s): the hero (no blur), the five Azizi lines build up from the bottom, the AZIZI word wipes in,
   the logo flies up into the header, and the header, title and search bar settle into place.
   Skipped for reduced motion; a click or key press skips it. */
(() => {
  const root = document.documentElement;
  const box = document.getElementById('intro');
  if (!box || !root.classList.contains('intro-wait')) { if (box) box.remove(); return; }
  const logo = box.querySelector('.intro__logo');
  const bars = [...box.querySelectorAll('.intro__bars i')];
  const word = box.querySelector('.intro__word');
  const veil = box.querySelector('.intro__veil');
  const E = 'cubic-bezier(.22,1,.36,1)';
  const anims = [];
  const play = (n, k, o) => { const a = n.animate(k, Object.assign({ fill: 'both', easing: E }, o)); anims.push(a); return a; };
  let done = false;

  const cover = box.querySelector('.intro__cover');
  let t1 = 0;
  /* 1. wait for the hero picture (at most 1.6s) so it never pops in, 2. fade it in from dark,
     3. a short pause, 4. the logo builds */
  function begin() {
    if (begin.ran || done) return; begin.ran = true;
    const FADE = 500, PAUSE = 150, S = FADE + PAUSE;
    play(cover, [{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease' });
    // the lines build up from the bottom line to the top one
    bars.slice().reverse().forEach((b, i) => play(b, [{ transform: 'translateY(140%) scaleX(0)', opacity: 0 }, { transform: 'translateY(0) scaleX(1)', opacity: 1 }], { duration: 700, delay: S + i * 150 }));
    play(word, [{ clipPath: 'inset(0 100% 0 20%)', opacity: .2 }, { clipPath: 'inset(0 0% 0 20%)', opacity: 1 }], { duration: 850, delay: S + 1000 });
    t1 = setTimeout(fly, S + 2050);
  }
  const bg = document.querySelector('.hero__bg');
  if (bg && bg.tagName === 'VIDEO') {           // hero video: start once its first frame is ready (the poster shows meanwhile)
    if (bg.readyState >= 2) begin();
    else { bg.addEventListener('loadeddata', begin, { once: true }); bg.addEventListener('error', begin, { once: true }); setTimeout(begin, 1600); }
  } else if (bg && !bg.complete) {
    bg.addEventListener('load', () => (bg.decode ? bg.decode().catch(() => {}) : Promise.resolve()).then(begin), { once: true });
    bg.addEventListener('error', begin, { once: true });
    setTimeout(begin, 1600);
  } else (bg && bg.decode ? bg.decode().catch(() => {}) : Promise.resolve()).then(begin);

  const target = () => [...document.querySelectorAll('.mnav__logo, .nav__logo')].find(n => n.offsetWidth && getComputedStyle(n).display !== 'none' && n.getBoundingClientRect().width > 0);
  function fly() {
    const t = target(), from = logo.getBoundingClientRect();
    root.classList.add('intro-in');
    play(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: 'ease' });
    if (t) {
      const to = t.getBoundingClientRect();
      const s = to.width / from.width;
      play(logo, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${s})` }], { duration: 950 });
    } else play(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
    setTimeout(finish, 980);
  }
  function finish() {
    if (done) return; done = true;
    anims.forEach(a => a.cancel());
    root.classList.remove('intro-wait');
    box.remove();
    setTimeout(() => root.classList.remove('intro-in'), 1800);
  }
  const skip = () => { clearTimeout(t1); begin.ran = true; if (!done) { root.classList.add('intro-in'); finish(); } };
  box.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchmove', skip, { once: true, passive: true });
  addEventListener('scroll', () => { if (scrollY > 40) skip(); }, { passive: true });
})();
