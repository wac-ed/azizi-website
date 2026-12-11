(() => {
  const root = document.documentElement;

  /* Scale the 1920px artboard to the viewport */
  const fit = () => {
    window.AZFit.apply();
    const z = window.AZFit.s;
    // hero fills the first screen so the search bar is always visible (design height 1080, never below 620)
    root.style.setProperty('--hero-h', `${Math.round(Math.max(620, Math.min(1080, window.innerHeight / z)))}px`);
  };
  fit();
  window.addEventListener('resize', fit);

  /* Nav: transparent over the hero; once past it, the frosted light bar stays on for the rest of
     the page (it no longer switches back over dark sections) */
  const nav = document.getElementById('nav');
  const heroSec = document.querySelector('.hero');
  const afterHero = heroSec && heroSec.nextElementSibling;   // the hero may hold still while this slides over it, so watch its top edge
  const updateNav = () => {
    const probe = nav.getBoundingClientRect().bottom / 2;
    const overHero = !!heroSec && (afterHero ? afterHero.getBoundingClientRect().top : heroSec.getBoundingClientRect().bottom) > probe;
    nav.classList.toggle('is-light', !overHero);
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* Unified search: one field takes keywords or questions; the panel offers the fitting action */
  const form = document.getElementById('search');
  const input = document.getElementById('searchInput');
  const field = input.closest('.search__field');
  const panel = document.getElementById('searchPanel');
  const submit = document.getElementById('searchSubmit');
  const submitLabel = document.getElementById('submitLabel');
  const typeEl = document.getElementById('typeText');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const AI_PROMPTS = [
    'Which community suits a family with school-age children?',
    'Show ready to move apartments in Dubai',
    'Find me a 2 bedroom near the metro under AED 1.5M',
    'A waterfront villa handed over in 2028',
  ];
  const POPULAR = ['Azizi Venice', 'Dubai South', 'Ready to move', 'Apartments'];
  const PROJECTS = [{ name: 'Azizi Venice', area: 'dubai south', meta: 'Dubai South · from AED 1.96M', target: '.slides' }];
  const EXAMPLES = AI_PROMPTS;   // the four example questions from the Figma hero

  /* placeholder typewriter, mixing keywords and questions */
  let p = 0, i = 0, deleting = false;
  const tick = () => {
    const text = EXAMPLES[p];
    if (reduce) { typeEl.textContent = 'a project, area or question'; return; }
    if (!deleting) {
      typeEl.textContent = text.slice(0, ++i);
      if (i === text.length) { deleting = true; return setTimeout(tick, 1800); }
      return setTimeout(tick, 42);
    }
    typeEl.textContent = text.slice(0, --i);
    if (i === 0) { deleting = false; p = (p + 1) % EXAMPLES.length; return setTimeout(tick, 350); }
    setTimeout(tick, 16);
  };
  tick();

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const looksLikeQuestion = q => {
    const words = q.trim().split(/\s+/).filter(Boolean);
    return /\?\s*$/.test(q) || words.length >= 4 ||
      /^(which|what|where|when|how|why|who|find|show|is|are|can|should|best|i\s|looking|compare|recommend)/i.test(q.trim());
  };

  let items = [], sel = 0;
  /* AI | Search pill: shows which action Enter will take, and lets the person switch it */
  const pill = document.getElementById('modePill');
  /* The toggle switches the bar between two ways to search (Figma 238:2171 / 238:2219):
     AI   — type anything, in your own words;
     Search — pick Community, Property Type, Bedrooms and Price. */
  let view = 'ai';
  const filtersEl = document.getElementById('searchFilters');
  const setPill = kind => {
    pill.querySelectorAll('.modepill__opt').forEach(b => b.setAttribute('aria-checked', String(b.dataset.kind === kind)));
    pill.classList.toggle('is-search', kind === 'search');
  };
  const setView = v => {
    if (v === view) return;
    view = v;
    setPill(v);
    form.classList.toggle('is-filters', v === 'search');
    filtersEl.inert = v !== 'search';
    field.inert = v === 'search';
    closeMenu(); if (typeof closeAdv === 'function') closeAdv();
    if (v === 'search') { closePanel(); input.blur(); }
    else setTimeout(() => quietFocus(), 180);
    paint();
  };
  pill.querySelectorAll('.modepill__opt').forEach(b => b.addEventListener('click', () => setView(b.dataset.kind)));
  const modeFor = q => (looksLikeQuestion(q) ? 'ai' : 'search');
  const option = (kind, parts, meta, run) => {
    const b = el('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'option');
    b.append(el('span', `opt__icon opt__icon--${kind}`));
    const t = el('span', 'opt__text');
    parts.forEach(([txt, strong]) => t.append(strong ? el('b', null, txt) : document.createTextNode(txt)));
    b.append(t);
    if (meta) b.append(el('span', 'opt__meta', meta));
    b.append(el('span', 'opt__key', 'Enter'));
    b._kind = kind; b._run = run;
    return b;
  };
  const group = (label, children) => {
    const g = el('div', 'panel__group');
    if (label) g.append(el('p', 'panel__label', label));
    children.forEach(c => g.append(c));
    return g;
  };

  const render = () => {
    const q = input.value.trim();
    panel.replaceChildren();
    items = [];
    if (!q) {
      const asks = AI_PROMPTS.map(t => option('ai', [[t]], null, () => fill(t)));
      const chips = el('div', 'chips');
      POPULAR.forEach(t => {
        const c = el('button', 'chip', t); c.type = 'button'; c.setAttribute('role', 'option');
        c._kind = 'search'; c._run = () => fill(t);
        chips.append(c);
      });
      panel.append(group('Ask in your own words', asks), group('Popular searches', [chips]));
      items = [...asks, ...chips.children];
    } else {
      // while typing, only matching projects are suggested; Enter runs the search in the pill's mode
      const matches = PROJECTS.filter(pj => pj.name.toLowerCase().includes(q.toLowerCase()) ||
        q.toLowerCase().includes(pj.area))
        .map(pj => option('place', [[pj.name, true]], pj.meta, () => openProject(pj)));
      if (matches.length) panel.append(group('Projects', matches));
      items = matches;
    }
    items.forEach((n, k) => n.addEventListener('click', () => { sel = k; choose(); }));
    if (q) { if (sel >= items.length) sel = -1; } else { sel = Math.max(0, Math.min(sel, items.length - 1)); }
    if (q && !items.length) closePanel(); else if (document.activeElement === input) openPanel();
    paint();
  };

  const paint = () => {
    items.forEach((n, k) => n.setAttribute('aria-selected', String(k === sel)));
    const q = input.value.trim();
    const cur = sel >= 0 ? items[sel] : null;
    const mode = q ? modeFor(q) : 'ai';
    const kind = q && cur ? cur._kind : mode;
    submit.classList.toggle('is-ai', view === 'ai' && kind === 'ai');
    setPill(view);
    submitLabel.textContent = view === 'search' || !q ? 'Search' : kind === 'ai' ? 'Ask AI' : kind === 'place' ? 'View' : 'Search';   // at rest it reads “Search”, as in Figma   // at rest it reads “Search”, as in Figma
  };

  /* Both actions open the results page. The question travels in window.name (works inside sandboxed frames)
     and sessionStorage (if allowed). */
  const goResults = (q, mode) => {
    try { window.name = JSON.stringify({ aziziAsk: q, mode, aziziNew: true }); } catch (e) { /* ignore */ }   // a new search from the hero starts a new conversation
    try { sessionStorage.setItem('azizi.ask', q); } catch (e) { /* storage blocked: window.name still carries it */ }
    closePanel();
    window.location.href = 'ai.html';
  };
  const runAI = q => goResults(q, 'ai');
  const runSearch = q => goResults(q, 'search');
  const openProject = pj => { closePanel(); document.querySelector(pj.target).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  /* a suggestion fills the box so it can be edited; Enter or the button then runs it */
  const fill = t => {
    input.value = t;
    field.classList.add('has-value');
    input.focus();
    input.setSelectionRange(t.length, t.length);
    sel = -1; render();
  };
  const choose = () => {
    const q = input.value.trim(), cur = sel >= 0 ? items[sel] : null;
    if (cur) return cur._run();
    if (q) (modeFor(q) === 'ai' ? runAI : runSearch)(q);
  };

  let openRaf = 0;
  const openPanel = () => { panel.hidden = false; cancelAnimationFrame(openRaf); openRaf = requestAnimationFrame(() => panel.classList.add('is-open')); input.setAttribute('aria-expanded', 'true'); };
  const closePanel = () => { cancelAnimationFrame(openRaf); panel.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 250); };

  /* suggestions only when the person engages the box (click, tap, Tab or typing), never on focus moved by the page */
  let quiet = false;
  function quietFocus() { quiet = true; input.focus({ preventScroll: true }); quiet = false; }
  window.AZQuietFocus = quietFocus;
  input.addEventListener('focus', () => { form.classList.add('is-focused'); if (quiet) return; sel = input.value.trim() ? -1 : 0; render(); });
  input.addEventListener('pointerdown', () => { if (document.activeElement === input && !panel.classList.contains('is-open')) { sel = input.value.trim() ? -1 : 0; requestAnimationFrame(render); } });
  input.addEventListener('input', () => { field.classList.toggle('has-value', input.value.length > 0); sel = input.value.trim() ? -1 : 0; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      sel = sel < 0 ? (e.key === 'ArrowDown' ? 0 : items.length - 1) : (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      paint(); items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Escape') { closePanel(); input.blur(); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (view === 'search') { closeAdv(); return goFilterPage(); }
    if (!input.value.trim() && !panel.classList.contains('is-open')) { quietFocus(); return; }
    choose();
  });
  document.addEventListener('pointerdown', e => {
    if (!form.contains(e.target)) { closePanel(); form.classList.remove('is-focused'); }
    if (!e.target.closest('.sf, .sf-menu')) closeMenu();
  });

  /* ---------- Search mode: Community · Property Type · Bedrooms · Price (+ more) ---------- */
  /* same reference list as shared.js COMMUNITIES (shared.js loads after this script on the home page) */
  const COMMUNITY_LIST = ['Al Furjan', 'Um Fanain', 'Jebel Ali', 'Palm Jumeirah', 'Meydan – Riviera', 'Jumeirah Village Circle', 'Azizi Milan',
    'Studio City', 'Dubai South – Azizi Venice', 'Al Jaddaf & DHCC', 'Dubai Sports City', 'Dubai Islands', 'Sheikh Zayed Road'];
  const FILTERS = {
    area: { label: 'Community', opts: [['Any', null], ...COMMUNITY_LIST.map(a => [a, a])] },
    type: { label: 'Property Type', opts: [['Any', null], ['Apartment', 'apartment'], ['Villa / Townhouse', 'villa']] },
    beds: { label: 'Bedrooms', opts: [['Any', null], ['Studio', 0], ['1 Bedroom', 1], ['2 Bedrooms', 2], ['3 Bedrooms', 3], ['4+ Bedrooms', 4]] },
    price: { label: 'Price', opts: [['Any', null], ['Under AED 1M', '1M'], ['Under AED 1.5M', '1.5M'], ['Under AED 2M', '2M'], ['Under AED 3M', '3M']] },
  };
  const MORE = { handover: [['Any', null], ['Ready to move', 'ready'], ['By 2027', '2027'], ['By 2028', '2028']] };
  const fv = { area: null, type: null, beds: null, price: null, handover: null, waterfront: false, metro: false };
  const menu = document.getElementById('sfMenu');
  let menuFor = null;
  const short = (key, label) => key === 'beds' ? label.replace(' Bedrooms', ' BR').replace(' Bedroom', ' BR') : key === 'price' ? label.replace('Under ', '< ') : label;
  function closeMenu() {
    if (!menuFor) return;
    const b = form.querySelector(`.sf[data-key="${menuFor}"] button`); if (b) b.setAttribute('aria-expanded', 'false');
    menuFor = null;
    menu.classList.remove('is-open');
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 220);
  }
  function placeMenu(btn) {
    const z = (window.AZFit && window.AZFit.s) || 1;
    const fr = form.getBoundingClientRect(), br = btn.closest('.sf').getBoundingClientRect();
    if (document.documentElement.classList.contains('ph')) { menu.style.left = ''; return; }
    menu.style.left = `${Math.max(0, (br.left - fr.left) / z - 20)}px`;
  }
  function openMenu(key, btn) {
    if (menuFor === key) return closeMenu();
    closeMenu();
    menuFor = key;
    btn.setAttribute('aria-expanded', 'true');
    menu.replaceChildren();
    const opt = (label, on, pick) => {
      const o = el('button', 'sf-opt', label); o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', String(on));
      o.addEventListener('click', pick); return o;
    };
    if (key === 'more') { menuFor = null; btn.setAttribute('aria-expanded', 'false'); return openAdv(btn); }
    {
      menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-label', FILTERS[key].label);
      FILTERS[key].opts.forEach(([l, v]) => menu.append(opt(l, fv[key] === v, () => { fv[key] = v; paintFilters(); closeMenu(); btn.focus({ preventScroll: true }); })));
    }
    placeMenu(btn);
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    const first = menu.querySelector('[aria-selected="true"]') || menu.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  /* ---------- Advanced filters: every filter in one view (filter icon) ---------- */
  const adv = document.getElementById('sfAdv');
  const ADV = [
    ['area', 'Community', 'wide'],
    ['type', 'Property type', 'l'], ['beds', 'Bedrooms', 'r'],
    ['handover', 'Handover', 'l'], ['price', 'Price range', 'r'],
    ['must', 'Must have', 'l'],
  ];
  const optsFor = k => k === 'handover' ? MORE.handover : k === 'must' ? [['Waterfront', 'waterfront'], ['Near the metro', 'metro']] : FILTERS[k].opts;
  const isOn = (k, v) => k === 'must' ? fv[v] : fv[k] === v;
  function matchCount() {
    const P = (window.AZ && window.AZ.PROJECTS) || [];
    const lim = fv.price ? parseFloat(fv.price) * 1e6 : Infinity;
    let units = 0, projects = 0;
    P.forEach(p => {
      if (fv.area && p.area !== fv.area) return;
      if (fv.type && p.type.toLowerCase() !== fv.type) return;
      if (fv.waterfront && !p.waterfront) return;
      if (fv.metro && p.metro > 10) return;
      if (fv.handover === 'ready' && p.handover !== 'Ready') return;
      if (fv.handover && fv.handover !== 'ready' && p.handover !== 'Ready' && +(p.handover.match(/\d{4}/) || [9999])[0] > +fv.handover) return;
      const u = window.AZ.unitsFor(p).filter(x => (fv.beds == null || (fv.beds === 4 ? x.beds >= 4 : x.beds === fv.beds)) && x.price < lim);
      if (u.length) { units += u.length; projects++; }
    });
    return { units, projects };
  }
  function renderAdv() {
    adv.replaceChildren();
    const head = el('div', 'sf-adv__head');
    const title = el('p', 'sf-adv__title', 'Advanced filters');
    const x = el('button', 'sf-adv__close'); x.type = 'button'; x.setAttribute('aria-label', 'Close filters');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    x.addEventListener('click', () => closeAdv(true));
    head.append(title, x);
    const body = el('div', 'sf-adv__body');
    const cols = { wide: el('div', 'sf-adv__wide'), l: el('div', 'sf-adv__col'), r: el('div', 'sf-adv__col') };
    ADV.forEach(([k, lab, where]) => {
      const g = el('div', 'sf-adv__group'); g.dataset.k = k; g.setAttribute('role', 'group'); g.setAttribute('aria-label', lab);
      g.append(el('p', 'sf-adv__lab', lab));
      const row = el('div', 'sf-adv__chips');
      optsFor(k).forEach(([l, v]) => {
        const c = el('button', 'sf-chip', k === 'must' || v != null ? l : 'Any'); c.type = 'button';
        c.setAttribute('aria-pressed', String(isOn(k, v)));
        c.addEventListener('click', () => {
          if (k === 'must') fv[v] = !fv[v]; else fv[k] = v;
          paintFilters(); paintAdv();
        });
        c._k = k; c._v = v; row.append(c);
      });
      g.append(row); cols[where].append(g);
    });
    const grid = el('div', 'sf-adv__grid'); grid.append(cols.l, cols.r);
    body.append(cols.wide, grid);
    const foot = el('div', 'sf-adv__foot');
    const count = el('p', 'sf-adv__count'); count.setAttribute('aria-live', 'polite');
    const reset = el('button', 'sf-adv__reset', 'Reset'); reset.type = 'button';
    reset.addEventListener('click', () => { Object.keys(fv).forEach(k => { fv[k] = k === 'waterfront' || k === 'metro' ? false : null; }); paintFilters(); paintAdv(); });
    const go = el('button', 'sf-adv__go', 'Show homes'); go.type = 'button';
    go.addEventListener('click', () => { closeAdv(); goFilterPage(); });
    const acts = el('div', 'sf-adv__acts'); acts.append(reset, go);
    foot.append(count, acts);
    adv.append(head, body, foot);
    paintAdv();
  }
  function paintAdv() {
    if (adv.hidden) return;
    adv.querySelectorAll('.sf-chip').forEach(c => c.setAttribute('aria-pressed', String(isOn(c._k, c._v))));
    const { units, projects } = matchCount(), cnt = adv.querySelector('.sf-adv__count');
    cnt.textContent = units ? `${units} home type${units > 1 ? 's' : ''} across ${projects} project${projects > 1 ? 's' : ''} match your criteria.` : 'No homes match yet. Try removing a filter.';
    adv.querySelector('.sf-adv__go').disabled = !units;
  }
  let advBtn = null;
  function openAdv(btn) {
    if (!adv.hidden && adv.classList.contains('is-open')) return closeAdv(true);
    advBtn = btn; closeMenu();
    if (document.documentElement.classList.contains('ph') && adv.parentNode !== document.body) document.body.append(adv);
    adv.hidden = false; renderAdv();
    btn.setAttribute('aria-expanded', 'true'); form.classList.add('adv-open');
    requestAnimationFrame(() => adv.classList.add('is-open'));
    const f = adv.querySelector('.sf-chip[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true });
  }
  function closeAdv(refocus) {
    if (adv.hidden) return;
    adv.classList.remove('is-open'); form.classList.remove('adv-open');
    if (advBtn) { advBtn.setAttribute('aria-expanded', 'false'); if (refocus) advBtn.focus({ preventScroll: true }); }
    setTimeout(() => { if (!adv.classList.contains('is-open')) adv.hidden = true; }, 300);
  }
  adv.addEventListener('keydown', e => { if (e.key === 'Escape') closeAdv(true); });
  document.addEventListener('pointerdown', e => { if (!adv.hidden && !adv.contains(e.target) && !e.target.closest('.sf--more')) closeAdv(); });
  function paintFilters() {
    Object.keys(FILTERS).forEach(k => {
      const label = (FILTERS[k].opts.find(([, v]) => v === fv[k]) || ['Any'])[0];
      const val = form.querySelector(`#sf-${k}-val`);
      val.textContent = fv[k] == null ? 'Any' : short(k, label);
      val.closest('.sf').classList.toggle('is-set', fv[k] != null);
    });
    form.querySelector('.sf__dot').hidden = !(fv.handover || fv.waterfront || fv.metro);
    if (typeof paintAdv === 'function' && !adv.hidden) paintAdv();
  }
  form.querySelectorAll('.sf[data-key] button').forEach(b => b.addEventListener('click', () => openMenu(b.closest('.sf').dataset.key, b)));
  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const k = menuFor; closeMenu(); const b = form.querySelector(`.sf[data-key="${k}"] button`); if (b) b.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const os = [...menu.querySelectorAll('button')]; const i = os.indexOf(document.activeElement);
      e.preventDefault(); os[(i + (e.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length].focus();
    }
  });
  /* the chosen filters become a plain search the results page understands, e.g.
     "2 bedroom apartment in Dubai South under AED 1.5M, ready to move" */
  /* Search mode opens the property search page with the chosen filters in the address */
  function goFilterPage() {
    const u = new URLSearchParams();
    ['area', 'type', 'beds', 'price', 'handover'].forEach(k => { if (fv[k] != null) u.set(k, fv[k]); });
    if (fv.waterfront) u.set('wf', '1'); if (fv.metro) u.set('metro', '1');
    window.location.href = `search.html${u.toString() ? `?${u}` : ''}`;
  }
  paintFilters();
  paint();

  /* Horizontal scrollers: mouse drag + progress indicator */
  document.querySelectorAll('.scroller').forEach(el => {
    let down = false, startX = 0, startLeft = 0, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      if (el.id === 'slides' && root.classList.contains('slides-pinned')) return;
      if (el.classList.contains('categories__list') && root.classList.contains('cat-pinned')) return;   // page scroll drives it
      down = true; moved = false; startX = e.clientX; startLeft = el.scrollLeft;
      el.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const z = parseFloat(getComputedStyle(root).getPropertyValue('--zoom')) || 1;
      const dx = (e.clientX - startX) / z;
      if (Math.abs(dx) > 3) moved = true;
      el.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      el.classList.remove('is-dragging');
      if (el.id === 'slides' && !root.classList.contains('slides-pinned')) snapSlides(el);
    });
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);

    const bar = el.dataset.progress && document.getElementById(el.dataset.progress);
    const thumb = bar && bar.querySelector('.progress__thumb');
    if (thumb) {
      const update = () => {
        const max = el.scrollWidth - el.clientWidth;
        const ratio = max > 0 ? el.scrollLeft / max : 0;
        thumb.style.transform = `translateX(${ratio * (bar.offsetWidth - thumb.offsetWidth)}px)`;
      };
      el.addEventListener('scroll', update, { passive: true });
      update();
    }
  });

  /* Possibilities strip: prev / next arrows (one card per click), faded at either end,
     and two small nudges on the next arrow the first time the strip comes into view */
  (() => {
    const strip = document.querySelector('.possibilities .cards');
    const arrows = [...document.querySelectorAll('.poss__arrow')];
    if (!strip || !arrows.length) return;
    const step = () => {
      const card = strip.querySelector('.card');
      return card ? card.offsetWidth + (parseFloat(getComputedStyle(strip).columnGap) || 0) : 600;
    };
    const paint = () => {
      const max = strip.scrollWidth - strip.clientWidth - 2;
      arrows.forEach(b => { b.disabled = +b.dataset.dir < 0 ? strip.scrollLeft <= 2 : strip.scrollLeft >= max; });
    };
    arrows.forEach(b => b.addEventListener('click', () => {
      strip.scrollBy({ left: +b.dataset.dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    }));
    strip.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    paint();
    const nextBtn = arrows.find(b => +b.dataset.dir > 0);
    if (nextBtn && !reduce && 'IntersectionObserver' in window) {
      const seen = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        setTimeout(() => { if (!nextBtn.disabled) nextBtn.classList.add('is-nudge'); }, 900);
      }), { threshold: 0.6 });
      seen.observe(nextBtn);
      nextBtn.addEventListener('animationend', () => nextBtn.classList.remove('is-nudge'));
    }
  })();

  /* Venice slider: on desktop the banner holds on screen and each scroll moves one slide on. Each new project
     wipes up from the bottom edge over the last one while its photo settles from a zoom, and its details rise
     in out of a soft blur (v1.33.0, after the vertical storytelling scroll on joyalukkasdevelopers.com).
     A Skip link jumps to the next section. Phones keep the sideways swipe. */
  const slidesPinned = () => root.classList.contains('slides-pinned');
  (() => {
    const pin = document.getElementById('slidesPin');
    const track = document.getElementById('slides');
    const skip = document.getElementById('slidesSkip');
    if (!pin || !track) return;
    const PER = 1080;            // scroll distance per slide change (about one screen)
    let on = false, raf = 0, n = 0, D = 0, anim = 0;
    let cur = -1;                // slide in view
    const zoom = () => parseFloat(getComputedStyle(root).getPropertyValue('--zoom')) || 1;
    const easeInOut = t => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2);   // Skip: a long, soft ease in and out (quint)
    const outCubic = t => 1 - Math.pow(1 - t, 3);                                         // landing (v1.36.0): arrives like a normal scroll, no pull
    const soft = t => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2);          // one slide on (v1.35.0): the page eases off, then settles (cubic in-out; expo out felt snappy)
    const slTop = () => parseFloat(root.style.getPropertyValue('--slTop')) || 0;
    const progress = () => slTop() - pin.getBoundingClientRect().top / zoom(); // 0 … D while held
    const pageYFor = y => window.scrollY + pin.getBoundingClientRect().top - (slTop() - y) * zoom();
    const layout = () => {
      on = !root.classList.contains('ph') && !root.classList.contains('tmode');
      root.classList.toggle('slides-pinned', on);
      if (!on) { root.style.removeProperty('--slD'); root.style.removeProperty('--slH'); cur = -1; stopPic(); [...track.children].forEach(s => { s.style.zIndex = ''; }); if (onPhone()) phoneFrame(); else clearPhone(); return; }
      clearPhone(); stopGlide();
      track.scrollLeft = 0;
      n = track.children.length;
      D = (n - 1) * PER;
      const vh = window.innerHeight / zoom();
      root.style.setProperty('--slD', `${D}px`);
      root.style.setProperty('--slH', `${Math.round(vh)}px`);   // v1.39.1: while held the banner is exactly one window tall (100vh)
      root.style.setProperty('--slTop', '0px');
      update();
    };
    /* Each slide is a project. While held, the slides sit on top of each other, the one in view on top.
       Forward, the new slide wipes up from the bottom over the old one (clip-path) while its photo settles
       from 125% (anchored at the bottom); back, the current slide wipes down off the one under it. The
       details switch to the new project and rise in. Changing direction half-way runs the wipe back. */
    const EASE = 'cubic-bezier(.16, 1, .3, 1)';      // details: long, soft settle (expo out)
    const WIPE = 'cubic-bezier(.45, 0, .15, 1)';     // v1.35.0: the wipe gathers pace gently, then a long settle (no jolt on the first frame)
    const DRIFT = 'cubic-bezier(.3, .1, .2, 1)';      // the photo settling, a touch ahead of the wipe and longer
    const PIC = 1400, ZOOM = 1900, GLIDE = 1200, LOCK = 1350;   // wipe, photo zoom, page glide; a new scroll counts after LOCK
    const SHOWN = { clipPath: 'inset(0% 0% 0% 0%)' }, HIDDEN = { clipPath: 'inset(100% 0% 0% 0%)' };
    const info = pin.querySelector('.slides__info');
    const q = c => info && info.querySelector(c);
    const fill = id => {
      const AZ = window.AZ, p = AZ && AZ.byId[id];
      if (!p || !info) return;
      q('.slides__loc').textContent = p.area.replace(/\s–\s*Azizi .*$/, '');   // 'Dubai South – Azizi Venice' → 'Dubai South'
      q('.slides__name').textContent = p.name;
      q('.slides__price').textContent = AZ.aed(p.from);
      info.dataset.pj = id;
      pin.querySelectorAll('.wlh--slide').forEach(h => h.classList.toggle('is-off', h.dataset.wl !== id));
      pin.querySelector('.slides').dataset.pj = id;
    };
    const swapInfo = slide => { if (slide && slide.dataset.pj) fill(slide.dataset.pj); };
    // the details rise in one after another out of a soft blur, a moment after the wipe starts
    let rise = [];
    const riseInfo = () => {
      rise.forEach(a => a.cancel());
      if (reduce || !info) { rise = []; return; }
      rise = [...info.children].map((c, i) => c.animate(
        [{ opacity: 0, translate: '0 24px', filter: 'blur(4px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0px)' }],
        { duration: 1100, delay: 380 + i * 110, easing: EASE, fill: 'backwards' }));
    };
    const kids = () => [...track.children];
    let zTop = 1, pic = null;   // pic: the slide on screen { from, to, anims }
    const stopPic = () => { if (pic) { pic.anims.forEach(a => a.cancel()); pic = null; } };
    const landed = (p, top) => { if (pic !== p) return; kids()[top].style.zIndex = ++zTop; p.anims.forEach(a => a.cancel()); pic = null; };
    const show = idx => {
      if (idx === cur) return;
      const ks = kids(), prev = cur, d = idx > prev ? 1 : -1;
      cur = idx;
      swapInfo(ks[idx]);
      if (prev < 0 || reduce || !ks[prev]) { stopPic(); ks[idx].style.zIndex = ++zTop; return; }
      if (pic && pic.from === idx && pic.to === prev) {   // back the way it came, from where it is
        const p = { from: prev, to: idx, anims: pic.anims };
        pic = p;
        p.anims.forEach(a => a.reverse());
        Promise.all(p.anims.map(a => a.finished)).then(() => landed(p, idx), () => {});
        return;
      }
      stopPic();
      riseInfo();
      const inc = ks[idx], out = ks[prev], fwd = d > 0;
      const over = fwd ? inc : out, under = fwd ? out : inc;   // forward the new slide wipes up over the old; back the old wipes down off the new
      under.style.zIndex = ++zTop; over.style.zIndex = ++zTop;
      const photo = over.querySelector('img');
      const anims = [over.animate(fwd ? [HIDDEN, SHOWN] : [SHOWN, HIDDEN], { duration: PIC, easing: WIPE, fill: 'both' })];
      if (photo) anims.push(photo.animate(fwd ? [{ scale: 1.18 }, { scale: 1 }] : [{ scale: 1 }, { scale: 1.18 }], { duration: ZOOM, easing: DRIFT, fill: 'both' }));
      const p = { from: prev, to: idx, anims };
      pic = p;
      Promise.all(anims.map(a => a.finished)).then(() => landed(p, idx), () => {});
    };
    const update = () => {
      raf = 0;
      if (!on || n < 2) return;
      const y = Math.min(D, Math.max(0, progress()));
      if (anim) return;                                       // a wheel step or Skip is gliding: it set the slide itself
      const want = Math.min(n - 1, Math.max(0, Math.floor(y / PER + 0.65)));
      show(cur < 0 ? want : cur + Math.sign(want - cur));   // never two slides at once; a third of a screen into the next step changes the slide
      if (want !== cur) { clearTimeout(update._t); update._t = setTimeout(() => { if (!raf) raf = requestAnimationFrame(update); }, PIC + 50); }   // scrollbar or keys: next slide after this one has played
      if (skip) skip.classList.toggle('is-on', y >= PER * 0.4 && y < D - PER * 0.4); // hidden on the first slide, fades in with the second, gone on the last
    };
    const stop = () => { if (anim) { cancelAnimationFrame(anim); anim = 0; } };
    const glide = (to, ms, ease = easeInOut) => {
      stop();
      if (window.AZSmooth) window.AZSmooth.cancel();
      const from = window.scrollY, dist = to - from;
      if (Math.abs(dist) < 1) return;
      if (reduce) { window.scrollTo({ top: to, behavior: 'instant' }); return; }
      const t0 = performance.now();
      const step = now => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms));   // the first frame can be stamped just before the glide began
        window.scrollTo({ top: from + dist * ease(t), behavior: 'instant' });
        anim = t < 1 ? requestAnimationFrame(step) : 0;
      };
      anim = requestAnimationFrame(step);
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev =>
      window.addEventListener(ev, e => {
        if (e.type === 'wheel' && on) return;          // while held, the wheel is handled below (one slide per scroll)
        if (anim) stop();
      }, { passive: true }));
    if (skip) skip.addEventListener('click', e => {
      e.preventDefault();
      const next = pin.nextElementSibling;
      const to = next ? window.scrollY + next.getBoundingClientRect().top : pageYFor(D) + 1;
      glide(to, 1100);
    });
    /* Phones (v1.38.0): the details follow the finger. As a slide is swiped they drift with it, fade and
       soften, switch to the next project half-way across and settle back in, one after another (no wait for
       the swipe to end). Each photo also moves a little slower than its slide, for depth. Desktop (held) and
       small desktop windows keep their own behaviour. */
    const onPhone = () => !on && root.classList.contains('ph');
    const parts = () => (info ? [...info.children] : []);
    const pics = () => [...track.children].map(s => s.querySelector('img')).filter(Boolean);
    const smooth = t => t * t * (3 - 2 * t);
    let pf = 0;
    const phoneFrame = () => {
      pf = 0;
      if (!onPhone()) return;
      const w = track.clientWidth || 1, p = track.scrollLeft / w;
      const i = Math.max(0, Math.min(track.children.length - 1, Math.round(p)));
      if (i !== cur && track.children[i]) { swapInfo(track.children[i]); cur = i; }
      if (reduce) return;
      const d = p - i;                                   // -0.5 … 0.5: how far the swipe is from this slide
      const a = Math.min(1, Math.abs(d) * 2);
      parts().forEach((c, k) => {
        const e = smooth(Math.min(1, a * (1 + k * 0.18)));   // later lines leave a little sooner and arrive a little later
        c.style.opacity = e ? String(1 - e) : '';
        c.style.translate = e ? `${(-d * (44 + k * 12)).toFixed(1)}px 0` : '';
        c.style.filter = e > 0.02 ? `blur(${(e * 4).toFixed(2)}px)` : '';
      });
      [...track.children].forEach(s => {
        const img = s.querySelector('img'), off = (s.offsetLeft - track.scrollLeft) / w;
        if (img) img.style.translate = Math.abs(off) < 1 ? `${(-off * 35).toFixed(2)}% 0` : '';
      });
    };
    const clearPhone = () => {
      parts().forEach(c => { c.style.opacity = ''; c.style.translate = ''; c.style.filter = ''; });
      pics().forEach(img => { img.style.translate = ''; });
    };
    // arrows and autoplay on phones: a soft 1s glide (the browser's smooth scroll is quick and abrupt)
    let gl = 0;
    const stopGlide = () => { if (gl) { cancelAnimationFrame(gl); gl = 0; track.style.scrollSnapType = ''; } };
    track.azGo = idx => {
      stopGlide();
      const w = track.clientWidth || 1, from = track.scrollLeft, to = idx * w;
      if (reduce || Math.abs(to - from) < 1) { track.scrollLeft = to; return; }
      const ms = 1000 + 300 * (Math.abs(to - from) / w - 1);   // a longer way back to the first slide takes a little longer
      const t0 = performance.now();
      track.style.scrollSnapType = 'none';                     // or the browser would snap each frame
      const tick = now => {
        const t = Math.min(1, (now - t0) / ms);
        track.scrollLeft = from + (to - from) * soft(t);
        if (t < 1) gl = requestAnimationFrame(tick); else { gl = 0; track.style.scrollSnapType = ''; }
      };
      gl = requestAnimationFrame(tick);
    };
    track.addEventListener('touchstart', stopGlide, { passive: true });   // a finger takes over at once

    // small desktop windows (not held): the panel follows the swiped or autoplayed slide
    let tT = 0;
    track.addEventListener('scroll', () => {
      if (on) return;
      if (onPhone()) { if (!pf) pf = requestAnimationFrame(phoneFrame); return; }
      clearTimeout(tT);
      tT = setTimeout(() => {
        const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
        if (i !== cur && track.children[i]) { swapInfo(track.children[i]); cur = i; }
      }, 140);
    }, { passive: true });
    /* One slide per scroll: inside the held slider the wheel moves exactly one slide per gesture and glides
       the page to that slide's place while the pictures slide, so a flick never skips a slide. A flick that
       would carry the page into the slider stops on its first slide (from above) or last (from below);
       a fresh scroll at either end lets the page carry on. */
    let lock = 0, lastWheel = 0, lastAbs = 0, gestureUsed = false;
    window.addEventListener('wheel', e => {
      if (!on || n < 2 || e.ctrlKey) return;
      const now = performance.now(), abs = Math.abs(e.deltaY);
      // a new gesture: a pause in the wheel, or (trackpads) a fresh push after the previous flick has died down
      // a new scroll: a pause in the wheel; or, once the last step has finished, a fresh trackpad push or a mouse-wheel
      // notch (a full-size step that is not the fading tail of a trackpad flick)
      const newGesture = now - lastWheel > 220 || (now > lock && (abs > lastAbs * 1.6 + 6 || (abs >= 40 && abs >= lastAbs * 0.97)));
      lastWheel = now; lastAbs = abs;
      if (newGesture) gestureUsed = false;
      const d = Math.sign(e.deltaY);
      if (!d) return;
      if (anim) { e.preventDefault(); return; }   // a landing or a slide is still gliding: let it finish (the rest of the flick can't restart it)
      const sy = window.AZSmooth ? window.AZSmooth.target() : window.scrollY, top = pageYFor(0), bottom = pageYFor(D);   // with smooth scroll on, where the page is heading
      const step = (idx, to, ms, ease, hold = LOCK) => { e.preventDefault(); if (window.AZSmooth) window.AZSmooth.cancel(); gestureUsed = true; lock = now + Math.max(ms, hold) + 50; show(idx); glide(to, ms, ease); };
      // landing: a short ease-out matched to the distance left (one wheel step or less), then the next scroll counts at once
      const land = (idx, to) => { const ms = Math.round(Math.min(420, Math.max(220, Math.abs(to - window.scrollY) * 1.6))); step(idx, to, ms, outCubic, ms); };
      if (d > 0 && sy < top - 1 && sy + e.deltaY >= top) { stop(); return land(0, top); }   // the first picture lands; the next scroll moves on
      if (d < 0 && sy > bottom + 1 && sy + e.deltaY <= bottom) { stop(); return land(n - 1, bottom); }
      const y = progress();
      if (y < -2 || y > D + 2) return;                               // not held
      const at = cur < 0 ? 0 : cur;
      if (!gestureUsed && ((d < 0 && at === 0 && y <= 2) || (d > 0 && at === n - 1 && y >= D - 2))) return;   // a fresh scroll at either end lets the page carry on
      e.preventDefault();
      if (now < lock || gestureUsed) return;                          // the rest of this flick, or a move still running
      const next = Math.max(0, Math.min(n - 1, at + d));
      step(next, pageYFor(next * PER), GLIDE, soft);
    }, { passive: false });

    // prev / next arrows: one slide per click (held: glide to that slide's place; phones: scroll the track)
    pin.querySelectorAll('.slides__arrow').forEach(b => b.addEventListener('click', () => {
      const d = +b.dataset.dir, kids = track.children.length;
      if (on) {
        const at = cur < 0 ? 0 : cur, next = (at + d + kids) % kids;
        show(next); glide(pageYFor(next * PER), GLIDE, soft);
      } else {
        const w = track.clientWidth || 1, i = Math.round(track.scrollLeft / w);
        const to = (i + d + kids) % kids;
        if (onPhone()) track.azGo(to); else track.scrollTo({ left: to * w, behavior: reduce ? 'auto' : 'smooth' });
      }
    }));

    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  })();

  /* Categories: on desktop the section holds on screen and the page scroll moves the cards across,
     one pixel of scroll per pixel of cards, ending on the "Every home, one list." card. The bar under
     the cards follows (it listens to the list's own scroll). Skip jumps to the next section. */
  (() => {
    const pin = document.getElementById('catPin');
    const list = pin && pin.querySelector('.categories__list');
    const skip = document.getElementById('catSkip');
    const intro = pin && pin.querySelector('.categories__intro');
    if (!pin || !list) return;
    // the heading and copy on the left travel with the cards
    const follow = () => { if (intro) intro.style.transform = on && list.scrollLeft ? `translateX(${-list.scrollLeft}px)` : ''; };
    list.addEventListener('scroll', follow, { passive: true });
    const H = 1183;   // the section's height on the artboard
    let on = false, D = 0, raf = 0, anim = 0;
    const zoom = () => parseFloat(getComputedStyle(root).getPropertyValue('--zoom')) || 1;
    const top = () => parseFloat(root.style.getPropertyValue('--catTop')) || 0;
    const progress = () => top() - pin.getBoundingClientRect().top / zoom();   // 0 … D while held
    const layout = () => {
      on = !root.classList.contains('ph') && !root.classList.contains('tmode');
      root.classList.toggle('cat-pinned', on);
      if (!on) { root.style.removeProperty('--catD'); follow(); return; }
      D = Math.max(0, list.scrollWidth - list.clientWidth);
      root.style.setProperty('--catD', `${D}px`);
      root.style.setProperty('--catTop', `${Math.min(0, window.innerHeight / zoom() - H)}px`);
      update();
    };
    const update = () => {
      raf = 0;
      if (!on || !D) return;
      const y = Math.min(D, Math.max(0, progress()));
      list.scrollLeft = y;
      if (y > 0) list.querySelectorAll('.cat:not(.in)').forEach(c => c.classList.add('in'));   // cards sliding in are already shown, not mid fade
      if (skip) skip.classList.toggle('is-on', y > 180 && y < D - 180);   // shows once the cards start moving, gone at the end card
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    const stop = () => { if (anim) { cancelAnimationFrame(anim); anim = 0; } };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => window.addEventListener(ev, stop, { passive: true }));
    if (skip) skip.addEventListener('click', e => {
      e.preventDefault();
      const next = pin.nextElementSibling;
      if (!next) return;
      if (window.AZSmooth) window.AZSmooth.cancel();
      const from = window.scrollY, dist = next.getBoundingClientRect().top;
      if (reduce) { window.scrollTo({ top: from + dist, behavior: 'instant' }); return; }
      stop();
      const t0 = performance.now(), ms = 1100, ease = t => 1 - Math.pow(1 - t, 3);
      const step = now => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms));   // the first frame can be stamped just before the glide began
        window.scrollTo({ top: from + dist * ease(t), behavior: 'instant' });
        anim = t < 1 ? requestAnimationFrame(step) : 0;
      };
      anim = requestAnimationFrame(step);
    });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  })();

  /* Communities list: hovering (or focusing) a community shows its picture beside the list */
  (() => {
    const list = document.querySelector('.location__list');
    const imgs = [...document.querySelectorAll('div.location__tower img')];
    if (!list || !imgs.length) return;
    const show = i => {
      imgs.forEach((im, k) => { im.classList.toggle('is-on', k === i); if (k === i) im.loading = 'eager'; });
      list.querySelectorAll('li').forEach((li, k) => li.classList.toggle('is-active', k === i));
    };
    list.querySelectorAll('a[data-i]').forEach(a => {
      const i = +a.dataset.i;
      a.addEventListener('mouseenter', () => show(i));
      a.addEventListener('focus', () => show(i));
    });
    setTimeout(() => imgs.forEach(im => { im.loading = 'eager'; }), 2500);   // warm the pictures up
  })();

  /* Big headings fade out as they slide up under the navbar, so a stop part-way through a section
     shows a soft fade rather than letters cut off by the bar */
  (() => {
    const heads = [...document.querySelectorAll('.page .h-display, .poss__line, .clouds__title')];
    const nav = document.getElementById('nav');
    if (!heads.length || !nav || reduce) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const edge = nav.getBoundingClientRect().bottom + 24;
      heads.forEach(h => {
        const r = h.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < -200) return;      // off screen: nothing to do
        // take over the heading's opacity only once its rise-in has finished, so the two never fight
        if (!h.classList.contains('x-ready')) {
          if (h.classList.contains('reveal') && !h.classList.contains('in')) return;
          if (!h._xr) h._xr = setTimeout(() => { h.classList.add('x-ready'); if (!raf) raf = requestAnimationFrame(paint); }, h.classList.contains('reveal') ? 1400 : 0);
          return;
        }
        const v = (r.top >= edge ? 1 : Math.max(0, Math.min(1, (r.bottom - edge) / Math.max(1, r.height)))).toFixed(2);
        if (h._exit !== v) { h._exit = v; h.style.setProperty('--exit', v); }   // only touch the style when it changes
      });
    };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  })();

  /* Full-bleed slider: snap after drag + autoplay */
  const slides = document.getElementById('slides');
  function snapSlides(el) {
    const w = el.clientWidth || 1920;
    const idx = Math.round(el.scrollLeft / w);
    el.scrollTo({ left: idx * w, behavior: 'smooth' });
  }
  if (!reduce) {
    let paused = false;
    slides.addEventListener('pointerenter', () => paused = true);
    slides.addEventListener('pointerleave', () => paused = false);
    setInterval(() => {
      if (paused || slidesPinned() || root.classList.contains('ph')) return;   // v1.38.1: phones change slides only by swipe or arrows
      const count = slides.children.length;
      const w = slides.clientWidth || 1920;
      const idx = (Math.round(slides.scrollLeft / w) + 1) % count;
      slides.scrollTo({ left: idx * w, behavior: 'smooth' });
    }, 6000);
  }
})();

/* Subtle motion: scroll reveals, hero intro, slide drift. Classes only: reveal.js switches them on as they come into view.
   Staggers step 80ms and stop after 5 steps, so nothing in a group waits more than 0.4s. */
(() => {
  const go = () => (window.AZReveal ? window.AZReveal() : document.querySelectorAll('.reveal, .reveal-fade, .grow').forEach(el => el.classList.add('in')));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 80, CAP = 5;
  const lag = (i, step = STEP) => Math.min(i, CAP) * step;
  const mark = (sel, cls, step = 0, base = 0) =>
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add(cls);
      el.style.setProperty('--d', `${base + lag(i, step)}ms`);
    });

  // Hero intro on load
  const hero = document.querySelector('.hero');
  // when the logo intro runs (intro.js) it brings the hero in itself; the background stays still so it doesn't flicker
  if (!document.documentElement.classList.contains('intro-wait')) {
    hero.classList.add('is-intro');
    mark('.hero__title', 'reveal', 0, 300);
    mark('.hero__scroll, .hero__scroll-line', 'reveal-fade', 0, 900);
    mark('.search', 'reveal', 0, 650);
    requestAnimationFrame(() => requestAnimationFrame(() =>
      hero.querySelectorAll('.reveal, .reveal-fade').forEach(el => el.classList.add('in'))));
  }

  // Text blocks rise in, staggered within each section
  document.querySelectorAll('.page > section:not(.hero), .stack > section:not(.hero), .page > .cat-pin > section, .page > footer').forEach(sec => {
    sec.querySelectorAll(
      '.about__heading, .about__body, .poss__line, .poss__body, ' +
      '.gallery__heading, .gallery__body, .proof__head, .proof__col, .journal__head, .book__copy, .book__card, .book__contact, .clouds__copy, .foot__logo, .foot__btns, .foot__cols, .foot__news, ' +
      '.location__heading, .location__body, .categories__heading, .categories__body, .invest__heading, .invest__body, .burj__wordmark, .burj__heading, .burj__body'
    ).forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--d', `${lag(i)}ms`); });
  });
  mark('.poss__curve, .about__stat, .about__stat-label', 'reveal-fade', STEP);
  mark('.about__media, .location__tower', 'reveal');
  mark('.gtile:not(.gtile--copy), .post--lead', 'reveal-fade', STEP, 160);
  mark('.about__media, .location__tower', 'reveal-media');
  document.querySelectorAll('.cards, .categories__list, .journal__list').forEach(row =>
    row.querySelectorAll('.card, .cat, .post').forEach((el, i) => {
      el.classList.add('reveal', 'reveal-media');
      el.style.setProperty('--d', `${lag(i)}ms`);
    }));
  mark('.progress, .about__line, .about__line-accent', 'grow', STEP, 200);

  go();

})();

/* Nav "Search" brings you to the hero search and opens it */
(() => {
  const link = document.querySelector('.nav__action[href="#search"]');
  const input = document.getElementById('searchInput');
  link.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(() => (window.AZQuietFocus ? window.AZQuietFocus() : input.focus({ preventScroll: true })), 450);
  });
})();

/* About: the key figure under the photo changes every 4s, sliding in from the left, with a 4-part loader under it (only the current part fills) (only while the section is on screen).
   Each figure has its own photo. The photo changes first, in strips: about 24 horizontal strips each grow the new
   photo in from the left at their own moment, every strip's edge trailing a few fading blocks (a pixel-dissolve);
   the new figure slides in as the photo lands. */
(() => {
  const stat = document.querySelector('.about__stat'), label = document.querySelector('.about__stat-label');
  if (!stat || !label) return;
  const STATS = [   // figure, suffix, label, photo (sample photos for now)
    ['45,000', '+', 'Homes handed over', 'about'],
    ['150,000', '', 'Units under construction', 'category-5'],
    ['34,000', '+', 'Homes in Azizi Venice, the largest community', 'venice-banner'],
    ['725\u00a0M', '', 'Burj Azizi, under construction', 'burj-azizi'],
  ];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = stat.querySelector('.n'), pl = stat.querySelector('.p');
  let i = 0, busy = false;

  /* the figure rolls up to its value (e.g. 0 → 45,000) with the same long, soft settle as the reveals */
  let rollRaf = 0;
  const roll = text => {
    cancelAnimationFrame(rollRaf);
    const m = /^([\d,]+)(.*)$/.exec(text);
    if (reduce || !m) { n.textContent = text; return; }
    const to = parseInt(m[1].replace(/,/g, ''), 10), tail = m[2], comma = m[1].includes(',');
    const fmt = v => (comma ? v.toLocaleString('en-US') : String(v)) + tail;
    const t0 = performance.now(), DUR = 1600;
    const tick = now => {
      const t = Math.min(1, (now - t0) / DUR);
      n.textContent = fmt(Math.round(to * (1 - Math.pow(1 - t, 4))));
      if (t < 1) rollRaf = requestAnimationFrame(tick);
    };
    n.textContent = fmt(0);
    rollRaf = requestAnimationFrame(tick);
  };
  const E = 'cubic-bezier(.22,1,.36,1)';

  /* ---- the photo change ---- */
  const media = stat.closest('.about__media') || stat.parentNode;
  const photo = media.querySelector(':scope > img');
  const ext = (photo.getAttribute('src').match(/\.(\w+)$/) || [, 'png'])[1];   // .png in the source, .webp when published
  const pics = STATS.map(s => { const im = new Image(); im.decoding = 'async'; im.src = `assets/${s[3]}.${ext}`; return im; });
  const canvas = document.createElement('canvas');
  canvas.className = 'about__swap'; canvas.setAttribute('aria-hidden', 'true');
  photo.after(canvas);
  const ROWS = 24, TDUR = 1100;
  // where the photo sits in the frame (it is wider and a little taller than the frame) and a "cover" fit inside that
  const fit = (im, W, H) => {
    const bx = -0.1648 * W, bw = 1.3295 * W, bh = 1.024 * H;
    const s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    return [bx + (bw - w) / 2, (bh - h) / 2, w, h];
  };
  let pi = 0;   // photo in view (the figure's index moves on before the photo does)
  const swapPhoto = k => new Promise(done => {
    const from = pics[pi], to = pics[k];
    pi = k;
    media.classList.toggle('is-dim', k !== 0);   // brighter photos get a little more shade under the figure
    const ready = () => to.complete && to.naturalWidth && from.complete && from.naturalWidth;
    if (!ready()) { photo.src = to.src; return done(); }
    const r = media.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(media.clientWidth), H = Math.round(media.clientHeight);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    const fa = fit(from, W, H), ta = fit(to, W, H);
    const rowH = H / ROWS, B = W / 16;          // block size of the stepped trail
    // every strip: its own start, its own trail of 2-4 fading blocks of 1-2 block widths
    const rows = Array.from({ length: ROWS }, () => {
      const nb = 2 + Math.floor(Math.random() * 3);
      const trail = Array.from({ length: nb }, (_, j) => ({ w: B * (1 + Math.floor(Math.random() * 2)), a: 0.78 - j * (0.6 / nb) }));
      return { d: Math.random() * 0.38, trail, len: trail.reduce((s, b) => s + b.w, 0) };
    });
    const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const draw = t => {
      ctx.globalAlpha = 1; ctx.drawImage(from, ...fa);
      if (reduce) { ctx.globalAlpha = t; ctx.drawImage(to, ...ta); return; }
      rows.forEach((row, r) => {
        const p = ease(Math.max(0, Math.min(1, (t - row.d) / 0.62)));
        const y = Math.floor(r * rowH), h = Math.ceil(rowH) + 1;
        let x = Math.round((p * (W + row.len) - row.len) / (B / 2)) * (B / 2);   // the edge moves in half-block steps
        ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, h); ctx.clip();
        if (x > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, y, x, h); ctx.clip(); ctx.globalAlpha = 1; ctx.drawImage(to, ...ta); ctx.restore(); }
        row.trail.forEach(b => {
          if (x < W && x + b.w > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, b.w, h); ctx.clip(); ctx.globalAlpha = b.a; ctx.drawImage(to, ...ta); ctx.restore(); }
          x += b.w;
        });
        ctx.restore();
      });
    };
    canvas.classList.add('is-on');
    const t0 = performance.now(); let half = false;
    const tick = now => {
      const t = Math.max(0, Math.min(1, (now - t0) / TDUR));
      draw(t);
      if (!half && t >= 0.72) { half = true; done(); }       // the figure may come in as the photo lands
      if (t < 1) return requestAnimationFrame(tick);
      photo.src = to.src;
      (photo.decode ? photo.decode() : Promise.resolve()).catch(() => {}).then(() => canvas.classList.remove('is-on'));
      if (!half) done();
    };
    requestAnimationFrame(tick);
  });

  function show(k) {
    busy = true;
    const pic = swapPhoto(k);
    const els = [stat, label];
    const out = els.map((e, j) => e.animate(reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'translate3d(0,0,0)' }, { opacity: 0, transform: 'translate3d(18px,0,0)' }],
      { duration: 420, delay: j * 60, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'both' }));
    Promise.all([...out.map(a => a.finished), pic]).then(() => {
      const [num, plus, text] = STATS[k];
      roll(num); pl.textContent = plus; label.textContent = text;
      const inn = els.map((e, j) => e.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translate3d(-28px,0,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }],
        { duration: 700, delay: j * 90, easing: E, fill: 'both' }));
      out.forEach(a => a.cancel());
      inn[1].finished.then(() => { inn.forEach(a => a.cancel()); busy = false; });
    }).catch(() => { busy = false; });
  }
  /* the two rules under the figure become a 4-part loader: the current part fills over 4s, then the next figure comes */
  const DUR = 4000;
  const prog = document.createElement('div'); prog.className = 'about__prog'; prog.setAttribute('aria-hidden', 'true');
  const fills = STATS.map(() => { const seg = document.createElement('span'), f = document.createElement('i'); seg.append(f); prog.append(seg); return f; });
  media.append(prog);
  media.classList.add('has-prog');
  let run = null, inView = false;
  function paintProg() { fills.forEach((f, k) => { if (k !== i) f.style.transform = 'scaleX(0)'; }); }
  function fillCurrent() {
    paintProg();
    run = fills[i].animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: DUR, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'forwards' });
    if (!inView || document.hidden) run.pause();
    run.finished.then(() => {
      // the finished part lets go (fades back to the plain line); only the current part is ever lit
      const done = fills[i];
      const fade = done.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
      run.cancel(); run = null;
      fade.finished.then(() => { done.style.transform = 'scaleX(0)'; fade.cancel(); }).catch(() => {});
      i = (i + 1) % STATS.length;
      show(i);
      fillCurrent();
    }).catch(() => {});
  }
  const resume = () => { if (run && inView && !document.hidden) run.play(); };
  const pause = () => { if (run) run.pause(); };
  let rolled = false;
  new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting;
    if (inView && !rolled) { rolled = true; roll(n.textContent); }   // first time on screen: the opening figure rolls up too
    if (!run && inView) fillCurrent(); else (inView ? resume() : pause());
  }), { threshold: 0.2 }).observe(stat.closest('section') || stat);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()));
})();

/* ---------- Home (Figma 238:2609): Venice banner links, booking form, sliders, newsletter, footer ---------- */
(() => {
  const AZ = () => window.AZ;
  const slideId = () => { const i = document.querySelector('.slides__info'); return (i && i.dataset.pj) || 'venice'; };   // the project on the slide in view
  const goVenice = () => {
    const d = { aziziProject: slideId(), unit: 0, backUrl: location.pathname.split('/').pop() || 'index.html' };
    try { window.name = JSON.stringify(d); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem('azizi.project', JSON.stringify(d)); } catch (e) { /* ignore */ }
    location.href = 'project.html';
  };
  document.querySelectorAll('[data-venice]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    if (a.dataset.venice === 'explore') goVenice();
    else if (AZ()) AZ().registerInterest(AZ().byId[slideId()] || AZ().byId.venice, 0);
  }));

  /* booking: Site visit / Video call / Phone call, then project, name, phone, email (optional), date, time and consent
     (prototype: nothing is sent) */
  const form = document.getElementById('bookForm');
  if (form) {
    const tabs = [...form.querySelectorAll('.book__tab')], go = form.querySelector('.book__go'), err = form.querySelector('.book__err'), done = form.querySelector('.book__done');
    let kind = 'Site visit';
    const paintKind = () => { tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.kind === kind))); go.textContent = 'Request a call back'; };
    tabs.forEach(t => t.addEventListener('click', () => { kind = t.dataset.kind; paintKind(); }));
    const el = form.elements, date = el.date, time = el.time, proj = el.project;
    const fillProjects = () => { if (proj && AZ() && proj.options.length < 2) AZ().PROJECTS.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = `${p.name} · ${p.area}`; proj.append(o); }); };
    if (AZ()) fillProjects(); else document.addEventListener('DOMContentLoaded', fillProjects);   // shared.js loads after this file
    const today = new Date(); const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    date.min = iso(today);
    ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; time.append(o); });
    // show "Select date" until a date is picked, as in the design
    date.type = 'text'; date.placeholder = 'Select date';
    date.addEventListener('focus', () => { date.type = 'date'; try { date.showPicker && date.showPicker(); } catch (e) { /* ignore */ } });
    date.addEventListener('blur', () => { if (!date.value) date.type = 'text'; });
    // selects look like placeholders until something is chosen
    form.querySelectorAll('select').forEach(sel => { const paint = () => sel.classList.toggle('is-empty', !sel.value); sel.addEventListener('change', paint); paint(); });
    const fmt = v => { const [y, m, d] = v.split('-'); return new Date(+y, +m - 1, +d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }); };
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.querySelectorAll('.book__f, .book__ok').forEach(f => f.classList.remove('is-bad'));
      const bad = [];
      if (el.name.value.trim().length < 2) bad.push([el.name, 'your name']);
      if (el.phone.value.replace(/\D/g, '').length < 7) bad.push([el.phone, 'a phone number']);
      if (el.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim())) bad.push([el.email, 'a valid email (or leave it empty)']);
      if (!date.value || date.value < date.min) bad.push([date, 'a date from today']);
      if (!time.value) bad.push([time, 'a time']);
      if (!el.consent.checked) bad.push([el.consent, 'your consent to be contacted']);
      if (bad.length) {
        bad.forEach(([f]) => f.closest('.book__f, .book__ok').classList.add('is-bad'));
        err.textContent = `Please add ${bad.map(b => b[1]).join(', ')}.`;
        bad[0][0].focus();
        return;
      }
      err.textContent = '';
      const name = el.name.value.trim().split(' ')[0];
      const pj = proj && proj.value && AZ() && AZ().byId[proj.value];
      done.innerHTML = '';
      const p = document.createElement('p');
      p.append(`Thanks, ${name}. Your `, Object.assign(document.createElement('b'), { textContent: kind.toLowerCase() }), pj ? ` for ${pj.name}` : '', ` is booked for `,
        Object.assign(document.createElement('b'), { textContent: `${fmt(date.value)} at ${time.value}` }), `. An advisor will call ${el.cc.value} ${el.phone.value.trim()} to confirm.`);
      done.append(p); done.hidden = false;
      go.textContent = 'Booked ✓';
      setTimeout(paintKind, 2600);
    });
    document.querySelectorAll('[data-book="register"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); form.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => el.name.focus({ preventScroll: true }), 600); }));
    paintKind();
  }

  /* sliders in Trust and recognition and the journal: prev / next arrows move one card, faded at either end */
  document.querySelectorAll('.sl-arrows').forEach(box => {
    const btns = [...box.querySelectorAll('.sl-arrow')], track = btns[0] && document.getElementById(btns[0].dataset.for);
    if (!track) return;
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width / (track.getBoundingClientRect().width / track.clientWidth || 1) + (parseFloat(getComputedStyle(track).columnGap) || 0) : 400; };
    const paint = () => { const max = track.scrollWidth - track.clientWidth - 2; btns.forEach(b => { b.disabled = +b.dataset.dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max; }); };
    btns.forEach(b => b.addEventListener('click', () => track.scrollBy({ left: +b.dataset.dir * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
    track.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  });

  /* footer: Move top */
  document.querySelectorAll('.foot__top').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));

  /* newsletter */
  const news = document.getElementById('newsForm');
  if (news) news.addEventListener('submit', e => {
    e.preventDefault();
    const v = news.elements.email.value.trim(), msg = news.querySelector('.foot__msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Please enter a valid email address.'; news.elements.email.focus(); return; }
    msg.textContent = 'Thanks, you’re on the list for launch announcements.'; news.reset();
  });

  /* footer: Ask AI opens the assistant, Get in touch goes to the booking form */
  document.querySelectorAll('[data-ask-open]').forEach(b => b.addEventListener('click', () => { if (window.AZAsk && window.AZAsk.open) window.AZAsk.open(); }));
})();
