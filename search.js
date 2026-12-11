/* Property search (filter results): collections, active filters, sort, grid / map, favourites, compare.
   Reads its filters from the address, e.g. search.html?area=Dubai%20South&beds=2&price=1.5M
   Prototype: sample data from shared.js. */
(() => {
  const AZ = window.AZ; if (!AZ) return;
  const { PROJECTS, byId, BOOK_URL, el, aed, bedsText, unitsFor, priceFor } = AZ;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- filters (More Filters, Figma 841:9879) ---------- */
  const COMM = window.AZ.COMMUNITIES;
  const PLANS = [...new Set(PROJECTS.map(p => p.plan).filter(Boolean))];
  const OPTS = {   // single-choice filters: label, options [text, value]
    area: { label: 'Community', opts: COMM.map(a => [a, a]) },
    type: { label: 'Property type', opts: [['Apartments', 'apartment'], ['Villas and townhouses', 'villa'], ['Mansions', 'mansion'], ['Commercial', 'commercial']] },
    beds: { label: 'Bedrooms', opts: [['Studio', 0], ['1', 1], ['2', 2], ['3', 3], ['4+', 4]] },
    status: { label: 'Status', opts: [['Any', null], ['Ready to move in', 'ready'], ['Off-plan', 'offplan']] },
    handover: { label: 'Handover', opts: [['Any', null], ['Ready now', 'ready'], ['By 2027', '2027'], ['By 2028', '2028']] },
    plan: { label: 'Payment plan', opts: [['Any', null], ...PLANS.map(x => [x, x])] },
    emirate: { label: 'Emirate', opts: [['Dubai', 'Dubai'], ['Sharjah', 'Sharjah']] },
  };
  const FLAGS = {   // yes / no filters: label, address key, test
    waterfront: ['Waterfront', 'wf', p => p.waterfront], golf: ['Golf facing', 'golf', p => p.golf], park: ['Park facing', 'park', p => p.park],
    metro: ['Metro nearby', 'metro', p => p.metro <= 10], schools: ['Schools nearby', 'schools', p => p.family],
    limited: ['Limited units left', 'limited', p => p.left < 20], freehold: ['Freehold', 'freehold', p => p.freehold],
  };
  const COLS = [
    ['all', 'All homes', () => true],
    ['launch', 'New launches', p => p.launch],
    ['best', 'Best sellers', p => p.best],
    ['ready', 'Ready to move', p => p.handover === 'Ready'],
    ['investor', 'Investor picks', p => p.investor],
    ['offer', 'Limited-time offers', p => !!p.offer],
  ];
  const q = new URLSearchParams(location.search);
  const money = v => { if (v == null || v === '') return null; const m = String(v).trim().toUpperCase().replace(/AED|,|\s/g, '').match(/^(\d+(?:\.\d+)?)([KM]?)$/); return m ? Math.round(+m[1] * (m[2] === 'M' ? 1e6 : m[2] === 'K' ? 1e3 : 1)) : null; };
  const fv = {
    area: q.get('area'), type: q.get('type'), beds: q.has('beds') ? +q.get('beds') : null,
    pmin: money(q.get('min')), pmax: money(q.get('max')) ?? (q.get('price') ? money(`${q.get('price')}`) : null),   // ?price=1.5M from the home search = maximum
    status: q.get('status') || (q.get('handover') === 'ready' ? 'ready' : null), handover: q.get('handover') === 'ready' ? null : q.get('handover'),
    plan: q.get('plan'), emirate: q.get('em'),
  };
  Object.entries(FLAGS).forEach(([k, [, u]]) => { fv[k] = q.get(u) === '1'; });
  let col = COLS.some(c => c[0] === q.get('c')) ? q.get('c') : 'all';
  let sort = 'featured', view = 'grid';
  const picked = [];

  const yearOf = p => p.handover === 'Ready' ? 0 : +(p.handover.match(/\d{4}/) || [9999])[0];
  const fits = p => {
    if (fv.area && p.area !== fv.area) return false;
    if (fv.type && p.type.toLowerCase() !== fv.type) return false;
    if (fv.status === 'ready' && p.handover !== 'Ready') return false;
    if (fv.status === 'offplan' && p.handover === 'Ready') return false;
    if (fv.handover === 'ready' && p.handover !== 'Ready') return false;
    if (fv.handover && fv.handover !== 'ready' && yearOf(p) > +fv.handover) return false;
    if (fv.plan && p.plan !== fv.plan) return false;
    if (fv.emirate && (p.emirate || 'Dubai') !== fv.emirate) return false;
    if (Object.entries(FLAGS).some(([k, [, , t]]) => fv[k] && !t(p))) return false;
    return unitsFor(p).some(u => (fv.beds == null || (fv.beds === 4 ? u.beds >= 4 : u.beds === fv.beds))
      && (fv.pmax == null || u.price <= fv.pmax) && (fv.pmin == null || u.price >= fv.pmin));
  };
  const unitIdx = p => fv.beds == null ? 0 : Math.max(0, unitsFor(p).findIndex(u => fv.beds === 4 ? u.beds >= 4 : u.beds === fv.beds));
  const shownPrice = p => fv.beds == null ? p.from : priceFor(p, unitsFor(p)[unitIdx(p)].beds);
  const short = n => n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n);
  const label = (k, v) => FLAGS[k] ? FLAGS[k][0] : k === 'pmin' ? `From AED ${short(v)}` : k === 'pmax' ? `Up to AED ${short(v)}`
    : k === 'beds' ? (v === 0 ? 'Studio' : v === 4 ? '4+ bedrooms' : `${v} bedroom${v > 1 ? 's' : ''}`)
    : k === 'plan' ? `${v} plan` : (OPTS[k].opts.find(o => o[1] === v) || [v])[0];
  const KEYS = ['area', 'type', 'pmin', 'pmax', 'beds', 'status', 'handover', 'plan', 'emirate', ...Object.keys(FLAGS)];
  const activeKeys = () => KEYS.filter(k => FLAGS[k] ? fv[k] : fv[k] != null);

  /* keep the address in step so the page can be shared or refreshed */
  function syncUrl() {
    const u = new URLSearchParams();
    ['area', 'type', 'beds', 'status', 'handover', 'plan'].forEach(k => { if (fv[k] != null) u.set(k, fv[k]); });
    if (fv.emirate) u.set('em', fv.emirate);
    if (fv.pmin != null) u.set('min', short(fv.pmin)); if (fv.pmax != null) u.set('max', short(fv.pmax));
    Object.entries(FLAGS).forEach(([k, [, key]]) => { if (fv[k]) u.set(key, '1'); });
    if (col !== 'all') u.set('c', col);
    try { history.replaceState(null, '', `${location.pathname}${u.toString() ? `?${u}` : ''}`); } catch (e) { /* file:// */ }
  }

  /* ---------- header: title, summary, collections (Figma 841:9459, 841:9463) ---------- */
  const titleEl = document.getElementById('srTitle'), subEl = document.getElementById('srSub'), colsEl = document.getElementById('srCols');
  const HEAD = {   // title and line under it for each collection
    all: ['All Azizi projects', 'Every Azizi community in Dubai, with homes from studios to penthouses.'],
    launch: ['Latest Azizi projects', 'Discover Azizi’s Dubai properties with innovative design and prime locations.'],
    best: ['Best-selling Azizi projects', 'The Azizi addresses buyers are choosing most right now.'],
    ready: ['Ready to move in', 'Finished Azizi homes you can move into or rent out today.'],
    investor: ['Investor opportunities', 'Azizi projects picked for rental yield, payment plans and growth.'],
    offer: ['Limited-time offers', 'Azizi projects with a current offer or a special payment plan.'],
  };
  const TABS = [['all', 'Communities'], ['best', 'Best Sellers'], ['launch', 'New Launches'], ['ready', 'Ready to Move In'], ['investor', 'Investor Opportunities']];
  const MORE = [['offer', 'Limited-time offers']];
  const CHEV = '<svg class="sr__chev" viewBox="0 0 11 7" aria-hidden="true"><path d="M1 1l4.5 4.5L10 1"/></svg>';
  function renderHead(list) {
    titleEl.textContent = HEAD[col][0];
    const bits = activeKeys().map(k => label(k, fv[k]));
    subEl.textContent = bits.length ? `${list.length} project${list.length === 1 ? '' : 's'} · ${bits.join(' · ')}` : HEAD[col][1];
    const tab = (id, name) => {
      const b = el('button', 'sr__col', name); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(col === id));
      b.addEventListener('click', () => { col = id; render(); });
      return b;
    };
    const more = el('div', 'sr__dd sr__dd--more');
    const mb = el('button', 'sr__col'); mb.type = 'button'; mb.setAttribute('aria-haspopup', 'true'); mb.setAttribute('aria-expanded', 'false');
    /* phones (Figma 1127:21593): three tabs; the other collections and Filters go under More */
    const phone = document.documentElement.classList.contains('ph');
    const tabs = phone ? TABS.slice(0, 3) : TABS, moreList = phone ? [...TABS.slice(3), ...MORE] : MORE;
    const inMore = moreList.find(m => m[0] === col);
    mb.setAttribute('aria-selected', String(!!inMore));
    mb.innerHTML = `<span></span>${CHEV}`; mb.firstChild.textContent = inMore ? inMore[1] : 'More';
    const menu = el('div', 'sr__menu'); menu.hidden = true;
    moreList.forEach(([id, name]) => { const o = tab(id, name); o.setAttribute('role', 'menuitem'); menu.append(o); });
    menu.append(tab('all', 'All homes'));
    if (phone) {
      const f = el('button', 'sr__col', 'Filters'); f.type = 'button'; f.setAttribute('role', 'menuitem');
      f.addEventListener('click', () => { toggleMenu(more, false); document.getElementById('srAll').click(); });
      menu.append(f);
    }
    mb.addEventListener('click', () => toggleMenu(more));
    more.append(mb, menu);
    colsEl.replaceChildren(...tabs.map(([id, name]) => tab(id, name)), more);
  }
  /* small drop-down menus: Recommended (sort) and More (collections) */
  function toggleMenu(dd, force) {
    const menu = dd.querySelector('.sr__menu'), btn = dd.querySelector('[aria-expanded]');
    const open = force != null ? force : menu.hidden;
    document.querySelectorAll('.sr__dd').forEach(d => { if (d !== dd) { d.querySelector('.sr__menu').hidden = true; d.querySelector('[aria-expanded]').setAttribute('aria-expanded', 'false'); } });
    menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  }
  document.addEventListener('click', e => { if (!e.target.closest('.sr__dd')) document.querySelectorAll('.sr__dd').forEach(d => toggleMenu(d, false)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.sr__dd').forEach(d => toggleMenu(d, false)); });
  const sortWrap = document.getElementById('srSortWrap');
  document.getElementById('srSortBtn').addEventListener('click', () => toggleMenu(sortWrap));

  /* ---------- toolbar: active filters, sort, view ---------- */
  const chipsEl = document.getElementById('srChips'), allText = document.getElementById('srAllText');
  function renderBar() {
    const keys = activeKeys();
    allText.textContent = keys.length ? `Filters · ${keys.length}` : 'Filters';
    document.getElementById('srActive').hidden = !keys.length;
    document.getElementById('srAll').classList.toggle('is-on', keys.length > 0);
    chipsEl.replaceChildren(...keys.map(k => {
      const c = el('span', 'sr__chip', label(k, fv[k]));
      const x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${label(k, fv[k])}`);
      x.addEventListener('click', () => { fv[k] = FLAGS[k] ? false : null; render(); });
      c.append(x); return c;
    }));
    document.getElementById('srClear').hidden = !keys.length && col === 'all';
  }
  document.getElementById('srClear').addEventListener('click', () => { reset(); col = 'all'; render(); });
  const reset = () => Object.keys(fv).forEach(k => { fv[k] = FLAGS[k] ? false : null; });
  document.querySelectorAll('#srSort button').forEach(b => b.addEventListener('click', () => {
    sort = b.dataset.sort; document.querySelectorAll('#srSort button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.getElementById('srSortText').textContent = b.textContent; toggleMenu(sortWrap, false); renderList();
  }));
  document.querySelectorAll('#srView button').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view; document.querySelectorAll('#srView button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderList();
  }));

  /* ---------- cards ---------- */
  const grid = document.getElementById('srGrid'), mapBox = document.getElementById('srMap'), empty = document.getElementById('srEmpty');
  const goProject = (id, unit, section) => {
    const data = { aziziProject: id, unit: unit || 0, backUrl: location.href, section };
    try { window.name = JSON.stringify(data); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem('azizi.project', JSON.stringify(data)); } catch (e) { /* ignore */ }
    location.href = 'project.html';
  };
  /* the property card (shared with Ask Azizi and the project page: AZ.homeCard) */
  function card(p, i) {
    const u = unitsFor(p)[unitIdx(p)];
    return AZ.homeCard(p, {
      unit: unitIdx(p), delay: Math.min(i % PAGE, 6) * 90,
      lead: fv.beds != null ? `${u.label} from` : null, price: shownPrice(p),
      pick: { on: picked.includes(p.id), toggle: togglePick },
      open: () => goProject(p.id, unitIdx(p)), explore: () => goProject(p.id, unitIdx(p)),
    });
  }
  const PAGE = 9;   // cards per page; Load more adds the next nine
  let shown = PAGE;
  const moreBtn = document.getElementById('srMore');
  moreBtn.addEventListener('click', () => { shown += PAGE; renderList(true); });
  const featured = (a, b) => (b.status === 'New launch') - (a.status === 'New launch') || (!!b.best - !!a.best) || a.from - b.from;
  const sorted = list => list.slice().sort(sort === 'asc' ? (a, b) => shownPrice(a) - shownPrice(b) : sort === 'desc' ? (a, b) => shownPrice(b) - shownPrice(a) : featured);
  let current = [];
  function renderList(more) {
    if (!more) shown = PAGE;
    const list = sorted(current);
    moreBtn.hidden = view !== 'grid' || list.length <= shown;
    grid.hidden = view !== 'grid' || !list.length; mapBox.hidden = view !== 'map' || !list.length; empty.hidden = !!list.length;
    if (!list.length) {
      empty.replaceChildren(el('p', 'sr__emptyT', 'Nothing matches all of that yet.'), el('p', null, 'Try removing a filter, or ask Azizi for something similar.'));
      const btn = el('button', 'sr__all', 'Clear filters'); btn.type = 'button'; btn.addEventListener('click', () => { reset(); col = 'all'; render(); });
      empty.append(btn);
      return;
    }
    if (view === 'grid') {
      if (more) grid.append(...list.slice(grid.children.length, shown).map((p, i) => card(p, i)));
      else grid.replaceChildren(...list.slice(0, shown).map(card));
    }
    else renderMap(list);
  }

  /* ---------- map (AZ.mapView, Figma 841:10025; shared with Ask Azizi) ---------- */
  function renderMap(list) {
    mapBox.replaceChildren(AZ.mapView(list, {
      price: shownPrice, lead: p => fv.beds != null ? `${unitsFor(p)[unitIdx(p)].label} from` : `${p.type}s from`,
      open: p => goProject(p.id, unitIdx(p)), explore: p => goProject(p.id, unitIdx(p)), register: p => AZ.registerInterest(p, unitIdx(p)),
    }));
  }


  const MAX_CMP = 3;   // compare up to three homes; a fourth gets a polite message
  const compareFull = () => window.AZCompareFull ? window.AZCompareFull() : alert('Sorry, you can compare up to 3 homes at a time. Remove one to add another.');
  /* ---------- compare (same as the Ask Azizi results) ---------- */
  const tray = document.getElementById('compare'), trayItems = document.getElementById('compareItems'), goBtn = document.getElementById('compareGo'), dialog = document.getElementById('cmpDialog');
  function togglePick(id) {
    const i = picked.indexOf(id);
    if (i >= 0) picked.splice(i, 1); else { if (picked.length >= MAX_CMP) { compareFull(); return; } picked.push(id); }
    document.querySelectorAll('.home').forEach(c => c.querySelector('.home__pick').setAttribute('aria-pressed', String(picked.includes(c.dataset.id))));
    trayItems.replaceChildren(...picked.map(x => el('span', null, byId[x].name)));
    if (picked.length < 2) trayItems.append(el('em', null, picked.length ? 'Pick one more to compare' : ''));
    tray.hidden = !picked.length; goBtn.disabled = picked.length < 2;
  }
  document.getElementById('compareClear').addEventListener('click', () => [...picked].forEach(togglePick));
  goBtn.addEventListener('click', () => {
    const ps = picked.map(x => byId[x]), t = el('table'), head = el('thead'), hr = el('tr');
    hr.append(el('th')); ps.forEach(p => { const th = el('th'), im = el('img'); im.src = p.img; im.alt = ''; th.append(im, p.name); hr.append(th); });
    head.append(hr); t.append(head);
    const body = el('tbody');
    [['From', p => aed(p.from), p => p.from], ['Status', p => p.status], ['Bedrooms', p => bedsText(p.beds)],
      ['Size (sq ft)', p => `${p.size[0].toLocaleString('en-US')}–${p.size[1].toLocaleString('en-US')}`], ['Handover', p => p.handover],
      ['Payment plan', p => p.plan], ['Units left', p => String(p.left)], ['Offer', p => p.offer || '—'], ['Area', p => p.area], ['Metro', p => `${p.metro} min`, p => p.metro]]
      .forEach(([lab, fmt, val]) => {
        const tr = el('tr'); tr.append(el('th', null, lab));
        const best = val ? Math.min(...ps.map(val)) : null;
        ps.forEach(p => tr.append(el('td', val && val(p) === best ? 'is-best' : null, fmt(p)))); body.append(tr);
      });
    t.append(body);
    document.getElementById('cmpBody').replaceChildren(t, el('p', 'homes__sample', 'Sample data for this prototype.'));
    dialog.showModal();
  });
  document.getElementById('cmpClose').addEventListener('click', () => dialog.close());

  /* ---------- More Filters: a panel from the right (Figma 841:9879). Every change applies at once;
     the button at the bottom shows how many projects match. ---------- */
  const adv = document.getElementById('srAdv'), dim = document.getElementById('srDim');
  const CHEV_D = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 6.75 9 11.25l4.5-4.5"/></svg>';
  const PLUS = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v12M3 9h12"/></svg>';
  let paintAdv = () => {};
  function openAdv() {
    adv.replaceChildren();
    const head = el('div', 'flt__head');
    const x = el('button', 'flt__close'); x.type = 'button'; x.setAttribute('aria-label', 'Close filters');
    x.innerHTML = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M4 4l14 14M18 4 4 18"/></svg>';
    x.addEventListener('click', closeAdv);
    head.append(el('h2', 'flt__title', 'More Filters'), x);
    const body = el('div', 'flt__body');
    const paints = [];
    const changed = () => { render(true); paintAdv(); };
    const sec = (title, cls) => { const f = el('div', `flt__sec${cls ? ` ${cls}` : ''}`); f.setAttribute('role', 'group'); f.setAttribute('aria-label', title); f.append(el('h3', 'flt__h', title)); body.append(f); return f; };
    // one choice from a row of pills or tiles; choosing it again clears it
    const choice = (k, wrapCls, btnCls, opts = OPTS[k].opts) => {
      const w = el('div', wrapCls);
      opts.forEach(([t, v]) => {
        const b = el('button', btnCls, t); b.type = 'button';
        b.addEventListener('click', () => { fv[k] = fv[k] === v && v != null ? null : v; changed(); });
        paints.push(() => b.setAttribute('aria-pressed', String(fv[k] === v))); w.append(b);
      });
      return w;
    };
    const flags = keys => { const w = el('div', 'flt__pills flt__pills--line');
      keys.forEach(k => { const b = el('button', 'flt__pill', FLAGS[k][0]); b.type = 'button';
        b.addEventListener('click', () => { fv[k] = !fv[k]; changed(); }); paints.push(() => b.setAttribute('aria-pressed', String(fv[k]))); w.append(b); });
      return w; };
    // community: six first, then Show more
    const comm = sec('Community');
    const cw = choice('area', 'flt__pills', 'flt__pill'); comm.append(cw);
    const more = el('button', 'flt__more'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
    more.innerHTML = `<span>Show more</span>${CHEV_D}`;
    const setMore = open => { cw.classList.toggle('is-all', open); more.setAttribute('aria-expanded', String(open)); more.firstChild.textContent = open ? 'Show less' : 'Show more'; };
    more.addEventListener('click', () => setMore(more.getAttribute('aria-expanded') !== 'true'));
    setMore(fv.area != null && COMM.indexOf(fv.area) > 5);
    comm.append(more);
    sec('Property type').append(choice('type', 'flt__tiles', 'flt__tile'));
    // price: minimum and maximum, typed as 900K, 1.5M or a plain number
    const price = sec('Price'), pr = el('div', 'flt__two');
    [['pmin', 'Minimum', 'No minimum'], ['pmax', 'Maximum', 'No maximum']].forEach(([k, lab, ph]) => {
      const f = el('label', 'flt__field'); f.append(el('span', 'flt__lab', lab));
      const box = el('span', 'flt__input'); box.append(el('span', 'flt__cur', 'AED'));
      const i = el('input'); i.type = 'text'; i.inputMode = 'decimal'; i.placeholder = ph; i.setAttribute('aria-label', `${lab} price in AED`);
      const apply = () => { const v = money(i.value); fv[k] = v; i.classList.toggle('is-bad', !!i.value.trim() && v == null); changed(); };
      let tm; i.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(apply, 450); });
      i.addEventListener('change', () => { clearTimeout(tm); apply(); });
      i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); apply(); } });
      paints.push(() => { if (document.activeElement !== i) i.value = fv[k] != null ? short(fv[k]) : ''; });
      box.append(i); f.append(box); pr.append(f);
    });
    price.append(pr);
    sec('Bedrooms').append(choice('beds', 'flt__pills', 'flt__pill'));
    sec('Status').append(choice('status', 'flt__seg', 'flt__segbtn'));
    // handover and payment plan
    const dd = el('div', 'flt__two flt__sec flt__sec--plain');
    ['handover', 'plan'].forEach(k => {
      const f = el('label', 'flt__field'); f.append(el('span', 'flt__lab flt__lab--dark', OPTS[k].label));
      const box = el('span', 'flt__select'); const sel = el('select'); sel.setAttribute('aria-label', OPTS[k].label);
      OPTS[k].opts.forEach(([t, v]) => { const o = el('option', null, t); o.value = v == null ? '' : v; sel.append(o); });
      sel.addEventListener('change', () => { fv[k] = sel.value || null; changed(); });
      paints.push(() => { sel.value = fv[k] == null ? '' : fv[k]; });
      box.append(sel); box.insertAdjacentHTML('beforeend', CHEV_D); f.append(box); dd.append(f);
    });
    body.append(dd);
    sec('Emirate').append(choice('emirate', 'flt__pills', 'flt__pill'));
    // views and nearby, buying options: fold away
    [['Views and nearby', ['waterfront', 'golf', 'park', 'metro', 'schools']], ['Buying options', ['limited', 'freehold']]].forEach(([t, keys]) => {
      const d = el('details', 'flt__fold'); d.open = keys.some(k => fv[k]);
      const sm = el('summary'); sm.innerHTML = `<span></span>${PLUS}`; sm.firstChild.textContent = t;
      d.append(sm, flags(keys)); body.append(d);
    });
    const foot = el('div', 'flt__foot');
    const clr = el('button', 'flt__clear', 'Clear all'); clr.type = 'button';
    clr.addEventListener('click', () => { reset(); changed(); });
    const go = el('button', 'flt__go'); go.type = 'button'; go.addEventListener('click', closeAdv);
    foot.append(clr, go);
    adv.append(head, body, foot);
    paintAdv = () => {
      paints.forEach(f => f());
      const n = PROJECTS.filter(p => fits(p) && COLS.find(c => c[0] === col)[2](p)).length;
      go.textContent = `Show ${n} project${n === 1 ? '' : 's'}`;
      clr.disabled = !activeKeys().length;
    };
    paintAdv();
    adv.hidden = false; dim.hidden = false;
    document.documentElement.classList.add('flt-open');
    requestAnimationFrame(() => { adv.classList.add('is-open'); dim.classList.add('is-open'); });
    x.focus({ preventScroll: true });
  }
  function closeAdv() {
    adv.classList.remove('is-open'); dim.classList.remove('is-open'); document.documentElement.classList.remove('flt-open');
    setTimeout(() => { if (!adv.classList.contains('is-open')) { adv.hidden = true; dim.hidden = true; } }, 300);
    document.getElementById('srAll').focus({ preventScroll: true });
  }
  document.getElementById('srAll').addEventListener('click', () => (document.documentElement.classList.contains('ph') ? openSheet() : openAdv()));

  /* ---------- phones: the Filters sheet (Figma 964:6071) ----------
     Project category, Sort by and View, picked freely and applied together with Show projects;
     close, a tap outside or a swipe down cancels. "More filters" opens the full filters panel. */
  const hel = (tag, cls, html) => { const n = el(tag, cls); n.innerHTML = html; return n; };   // el() with markup inside
  const SHEET_CATS = [['all', 'All'], ['all', 'Communities'], ['best', 'Best Sellers'], ['launch', 'New Launches'], ['ready', 'Ready to Move In'], ['investor', 'Investor Opportunities']];
  const SORTS = [...document.querySelectorAll('#srSort button')].map(b => [b.dataset.sort, b.textContent]);
  const sheet = el('aside', 'msf'); sheet.hidden = true; sheet.id = 'srSheet';
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'msfTitle');
  const sheetDim = el('div', 'msf-dim'); sheetDim.hidden = true;
  document.body.append(sheetDim, sheet);
  let draft = null, moreOpen = false;
  function paintSheet() {
    const d = draft, ico = n => `<img src="assets/msf-${n}.svg" alt="" aria-hidden="true">`;
    sheet.replaceChildren();
    const head = el('div', 'msf__head');
    const handle = el('div', 'msf__handle'); handle.setAttribute('aria-hidden', 'true');
    const row = el('div', 'msf__titlerow');
    const x = hel('button', 'msf__close', ico('close')); x.type = 'button'; x.setAttribute('aria-label', 'Close filters');
    x.addEventListener('click', () => closeSheet());
    const h = el('h2', 'msf__title', 'Filters'); h.id = 'msfTitle';
    row.append(h, x); head.append(handle, row);
    const body = el('div', 'msf__body');
    const sec = (title, cls) => { const g = el('div', `msf__sec${cls ? ` ${cls}` : ''}`); g.setAttribute('role', 'group'); g.setAttribute('aria-label', title); g.append(el('h3', 'msf__h', title)); body.append(g); return g; };
    // project category: one list; "Communities" is every community, the same as All
    const cats = el('div', 'msf__list');
    const opt = (id, name, first) => {
      const on = first && d.col === id;
      const b = hel('button', `msf__opt${on ? ' is-on' : ''}`, `<span></span>${on ? ico('check') : ''}`); b.type = 'button';
      b.firstChild.textContent = name; b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => { d.col = id; paintSheet(); });
      return b;
    };
    SHEET_CATS.forEach(([id, name], i) => cats.append(opt(id, name, i !== 1)));
    const moreSel = MORE.find(m => m[0] === d.col);
    const mb = hel('button', `msf__opt msf__more${moreOpen ? ' is-open' : ''}`, `<span>More</span>${ico('right')}`); mb.type = 'button';
    mb.setAttribute('aria-expanded', String(moreOpen || !!moreSel));
    mb.addEventListener('click', () => { moreOpen = !moreOpen; paintSheet(); });
    cats.append(mb);
    if (moreOpen || moreSel) MORE.forEach(([id, name]) => { const o = opt(id, name, true); o.classList.add('msf__sub'); cats.append(o); });
    sec('Project category').append(cats);
    // sort
    const sw = el('label', 'msf__select');
    const sel = el('select'); sel.setAttribute('aria-label', 'Sort by');
    SORTS.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; o.selected = d.sort === v; sel.append(o); });
    sel.addEventListener('change', () => { d.sort = sel.value; });
    sw.append(sel); sw.insertAdjacentHTML('beforeend', ico('down'));
    sec('Sort by').append(sw);
    // view
    const vw = el('div', 'msf__views');
    [['grid', 'Grid'], ['map', 'Map']].forEach(([v, t]) => {
      const b = hel('button', `msf__view${d.view === v ? ' is-on' : ''}`, `${ico(v)}<span>${t}</span>`); b.type = 'button';
      b.setAttribute('aria-pressed', String(d.view === v));
      b.addEventListener('click', () => { d.view = v; paintSheet(); });
      vw.append(b);
    });
    sec('View').append(vw);
    // the detailed filters (community, type, price, bedrooms, status…) live in the full panel
    const n = activeKeys().length;
    const mf = hel('button', 'msf__opt msf__morefilters', `<span>More filters${n ? ` · ${n}` : ''}</span>${ico('right')}`); mf.type = 'button';
    mf.addEventListener('click', () => { closeSheet(); setTimeout(openAdv, 260); });
    const mfl = el('div', 'msf__list'); mfl.append(mf);
    sec('Community, type, price and more').append(mfl);
    const foot = el('div', 'msf__foot');
    const r = el('button', 'msf__reset', 'Reset'); r.type = 'button';
    r.addEventListener('click', () => { draft = { col: 'all', sort: 'featured', view: 'grid' }; moreOpen = false; paintSheet(); });
    const go = el('button', 'msf__go', 'Show projects'); go.type = 'button';
    go.addEventListener('click', applySheet);
    foot.append(r, go);
    sheet.append(head, el('div', 'msf__div'), body, el('div', 'msf__div'), foot);
    dragToClose(head);
  }
  function openSheet() {
    draft = { col, sort, view }; moreOpen = false;
    paintSheet();
    sheet.hidden = false; sheetDim.hidden = false;
    document.documentElement.classList.add('flt-open');
    requestAnimationFrame(() => { sheet.classList.add('is-open'); sheetDim.classList.add('is-open'); });
    setTimeout(() => { const c = sheet.querySelector('.msf__close'); c && c.focus({ preventScroll: true }); }, 50);
  }
  function closeSheet(refocus = true) {
    sheet.classList.remove('is-open'); sheetDim.classList.remove('is-open'); sheet.style.transform = '';
    if (adv.hidden) document.documentElement.classList.remove('flt-open');
    setTimeout(() => { if (!sheet.classList.contains('is-open')) { sheet.hidden = true; sheetDim.hidden = true; } }, 320);
    if (refocus) document.getElementById('srAll').focus({ preventScroll: true });
  }
  function applySheet() {
    const d = draft;
    if (d.sort !== sort) { const b = document.querySelector(`#srSort button[data-sort="${d.sort}"]`); if (b) b.click(); }
    if (d.view !== view) { const b = document.querySelector(`#srView button[data-view="${d.view}"]`); if (b) b.click(); }
    closeSheet();
    if (d.col !== col) { col = d.col; render(); }
  }
  // a swipe down on the sheet's top bar closes it
  function dragToClose(handleEl) {
    let y0 = null, dy = 0;
    handleEl.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; sheet.style.transition = 'none'; }, { passive: true });
    handleEl.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sheet.style.transform = `translateY(${dy}px)`; }, { passive: true });
    handleEl.addEventListener('touchend', () => { sheet.style.transition = ''; if (dy > 90) closeSheet(); else sheet.style.transform = ''; y0 = null; });
  }
  sheetDim.addEventListener('click', () => closeSheet());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden && sheet.classList.contains('is-open')) closeSheet(); });
  dim.addEventListener('click', closeAdv);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !adv.hidden && adv.classList.contains('is-open')) closeAdv(); });

  /* ---------- footer (same as the home page): newsletter, Ask AI ---------- */
  const news = document.getElementById('newsForm');
  if (news) news.addEventListener('submit', e => {
    e.preventDefault();
    const v = news.elements.email.value.trim(), msg = news.querySelector('.foot__msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Please enter a valid email address.'; news.elements.email.focus(); return; }
    msg.textContent = 'Thanks, you’re on the list for launch announcements.'; news.reset();
  });
  document.querySelectorAll('[data-ask-open]').forEach(b => b.addEventListener('click', () => { if (window.AZAsk && window.AZAsk.open) window.AZAsk.open(); }));

  /* ---------- render ---------- */
  /* the tabs differ between phone and desktop: draw them again when the layout switches */
  let wasPhone = document.documentElement.classList.contains('ph');
  window.addEventListener('resize', () => { const p = document.documentElement.classList.contains('ph'); if (p !== wasPhone) { wasPhone = p; render(true); } });
  function render(keepAdv) {
    const test = COLS.find(c => c[0] === col)[2];
    current = PROJECTS.filter(p => fits(p) && test(p));
    renderHead(current); renderBar(); renderList(); syncUrl();
    if (!keepAdv && !reduce) window.scrollTo({ top: 0 });
  }
  render(true);
})();
