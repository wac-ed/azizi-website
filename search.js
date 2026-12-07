/* Property search (filter results): collections, active filters, sort, grid / map, favourites, compare.
   Reads its filters from the address, e.g. search.html?area=Dubai%20South&beds=2&price=1.5M
   Prototype: sample data from shared.js. */
(() => {
  const AZ = window.AZ; if (!AZ) return;
  const { PROJECTS, byId, BOOK_URL, el, aed, bedsText, unitsFor, priceFor } = AZ;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- filters (same options as the home search bar) ---------- */
  const COMM = window.AZ.COMMUNITIES;
  const OPTS = {
    area: { label: 'Community', opts: [['Any', null], ...COMM.map(a => [a, a])] },
    type: { label: 'Property type', opts: [['Any', null], ['Apartment', 'apartment'], ['Villa / Townhouse', 'villa']] },
    beds: { label: 'Bedrooms', opts: [['Any', null], ['Studio', 0], ['1 Bedroom', 1], ['2 Bedrooms', 2], ['3 Bedrooms', 3], ['4+ Bedrooms', 4]] },
    price: { label: 'Price range', opts: [['Any', null], ['Under AED 1M', '1M'], ['Under AED 1.5M', '1.5M'], ['Under AED 2M', '2M'], ['Under AED 3M', '3M']] },
    handover: { label: 'Handover', opts: [['Any', null], ['Ready to move', 'ready'], ['By 2027', '2027'], ['By 2028', '2028']] },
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
  const fv = {
    area: q.get('area'), type: q.get('type'), beds: q.has('beds') ? +q.get('beds') : null,
    price: q.get('price'), handover: q.get('handover'), waterfront: q.get('wf') === '1', metro: q.get('metro') === '1',
  };
  let col = COLS.some(c => c[0] === q.get('c')) ? q.get('c') : 'all';
  let sort = 'featured', view = 'grid';
  const picked = [];

  const yearOf = p => p.handover === 'Ready' ? 0 : +(p.handover.match(/\d{4}/) || [9999])[0];
  const lim = () => fv.price ? parseFloat(fv.price) * 1e6 : Infinity;
  const fits = p => {
    if (fv.area && p.area !== fv.area) return false;
    if (fv.type && p.type.toLowerCase() !== fv.type) return false;
    if (fv.waterfront && !p.waterfront) return false;
    if (fv.metro && p.metro > 10) return false;
    if (fv.handover === 'ready' && p.handover !== 'Ready') return false;
    if (fv.handover && fv.handover !== 'ready' && yearOf(p) > +fv.handover) return false;
    return unitsFor(p).some(u => (fv.beds == null || (fv.beds === 4 ? u.beds >= 4 : u.beds === fv.beds)) && u.price < lim());
  };
  const unitIdx = p => fv.beds == null ? 0 : Math.max(0, unitsFor(p).findIndex(u => fv.beds === 4 ? u.beds >= 4 : u.beds === fv.beds));
  const shownPrice = p => fv.beds == null ? p.from : priceFor(p, unitsFor(p)[unitIdx(p)].beds);
  const label = (k, v) => k === 'waterfront' ? 'Waterfront' : k === 'metro' ? 'Near the metro' : (OPTS[k].opts.find(o => o[1] === v) || [v])[0];
  const activeKeys = () => ['area', 'type', 'beds', 'price', 'handover', 'waterfront', 'metro'].filter(k => k === 'waterfront' || k === 'metro' ? fv[k] : fv[k] != null);

  /* keep the address in step so the page can be shared or refreshed */
  function syncUrl() {
    const u = new URLSearchParams();
    ['area', 'type', 'beds', 'price', 'handover'].forEach(k => { if (fv[k] != null) u.set(k, fv[k]); });
    if (fv.waterfront) u.set('wf', '1'); if (fv.metro) u.set('metro', '1');
    if (col !== 'all') u.set('c', col);
    try { history.replaceState(null, '', `${location.pathname}${u.toString() ? `?${u}` : ''}`); } catch (e) { /* file:// */ }
  }

  /* ---------- header: title, summary, collections ---------- */
  const titleEl = document.getElementById('srTitle'), subEl = document.getElementById('srSub'), colsEl = document.getElementById('srCols');
  function renderHead(list) {
    const units = list.reduce((n, p) => n + p.left, 0), comms = new Set(list.map(p => p.area)).size;
    titleEl.textContent = list.length ? `${units} units across ${comms} ${comms > 1 ? 'communities' : 'community'}.` : 'No homes match yet.';
    const bits = [];
    if (fv.type) bits.push(fv.type === 'villa' ? 'Villas & townhouses' : 'Apartments');
    if (fv.beds != null) bits.push(fv.beds === 0 ? 'Studios' : fv.beds === 4 ? '4+ bedrooms' : `${fv.beds} bedroom${fv.beds > 1 ? 's' : ''}`);
    if (fv.area) bits.push(fv.area);
    if (fv.price) bits.push(`Under AED ${fv.price}`);
    if (fv.handover) bits.push(label('handover', fv.handover));
    if (fv.waterfront) bits.push('Waterfront'); if (fv.metro) bits.push('Near the metro');
    if (col !== 'all') bits.unshift(COLS.find(c => c[0] === col)[1]);
    subEl.textContent = bits.length ? bits.join(' · ') : 'All Azizi homes in Dubai';
    colsEl.replaceChildren(...COLS.map(([id, name, test]) => {
      const n = PROJECTS.filter(p => fits(p) && test(p)).length;
      const b = el('button', 'sr__col'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(col === id));
      b.append(name, el('span', null, String(n)));
      b.addEventListener('click', () => { col = id; render(); });
      return b;
    }));
  }

  /* ---------- toolbar: active filters, sort, view ---------- */
  const chipsEl = document.getElementById('srChips'), allText = document.getElementById('srAllText');
  function renderBar() {
    const keys = activeKeys();
    allText.textContent = keys.length ? `All filters · ${keys.length}` : 'All filters';
    document.getElementById('srAll').classList.toggle('is-on', keys.length > 0);
    chipsEl.replaceChildren(...keys.map(k => {
      const c = el('span', 'sr__chip', label(k, fv[k]));
      const x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${label(k, fv[k])}`);
      x.addEventListener('click', () => { fv[k] = k === 'waterfront' || k === 'metro' ? false : null; render(); });
      c.append(x); return c;
    }));
    document.getElementById('srClear').hidden = !keys.length && col === 'all';
  }
  document.getElementById('srClear').addEventListener('click', () => { reset(); col = 'all'; render(); });
  const reset = () => Object.keys(fv).forEach(k => { fv[k] = k === 'waterfront' || k === 'metro' ? false : null; });
  document.querySelectorAll('#srSort button').forEach(b => b.addEventListener('click', () => {
    sort = b.dataset.sort; document.querySelectorAll('#srSort button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderList();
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
    /* the same home card as the Ask Azizi results */
  function card(p, i) {
    const a = el('article', 'home rise'); a.dataset.id = p.id; a.dataset.unit = String(unitIdx(p)); a.style.setProperty('--d', `${Math.min(i, 6) * 90}ms`);
    const m = el('div', 'home__media is-clickable');
    const img = el('img'); img.src = p.img; img.alt = p.name; img.loading = 'lazy'; m.append(img);
    m.append(el('span', `home__badge${p.status === 'New launch' || p.best ? ' home__badge--top' : ''}`, p.status));
    const pick = el('button', 'home__pick'); pick.type = 'button';
    pick.append(el('span'), document.createTextNode('Compare'));
    pick.setAttribute('aria-pressed', String(picked.includes(p.id))); pick.setAttribute('aria-label', `Compare ${p.name}`);
    pick.addEventListener('click', () => togglePick(p.id));
    m.append(pick);
    m.addEventListener('click', e => { if (!e.target.closest('.home__pick, .wlh')) goProject(p.id, unitIdx(p)); });
    a.append(m);
    const body = el('div');
    body.append(el('p', 'home__area', p.area));
    const nm = el('h3', 'home__name grad-text grad-cat is-clickable', p.name); nm.addEventListener('click', () => goProject(p.id, unitIdx(p)));
    body.append(nm);
    const price = el('p', 'home__price'), u = unitsFor(p)[unitIdx(p)];
    if (fv.beds != null) price.append(`${u.label} from `, el('b', null, aed(shownPrice(p))), el('span', 'home__price-sub', ` · starts at ${aed(p.from)}`));
    else price.append('From ', el('b', null, aed(p.from)));
    body.append(price);
    body.append(el('p', 'home__facts', `${bedsText(p.beds)} · ${p.handover === 'Ready' ? 'Ready to move' : `Handover ${p.handover}`} · ${p.type}s`));
    const w = el('div', 'home__why');
    [p.offer, `${p.left < 20 ? 'Only ' : ''}${p.left} units left`, `${p.plan} plan`].filter(Boolean).forEach(r => w.append(el('span', r === p.offer ? 'is-offer' : null, r)));
    body.append(w);
    const links = el('div', 'home__links');
    const v = el('button', 'link-cta link-cta--brown', 'View details'); v.type = 'button'; v.addEventListener('click', () => goProject(p.id, unitIdx(p)));
    const reg = el('button', 'link-cta link-cta--brown', 'Register interest'); reg.type = 'button'; reg.addEventListener('click', () => AZ.registerInterest(p, unitIdx(p)));
    links.append(v, reg); body.append(links);
    a.append(body);
    return a;
  }
  const featured = (a, b) => (b.status === 'New launch') - (a.status === 'New launch') || (!!b.best - !!a.best) || a.from - b.from;
  const sorted = list => list.slice().sort(sort === 'asc' ? (a, b) => shownPrice(a) - shownPrice(b) : sort === 'desc' ? (a, b) => shownPrice(b) - shownPrice(a) : featured);
  let current = [];
  function renderList() {
    const list = sorted(current);
    grid.hidden = view !== 'grid' || !list.length; mapBox.hidden = view !== 'map' || !list.length; empty.hidden = !!list.length;
    if (!list.length) {
      empty.replaceChildren(el('p', 'sr__emptyT', 'Nothing matches all of that yet.'), el('p', null, 'Try removing a filter, or ask Azizi for something similar.'));
      const btn = el('button', 'sr__all', 'Clear filters'); btn.type = 'button'; btn.addEventListener('click', () => { reset(); col = 'all'; render(); });
      empty.append(btn);
      return;
    }
    if (view === 'grid') grid.replaceChildren(...list.map(card));
    else renderMap(list);
  }

  /* ---------- map (same simplified map as the Ask Azizi results) ---------- */
  const SPOTS = {   // every reference community, roughly where it sits (not to scale)
    'Dubai Islands': [880, 110], 'Al Jaddaf & DHCC': [880, 205], 'Sheikh Zayed Road': [650, 232], 'Meydan – Riviera': [830, 320],
    'Palm Jumeirah': [420, 250], 'Jumeirah Village Circle': [470, 385], 'Dubai Sports City': [430, 440], 'Studio City': [580, 455],
    'Azizi Milan': [720, 470], 'Um Fanain': [660, 545], 'Al Furjan': [318, 452], 'Jebel Ali': [200, 470], 'Dubai South – Azizi Venice': [214, 590],
  };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, at) => { const n = document.createElementNS(NS, tag); Object.entries(at || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  function renderMap(list) {
    const svg = sv('svg', { viewBox: '0 0 1054 660', preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': 'Simplified map of Dubai with matching homes' });
    svg.append(sv('rect', { x: 0, y: 0, width: 1054, height: 660, fill: '#efe7de' }),
      sv('path', { d: 'M0 0 H1054 V0 L1054 0 L960 40 C880 70 800 110 700 160 C560 230 450 270 338 318 C240 360 120 420 0 470 Z', fill: '#dfe6ea' }),
      sv('path', { d: 'M140 600 C230 520 300 450 380 400 C520 330 660 290 760 262 C830 240 880 200 930 150', fill: 'none', stroke: '#b39b85', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
    const lab = (x, y, t, c) => { const n = sv('text', { x, y, class: c }); n.textContent = t; return n; };
    svg.append(lab(150, 120, 'Arabian Gulf', 'map__sea'));
    Object.entries(SPOTS).forEach(([n, [x, y]]) => svg.append(lab(x + 16, y + 30, n, 'map__area')));
    const pop = el('div', 'map__pop'); pop.hidden = true; const seen = {};
    const show = p => {
      const im = el('img'); im.src = p.img; im.alt = '';
      const t = el('div'); t.append(el('p', 'home__area', `${p.area} · ${p.status}`), el('p', 'map__name', p.name), el('p', 'home__facts', `From ${aed(shownPrice(p))} · ${bedsText(p.beds)} · ${p.left} units left`));
      const v = el('button', 'link-cta link-cta--brown', 'View project'); v.type = 'button'; v.addEventListener('click', () => goProject(p.id, unitIdx(p)));
      t.append(v); pop.replaceChildren(im, t); pop.hidden = false;
      svg.querySelectorAll('.map__pin').forEach(g => g.classList.toggle('is-on', g.dataset.id === p.id));
    };
    list.forEach(p => {
      const s = SPOTS[p.area]; if (!s) return;
      const k = seen[p.area] = (seen[p.area] || 0) + 1, x = s[0] + (k - 1) * 30, y = s[1] - (k - 1) * 22;
      const g = sv('g', { class: 'map__pin', tabindex: 0, role: 'button', 'aria-label': `${p.name}, from ${aed(shownPrice(p))}` }); g.dataset.id = p.id;
      g.append(sv('circle', { cx: x, cy: y, r: 22, class: 'map__halo' }), sv('circle', { cx: x, cy: y, r: 9, class: 'map__dot' }));
      const txt = aed(shownPrice(p)).replace('AED ', ''), w = 12 + txt.length * 8.5, tg = sv('g', { class: 'map__tag' });
      tg.append(sv('rect', { x: x - w / 2, y: y - 50, width: w, height: 26, rx: 3 })); const tt = sv('text', { x, y: y - 32, 'text-anchor': 'middle' }); tt.textContent = txt; tg.append(tt);
      g.append(tg); g.addEventListener('click', () => show(p)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(p); } });
      svg.append(g);
    });
    mapBox.replaceChildren(svg, pop, el('p', 'map__note', 'Simplified map, not to scale. Locations are approximate.'));
    show(list[0]);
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

  /* ---------- all filters (same panel as the home search bar) ---------- */
  const adv = document.getElementById('srAdv'), dim = document.getElementById('srDim');
  const GROUPS = [['area', 'wide'], ['type', 'l'], ['beds', 'r'], ['handover', 'l'], ['price', 'r'], ['must', 'l']];
  const on = (k, v) => k === 'must' ? fv[v] : fv[k] === v;
  function paintAdv() {
    adv.querySelectorAll('.sf-chip').forEach(c => c.setAttribute('aria-pressed', String(on(c._k, c._v))));
    const n = PROJECTS.filter(fits).length;
    adv.querySelector('.sf-adv__count').textContent = n ? `${n} project${n > 1 ? 's' : ''} match your criteria.` : 'No homes match yet. Try removing a filter.';
  }
  function openAdv() {
    adv.replaceChildren();
    const head = el('div', 'sf-adv__head'), x = el('button', 'sf-adv__close'); x.type = 'button'; x.setAttribute('aria-label', 'Close filters');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    x.addEventListener('click', closeAdv); head.append(el('p', 'sf-adv__title', 'Advanced filters'), x);
    const body = el('div', 'sf-adv__body'), cols = { wide: el('div', 'sf-adv__wide'), l: el('div', 'sf-adv__col'), r: el('div', 'sf-adv__col') };
    GROUPS.forEach(([k, where]) => {
      const g = el('div', 'sf-adv__group'); g.dataset.k = k; const lab = k === 'must' ? 'Must have' : OPTS[k].label;
      g.setAttribute('role', 'group'); g.setAttribute('aria-label', lab); g.append(el('p', 'sf-adv__lab', lab));
      const row = el('div', 'sf-adv__chips');
      (k === 'must' ? [['Waterfront', 'waterfront'], ['Near the metro', 'metro']] : OPTS[k].opts).forEach(([l, v]) => {
        const c = el('button', 'sf-chip', l); c.type = 'button'; c._k = k; c._v = v;
        c.addEventListener('click', () => { if (k === 'must') fv[v] = !fv[v]; else fv[k] = v; paintAdv(); render(true); });
        row.append(c);
      });
      g.append(row); cols[where].append(g);
    });
    const gr = el('div', 'sf-adv__grid'); gr.append(cols.l, cols.r); body.append(cols.wide, gr);
    const foot = el('div', 'sf-adv__foot'), acts = el('div', 'sf-adv__acts');
    const rs = el('button', 'sf-adv__reset', 'Reset'); rs.type = 'button'; rs.addEventListener('click', () => { reset(); paintAdv(); render(true); });
    const go = el('button', 'sf-adv__go sr-adv__go', 'Show homes'); go.type = 'button'; go.addEventListener('click', closeAdv);
    acts.append(rs, go); foot.append(el('p', 'sf-adv__count'), acts);
    adv.append(head, body, foot); paintAdv();
    adv.hidden = false; dim.hidden = false;
    requestAnimationFrame(() => { adv.classList.add('is-open'); dim.classList.add('is-open'); });
    x.focus({ preventScroll: true });
  }
  function closeAdv() {
    adv.classList.remove('is-open'); dim.classList.remove('is-open');
    setTimeout(() => { if (!adv.classList.contains('is-open')) { adv.hidden = true; dim.hidden = true; } }, 300);
    document.getElementById('srAll').focus({ preventScroll: true });
  }
  document.getElementById('srAll').addEventListener('click', openAdv);
  dim.addEventListener('click', closeAdv);
  adv.addEventListener('keydown', e => { if (e.key === 'Escape') closeAdv(); });

  /* ---------- render ---------- */
  function render(keepAdv) {
    const test = COLS.find(c => c[0] === col)[2];
    current = PROJECTS.filter(p => fits(p) && test(p));
    renderHead(current); renderBar(); renderList(); syncUrl();
    if (!keepAdv && !reduce) window.scrollTo({ top: 0 });
  }
  render(true);
})();
