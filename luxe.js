/* Luxe motion layer (v1.25.0) — loaded in <head> on every page, before the deferred vendor files
   (vendor/gsap.min.js, SplitText.min.js, CustomEase.min.js, lenis.min.js).
   The stack is plain HTML/JS, so the motion "components" are small functions here:
     Lenis smooth scroll · Reveal / RevealGroup · SplitText · ParallaxImage · ExpandMedia · CurtainReveal · page transition
   Animates only transform, opacity and clip-path. Skipped entirely for prefers-reduced-motion (the page then
   shows everything at once) and with ?luxe=off. Remove the luxe.css / luxe.js / vendor lines to take it out:
   the older motion.js and smooth.js add-ons switch back on by themselves. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || /[?&]luxe=off\b/.test(location.search)) return;
  root.classList.add('lx');

  /* ---------- Page transition, arriving half: the panel already covers the page before it paints ---------- */
  const PT_KEY = 'lx-pt';
  let arriving = false;
  try { arriving = sessionStorage.getItem(PT_KEY) === '1'; sessionStorage.removeItem(PT_KEY); } catch (e) {}
  if (arriving) root.classList.add('lx-arrive');

  document.addEventListener('DOMContentLoaded', start);

  function start() {
    const gsap = window.gsap;
    if (!gsap || !window.SplitText || !window.CustomEase || !window.Lenis) {   // a vendor file is missing: fall back to the page as it was
      root.classList.remove('lx', 'lx-arrive');
      return;
    }
    gsap.registerPlugin(SplitText, CustomEase);

    /* ---------- Easing tokens (same values as the CSS variables in luxe.css) ---------- */
    CustomEase.create('outExpo', '0.16,1,0.3,1');
    CustomEase.create('outQuint', '0.22,1,0.36,1');
    CustomEase.create('outCubic', '0.33,1,0.68,1');
    CustomEase.create('inOut', '0.65,0,0.35,1');
    CustomEase.create('reveal', '0.25,0.1,0.35,1');      // Reveal's own curve

    const home = !document.body.classList.contains('ai-page');
    const page = document.querySelector('main.page');
    const phone = () => root.classList.contains('ph');
    const outside = el => el.closest('.slides-pin, .intro, .nav, .mnav, .search, .wl, .aza, .flt, dialog');

    /* ---------- 1. Lenis: one instance for the window, driven by GSAP's requestAnimationFrame ticker ---------- */
    const PANELS = '.wl, .aza, .flt, .sf-adv, .sf-menu, .panel, dialog, .mnav__sheet, [data-lenis-prevent]';
    const locked = () => {
      const b = getComputedStyle(document.body).overflowY, h = getComputedStyle(root).overflowY;
      return b === 'hidden' || h === 'hidden';
    };
    const lenis = /[?&]smooth=off\b/.test(location.search) ? null : new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      allowNestedScroll: true,                              // lists and panels that scroll themselves keep the wheel
      prevent: n => n.matches(PANELS) || getComputedStyle(n).position === 'fixed',
      // the held Venice slider and the categories row take the wheel first (they call preventDefault);
      // sideways gestures belong to the card rows; a locked page (open panel) is left alone
      virtualScroll: ({ deltaX, deltaY, event }) =>
        !(event.defaultPrevented || event.ctrlKey || Math.abs(deltaX) > Math.abs(deltaY) || locked()),
    });
    window.AZLenis = lenis;
    gsap.ticker.lagSmoothing(0);
    // main.js asks "where is the page heading?" and "stop gliding" through this (it used smooth.js before)
    if (lenis) gsap.ticker.add(t => lenis.raf(t * 1000));
    if (lenis) window.AZSmooth = {
      target: () => (lenis.isScrolling === 'smooth' ? lenis.targetScroll : window.scrollY),
      cancel: () => lenis.scrollTo(window.scrollY, { immediate: true, force: true }),
    };

    /* ---------- 2. Reveal / RevealGroup: fade + rise 32px → 0, once, when 30% is in view ---------- */
    const STAGGER = 0.065;
    const shown = new WeakSet();
    const inView = (e) => e.isIntersecting &&
      (e.intersectionRatio >= 0.3 || e.intersectionRect.height >= window.innerHeight * 0.3);
    const byOrder = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

    const play = new Map();          // element -> function(delay) that plays its entrance
    const io = new IntersectionObserver(entries => {
      const now = entries.filter(inView).map(e => e.target).filter(el => !shown.has(el)).sort(byOrder);
      now.forEach((el, i) => { shown.add(el); io.unobserve(el); const f = play.get(el); if (f) f(i * STAGGER); });
    }, { threshold: [0, 0.3, 0.6, 1] });

    function reveal(el, delay0 = 0) {
      if (!el || play.has(el)) return;
      gsap.set(el, { opacity: 0, y: 32 });
      play.set(el, d => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'reveal', delay: delay0 + d, clearProps: 'transform,opacity' }));
      io.observe(el);
    }

    /* ---------- 3. SplitText: lines slide up 110% → 0 inside masks; the text stays readable (aria-label) ---------- */
    function paintLines(h, lines) {
      // gradient headings: each line carries the heading's own gradient, sized and placed as on the whole heading
      if (!h.classList.contains('grad-text')) return;
      const img = h._lxBg, hr = h.getBoundingClientRect(), k = h.offsetWidth / (hr.width || 1);
      lines.forEach(l => {
        const m = l.parentElement.getBoundingClientRect(), pad = parseFloat(getComputedStyle(l.parentElement).paddingTop) || 0;
        Object.assign(l.style, {
          backgroundImage: img, backgroundRepeat: 'no-repeat',
          backgroundSize: `${h.offsetWidth}px ${h.offsetHeight}px`,
          backgroundPosition: `${-(m.left - hr.left) * k}px ${-((m.top - hr.top) * k + pad)}px`,
          webkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', webkitTextFillColor: 'transparent',
        });
      });
    }
    function split(h, auto = true) {
      if (h._lx) return h._lx;
      h._lxBg = getComputedStyle(h).backgroundImage;
      if (!h.hasAttribute('aria-label')) h.setAttribute('aria-label', h.innerText.replace(/\s+/g, ' ').trim());   // the whole heading, read as one
      const st = { done: false, lines: [] };
      h._lx = st;
      SplitText.create(h, {
        type: 'lines', mask: 'lines', linesClass: 'lx-line', aria: 'none', autoSplit: true,
        onSplit(self) {
          st.lines = self.lines;
          self.masks.forEach(m => m.setAttribute('aria-hidden', 'true'));
          h.classList.add('lx-split');
          paintLines(h, self.lines);
          gsap.set(self.lines, { yPercent: st.done ? 0 : 110 });
        },
      });
      st.run = (d = 0) => {
        st.done = true;
        return gsap.to(st.lines, { yPercent: 0, duration: 0.76, ease: 'outCubic', delay: 0.18 + d, stagger: 0.055 });
      };
      if (auto) { play.set(h, d => st.run(d)); io.observe(h); }
      return st;
    }

    /* ---------- 4. ParallaxImage: drift ±(strength × 0.5 desktop / 0.2 phone) over the frame's pass through the screen,
       through a spring (stiffness 120, damping 30, mass 0.3), whole pixels, picture scaled 1.15 inside its frame ---------- */
    const SPRING = { k: 120, c: 30, m: 0.3, rest: 0.001 };
    const par = [];
    function parallax(img, frame, strength = 40, scale = 1.15) {
      if (!img || !frame) return;
      img.classList.add('lx-par');
      const it = { img, frame, strength, scale, x: null, v: 0, out: null, zoom: 1 };
      par.push(it);
      return it;
    }
    const target = (it, vh) => {
      const r = it.frame.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return null;                // far off screen
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));      // "start end" → "end start"
      const y = it.strength * (phone() ? 0.2 : 0.5);
      return -y + 2 * y * p;
    };
    function stepParallax(dtMs) {
      const vh = window.innerHeight, dt = Math.min(0.05, dtMs / 1000);
      const goals = par.map(it => target(it, vh));                           // read everything first …
      par.forEach((it, i) => {                                               // … then write
        const goal = goals[i];
        if (goal === null) return;
        if (it.x === null) { it.x = goal; it.v = 0; }
        else {
          for (let t = 0; t < dt; t += 0.004) {                               // small steps keep the spring steady
            const h = Math.min(0.004, dt - t);
            it.v += ((SPRING.k * (goal - it.x) - SPRING.c * it.v) / SPRING.m) * h;
            it.x += it.v * h;
          }
          if (Math.abs(goal - it.x) < SPRING.rest && Math.abs(it.v) < SPRING.rest) { it.x = goal; it.v = 0; }
        }
        const px = Math.round(it.x), s = it.scale * (it.zoomIn || 1);
        const out = `${px}|${s.toFixed(4)}`;
        if (out !== it.out) { it.out = out; it.img.style.translate = `0 ${px}px`; it.img.style.scale = s.toFixed(4); }
      });
    }
    gsap.ticker.add((t, dt) => { if (par.length) stepParallax(dt); });

    /* ---------- 5. ExpandMedia: clip-path inset(0 X% 0 X%), X 5 → 0 from "start end" to 80% of the way to "center center"; ≥ 640px only ---------- */
    const expand = [];
    function expandMedia(frame, layers) {
      layers = layers.filter(Boolean);
      if (!frame || !layers.length) return;
      layers.forEach(l => l.classList.add('lx-expand'));
      expand.push({ frame, layers, out: null });
    }
    gsap.ticker.add(() => {
      if (!expand.length) return;
      const vh = window.innerHeight, wide = window.innerWidth >= 640 && !phone();
      expand.forEach(e => {
        let x = 0;
        if (wide) {
          const r = e.frame.getBoundingClientRect();
          const startTop = vh, endTop = vh / 2 - r.height / 2;               // top at screen bottom → centre on centre
          const p = Math.min(1, Math.max(0, (startTop - r.top) / ((startTop - endTop) || 1)));
          x = 5 * (1 - Math.min(1, p / 0.8));
        }
        const out = x.toFixed(2);
        if (out !== e.out) { e.out = out; e.layers.forEach(l => { l.style.clipPath = x ? `inset(0 ${out}% 0 ${out}%)` : ''; }); }
      });
    });

    /* ---------- 6. CurtainReveal: clip-path inset(100% 0 0 0) → inset(0), 1200ms ease-out-expo, staggered as they come in ---------- */
    // (an IntersectionObserver sees a fully clipped box as hidden, so the frames are checked on the ticker instead)
    const curtains = [];
    const curtain = el => { if (el && !el.classList.contains('lx-curtain')) { el.classList.add('lx-curtain'); curtains.push(el); } };
    gsap.ticker.add(() => {
      if (!curtains.length) return;
      const vh = window.innerHeight, vw = window.innerWidth;
      const open = curtains.filter(el => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        const h = Math.min(r.bottom, vh) - Math.max(r.top, 0), w = Math.min(r.right, vw) - Math.max(r.left, 0);
        return h >= Math.min(r.height, vh) * 0.3 && w >= Math.min(r.width, vw) * 0.3;
      });
      open.forEach((el, i) => {
        curtains.splice(curtains.indexOf(el), 1);
        el.style.setProperty('--lx-d', `${Math.round(i * 90)}ms`);
        el.classList.add('lx-open');
        el.addEventListener('transitionend', () => el.classList.add('lx-done'), { once: true });
      });
    });

    /* ---------- 7. Page transition, leaving half ---------- */
    let leaving = false;
    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || leaving) return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html?$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;   // same page (anchors, #top)
      e.preventDefault();
      leaving = true;
      const pt = document.createElement('div');
      pt.className = 'lx-pt';
      pt.setAttribute('aria-hidden', 'true');
      document.body.appendChild(pt);
      pt.getBoundingClientRect();
      pt.classList.add('is-in');
      let gone = false;
      const go = () => { if (gone) return; gone = true; try { sessionStorage.setItem(PT_KEY, '1'); } catch (err) {} location.href = url.href; };
      pt.addEventListener('transitionend', go, { once: true });
      setTimeout(go, 1100);
    }, false);
    // back / forward from the cache: never come back to a covered page
    window.addEventListener('pageshow', ev => {
      if (!ev.persisted) return;
      leaving = false;
      document.querySelectorAll('.lx-pt').forEach(n => n.remove());
      root.classList.remove('lx-arrive', 'lx-leave');
    });
    // arriving: wait for the pictures on screen (at most 2.5s), then the panel carries on down (700ms ease-in-out)
    if (arriving) {
      const onScreen = [...document.images].filter(img => {
        const r = img.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight && r.width > 0 && !img.complete;
      });
      const wait = onScreen.map(img => new Promise(res => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true }); }));
      Promise.race([Promise.all(wait), new Promise(res => setTimeout(res, 2500))]).then(() => {
        requestAnimationFrame(() => {
          root.classList.add('lx-leave');
          setTimeout(() => root.classList.remove('lx-arrive', 'lx-leave'), 760);
        });
      });
    }

    /* ---------- Every page: footer ---------- */
    document.querySelectorAll('.foot .foot__logo, .foot .foot__msg, .foot .foot__news, .foot .foot__col, .foot .foot__social, .foot .foot__btns, .foot .foot__legal')
      .forEach(el => reveal(el));

    if (!home || !page) return;

    /* ---------- Home ---------- */
    const $ = s => [...page.querySelectorAll(s)].filter(el => !outside(el));

    // Hero: the headline splits and rises once the logo intro hands over, then the search and scroll cue follow;
    // the photo settles from 1.1 to 1 over about 2s (on top of its parallax framing)
    const heroTitle = page.querySelector('.hero__title');
    const heroBits = ['.search', '.hero__scroll', '.hero__scroll-line'].map(s => page.querySelector(s)).filter(Boolean);
    const heroBg = page.querySelector('.hero__bg');
    const heroPar = parallax(heroBg, page.querySelector('.hero'), 40, 1.05);
    heroBits.forEach(el => gsap.set(el, { opacity: 0, y: 32 }));
    const heroSplit = heroTitle ? split(heroTitle, false) : null;
    let heroRan = false;
    const heroIn = () => {
      if (heroRan) return; heroRan = true;
      if (heroPar) {
        const z = { v: 1.1 };
        heroPar.zoomIn = z.v;
        gsap.to(z, { v: 1, duration: 2, ease: 'outQuint', onUpdate: () => { heroPar.zoomIn = z.v; } });
      }
      if (heroSplit) heroSplit.run(0);
      heroBits.forEach((el, i) => gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'reveal', delay: 0.55 + i * STAGGER, clearProps: 'transform,opacity' }));
    };
    if (heroPar) heroPar.zoomIn = 1.1;
    const introGate = () => !root.classList.contains('intro-wait') || root.classList.contains('intro-in');
    document.fonts.ready.then(() => {
      if (introGate()) heroIn();
      else new MutationObserver((m, mo) => { if (introGate()) { mo.disconnect(); heroIn(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
    });

    // Section headings: SplitText (after the fonts are in, so the lines break where they will stay)
    document.fonts.ready.then(() => $('h2.h-display, .poss__line, .clouds__title').forEach(h => split(h)));

    // Paragraphs, eyebrows, links, list items, stats and cards: Reveal / RevealGroup
    $([
      '.eyebrow', '.body', '.link-cta', '.btn-pill',
      '.about__stat', '.about__stat-label', '.about__media', '.about__prog',
      '.poss__curve', '.card', '.cards__progress', '.poss__arrows',
      '.burj__wordmark', '.burj__rotate',
      '.location__list > li', 'div.location__tower',
      '.cat__text', '.cat__cta', '.cat__progress',
      '.invest__list > li',
      '.gtile--copy .gallery__body > *',
      '.proof__h', '.proof__note', '.proof__nav', '.rcard', '.tcard', '.sl-progress',
      '.post__meta', '.post__title',
      '.book__team', '.book__mail', '.book__card', '.book__tabs',
      '.clouds__text',
    ].join(',')).filter((el, i, all) => !all.some(o => o !== el && o.contains(el)))   // a card reveals as one, not twice
      .forEach(el => reveal(el));

    // Large feature pictures: ParallaxImage
    const one = s => page.querySelector(s);
    parallax(one('.about__media > img'), one('.about__media'), 40);
    $('.card__media').forEach(m => parallax(m.querySelector('img'), m, 30));
    const tower = one('div.location__tower');
    if (tower) tower.querySelectorAll('img').forEach(img => parallax(img, tower, 40));
    parallax(one('.invest__bg'), one('.invest'), 40);
    parallax(one('.clouds__bg'), one('.clouds'), 40);

    // The one full-width showcase: ExpandMedia on the Burj Azizi photo
    expandMedia(one('.burj'), [one('.burj__bg'), one('.burj__mist')]);

    // Grid and gallery pictures: CurtainReveal, staggered
    $('.gtile--img, .gtile--cap, .cat__media, .post__img, .rcard__img').forEach(curtain);

    // pictures that load late change heights: keep the IntersectionObservers honest
    window.addEventListener('load', () => lenis && lenis.resize());
  }
})();
