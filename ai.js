{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // page scaling lives in scale.js

  const { PROJECTS, byId, BOOK_URL, DLD, el, aed, full, bedsText, unitsFor, priceFor, plansFor } = window.AZ;
  const AREAS = window.AZ.COMMUNITIES || [...new Set(PROJECTS.map(p => p.area))];
  /* the everyday words people use for each community ("in Meydan", "near Venice", "JVC") */
  const AREA_WORDS = [
    ['Dubai South – Azizi Venice', /\bdubai south\b|\bvenice\b/], ['Meydan – Riviera', /\bmeydan\b|\briviera\b|\bmbr city\b/],
    ['Azizi Milan', /\bmilan\b|dubai ?land|city of arabia/], ['Dubai Islands', /\bdubai islands?\b|\bdeira islands?\b/],
    ['Jumeirah Village Circle', /\bjvc\b/], ['Al Jaddaf & DHCC', /\bjaddaf\b|\bdhcc\b|healthcare city/],
    ['Studio City', /studio city/], ['Dubai Sports City', /sports city/], ['Palm Jumeirah', /\bthe palm\b|\bpalm\b/],
    ['Sheikh Zayed Road', /sheikh zayed|\bszr\b|burj azizi/], ['Al Furjan', /\bfurjan\b/], ['Jebel Ali', /jebel ali/], ['Um Fanain', /um+ fan+ain/],
  ];
  const METRO_MAX = 10;

  /* ---------- helpers ---------- */
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  /* ---------- question → filters ---------- */
  const parse = q => {
    const s = q.toLowerCase(), f = {};
    const price = s.match(/(?:under|below|less than|up ?to|max(?:imum)?|within|budget(?: of)?)[\s.:]*(?:aed\s*)?([\d.,]+)\s*(m|mn|million|k)?/) ||
                  s.match(/aed\s*([\d.,]+)\s*(m|mn|million|k)/);
    if (price) {
      let v = parseFloat(price[1].replace(/,/g, ''));
      const u = price[2] || '';
      v = u.startsWith('k') ? v * 1e3 : (u || v < 100) ? v * 1e6 : v;
      f.maxPrice = v;
    }
    const beds = s.match(/(\d)\s*-?\s*(?:bed|br\b|bhk|bedroom)/);
    if (beds) f.beds = +beds[1];
    else if (/studio/.test(s)) f.beds = 0;
    if (/metro|station|public transport/.test(s)) f.metro = true;
    if (/ready|move in now|completed/.test(s)) f.ready = true;
    const yr = s.match(/\b(202[5-9]|203\d)\b/);
    if (yr) f.year = +yr[1];
    if (/waterfront|sea view|beach|lagoon|canal|by the water/.test(s)) f.waterfront = true;
    if (/villa|townhouse/.test(s)) f.type = 'Villa';
    else if (/apartment|flat/.test(s)) f.type = 'Apartment';
    if (/famil|school|kids|children/.test(s)) f.family = true;
    if (/pool/.test(s)) f.pool = true;
    if (/golden visa|residency|residence visa/.test(s)) f.golden = true;
    const area = AREAS.find(a => s.includes(a.toLowerCase())) || (AREA_WORDS.find(([, re]) => re.test(s)) || [])[0];
    if (area) f.area = area;
    const proj = PROJECTS.find(p => s.includes(p.name.toLowerCase()) || (p.real && s.includes('venice')));
    if (proj) f.project = proj.id;
    if (!f.area && /\bdubai\b/.test(s)) f.city = 'Dubai';
    if (/any (budget|price)|no budget|remove (the )?budget/.test(s)) f.maxPrice = null;
    if (/any (size|bedrooms?)/.test(s)) f.beds = null;
    return f;
  };
  const merge = (base, add) => {
    const out = { ...base };
    Object.entries(add).forEach(([k, v]) => { if (v === null) delete out[k]; else out[k] = v; });
    return out;
  };
  const meaningful = f => Object.keys(f).some(k => k !== 'city');

  const LABEL = {
    project: f => byId[f.project].name,
    beds: f => f.beds === 0 ? 'Studio' : `${f.beds} bedroom${f.beds > 1 ? 's' : ''}`,
    maxPrice: f => `Under ${aed(f.maxPrice)}`,
    metro: () => `Near metro (≤${METRO_MAX} min)`,
    ready: () => 'Ready to move',
    year: f => `Handover in ${f.year}`,
    waterfront: () => 'Waterfront',
    type: f => f.type === 'Villa' ? 'Villas' : 'Apartments',
    family: () => 'Family-friendly',
    pool: () => 'With pool',
    golden: () => 'Golden Visa (AED 2M+)',
    area: f => f.area,
    city: f => f.city,
  };
  const ORDER = ['project', 'type', 'beds', 'maxPrice', 'area', 'city', 'metro', 'ready', 'year', 'waterfront', 'family', 'pool', 'golden'];

  const TEST = {
    project: (p, f) => p.id === f.project,
    beds: (p, f) => f.beds >= p.beds[0] && f.beds <= p.beds[1],
    maxPrice: (p, f) => priceFor(p, f.beds) <= f.maxPrice,
    metro: p => p.metro <= METRO_MAX,
    ready: p => p.handover === 'Ready',
    year: (p, f) => p.handover.endsWith(String(f.year)),
    waterfront: p => p.waterfront,
    type: (p, f) => p.type === f.type,
    family: p => p.family,
    pool: p => p.pool,
    golden: p => p.from >= 2000000,
    area: (p, f) => p.area === f.area,
    city: () => true,
  };
  const match = f => PROJECTS.filter(p => Object.keys(f).every(k => TEST[k](p, f)));

  const reasons = (p, f) => {
    const r = [];
    if (f.maxPrice) r.push(`${aed(f.maxPrice - priceFor(p, f.beds))} under budget`);
    if (f.metro) r.push(`${p.metro} min to metro`);
    if (f.beds != null) r.push(`${LABEL.beds(f)} available`);
    if (f.ready) r.push('Ready to move');
    if (f.year) r.push(`Handover ${p.handover}`);
    if (f.waterfront) r.push('On the water');
    if (f.family) r.push('Schools within 10 min');
    if (f.pool) r.push('Residents’ pool');
    if (f.golden) r.push('Golden Visa eligible');
    if (!r.length) r.push(p.handover === 'Ready' ? 'Ready to move' : `Handover ${p.handover}`, `${p.metro} min to metro`);
    return r.slice(0, 3);
  };

  /* answer text as segments: strings and {p: id} project links */
  const compose = (f, list) => {
    const n = list.length; let [a, b] = list;
    const crit = ORDER.filter(k => f[k] != null && k !== 'city' && k !== 'project').map(k => { const s = LABEL[k](f); return k === 'area' ? s : s[0].toLowerCase() + s.slice(1); });   // place names keep their capitals
    const critText = crit.length ? ` for ${crit.length > 1 ? crit.slice(0, -1).join(', ') + ' and ' + crit.at(-1) : crit[0]}` : '';
    if (f.family && !f.beds && !f.maxPrice) {
      const areas = [...new Set(list.map(p => p.area))];
      [a] = [...list].sort((x, y) => x.from - y.from);
      return [`For a family with school-age children, I’d look at ${areas.length} communities: ${areas.slice(0, -1).join(', ')}${areas.length > 1 ? ' and ' : ''}${areas.at(-1)}. `,
        { p: a.id }, ` in ${a.area} is the most affordable, from ${aed(a.from)}, with schools and parks within ten minutes. `,
        ...(b ? ['If you want something ready now, ', { p: (list.find(p => p.handover === 'Ready') || b).id }, ' is already handed over.'] : [])];
    }
    if (f.project && n === 1) {
      return [{ p: a.id }, ` is in ${a.area}, with homes from ${aed(a.from)} (${bedsText(a.beds)}). Handover is scheduled for ${a.handover}, and it’s about ${a.metro} minutes from the nearest metro.`];
    }
    return [`I found ${n} home${n > 1 ? 's' : ''}${critText}. `, { p: a.id }, ` in ${a.area} is the closest fit — ${f.beds != null ? `${f.beds === 0 ? 'studios' : `${f.beds}-bedroom homes`} from ${aed(priceFor(a, f.beds))}` : `from ${aed(a.from)}`}, ${a.metro} minutes to the metro${a.handover === 'Ready' ? ', and ready to move into' : `, handover ${a.handover}`}. `,
      ...(b ? ['For a little more space or a different area, ', { p: b.id }, ` in ${b.area} starts at ${aed(priceFor(b, f.beds))}.`] : [])];
  };
  const why = f => {
    const w = [];
    if (f.maxPrice) w.push(`Every home shown starts at or under ${aed(f.maxPrice)}.`);
    if (f.metro) w.push(`“Near the metro” means ${METRO_MAX} minutes or less to a station.`);
    if (f.beds != null) w.push(`Each project offers ${f.beds === 0 ? 'studio' : `${f.beds}-bedroom`} units.`);
    if (f.family) w.push('Family-friendly means schools and parks within 10 minutes.');
    if (f.ready) w.push('Ready to move means the building is already handed over.');
    if (f.year) w.push(`Handover is scheduled during ${f.year}.`);
    if (f.golden) w.push('A home worth AED 2M or more can qualify for the 10-year Golden Visa, ready or off-plan. Confirm with an advisor.');
    w.push('Ranked by how many of your needs each home meets, then price.');
    return w.slice(0, 4);
  };
  const followUps = f => {
    const s = [];
    if (!f.ready) s.push('Only ready to move');
    if (f.beds != null && f.beds < 4) s.push(`Show ${f.beds + 1} bedrooms`);
    if (f.maxPrice) s.push(f.maxPrice > 1e6 ? 'Under AED 1M' : 'Under AED 1.5M');
    if (!f.waterfront) s.push('Which are on the waterfront?');
    if (!f.pool) s.push('Which have a pool?');
    if (!f.metro) s.push('Near the metro');
    return s.slice(0, 4);
  };

  /* ---------- state ---------- */
  const thread = document.getElementById('thread');
  const askForm = document.getElementById('ask');
  const askInput = document.getElementById('askInput');
  let turns = [];           // { filters, node, sort }
  let replaceNext = false;  // "New search" / "Edit question" → next question starts over
  const picked = [];        // compare selection (ids, max 3)

  const projLink = id => {
    const s = el('span', 'pl', byId[id].name);
    s.tabIndex = 0; s.setAttribute('role', 'link');
    const go = () => {
      const card = [...document.querySelectorAll(`.home[data-id="${id}"]`)].at(-1);
      if (!card) return;
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      card.classList.add('is-flash'); setTimeout(() => card.classList.remove('is-flash'), 1400);
    };
    s.addEventListener('click', go);
    s.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    return s;
  };

  const renderTags = (turn, note) => {
    const box = turn.node.querySelector('.understood');
    box.replaceChildren(el('span', 'understood__label', 'Understood as'));
    const keys = ORDER.filter(k => turn.filters[k] != null);
    if (!keys.length) box.append(el('span', 'tag tag--none', 'Nothing specific yet'));
    keys.forEach(k => {
      const t = el('span', 'tag', LABEL[k](turn.filters));
      const x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', `Remove ${LABEL[k](turn.filters)}`);
      x.addEventListener('click', () => {
        const removed = LABEL[k](turn.filters);
        const f = { ...turn.filters }; delete f[k];
        turn.filters = f;
        renderTags(turn, `Updated — removed “${removed}”`);
        softUpdate(turn);
      });
      t.append(x); box.append(t);
    });
    if (note) box.append(el('span', 'understood__note', note));
  };

  const card = (p, f, i, best) => {
    const a = el('article', 'home rise'); a.dataset.id = p.id; a.style.setProperty('--d', `${i * 90}ms`);
    a.dataset.unit = String(f.beds != null ? Math.max(0, unitsFor(p).findIndex(u => u.beds === f.beds)) : 0); // read by the wishlist
    const m = el('div', 'home__media');
    const img = el('img'); img.src = p.img; img.alt = p.name; img.loading = 'lazy';
    m.append(img);
    if (best) m.append(el('span', 'home__badge home__badge--top', 'Best match'));
    else if (!p.real) m.append(el('span', 'home__badge', 'Sample listing'));
    const pick = el('button', 'home__pick'); pick.type = 'button';
    pick.append(el('span'), document.createTextNode('Compare'));
    pick.setAttribute('aria-pressed', String(picked.includes(p.id)));
    pick.setAttribute('aria-label', `Compare ${p.name}`);
    pick.addEventListener('click', () => togglePick(p.id));
    m.append(pick);
    a.append(m);
    const body = el('div');
    body.append(el('p', 'home__area', p.area));
    const nm = el('h3', 'home__name grad-text grad-cat', p.name); nm.classList.add('is-clickable');
    nm.addEventListener('click', () => openDetail(currentTurnOf(a), p.id, 'overview'));
    body.append(nm);
    const price = el('p', 'home__price');
    if (f.beds != null && f.beds >= p.beds[0] && f.beds <= p.beds[1]) price.append(`${f.beds === 0 ? 'Studio' : `${f.beds} BR`} from `, el('b', null, aed(priceFor(p, f.beds))), el('span', 'home__price-sub', ` · starts at ${aed(p.from)}`));
    else price.append('From ', el('b', null, aed(p.from)));
    body.append(price);
    body.append(el('p', 'home__facts', `${bedsText(p.beds)} · ${p.handover === 'Ready' ? 'Ready to move' : `Handover ${p.handover}`} · ${p.type}s`));
    const w = el('div', 'home__why'); reasons(p, f).forEach(r => w.append(el('span', null, r)));
    body.append(w);
    const links = el('div', 'home__links');
    const v = el('button', 'link-cta link-cta--brown', 'View details'); v.type = 'button';
    v.addEventListener('click', () => goProject(p.id, f.beds != null ? Math.max(0, unitsFor(p).findIndex(u => u.beds === f.beds)) : 0));
    const reg = el('button', 'link-cta link-cta--brown', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => window.AZ.registerInterest(p, f.beds != null ? Math.max(0, unitsFor(p).findIndex(u => u.beds === f.beds)) : 0));
    links.append(v, reg);
    m.classList.add('is-clickable');
    m.addEventListener('click', e => { if (!e.target.closest('.home__pick')) openDetail(currentTurnOf(a), p.id, 'overview'); });
    body.append(links);
    a.append(body);
    return a;
  };

  const SORTS = {
    best: (a, b, f) => (b.score - a.score) || (a.p.from - b.p.from),
    price: (a, b) => a.p.from - b.p.from,
    handover: (a, b) => (a.p.handover === 'Ready' ? 0 : +a.p.handover.slice(-4) * 10 + +a.p.handover[1]) - (b.p.handover === 'Ready' ? 0 : +b.p.handover.slice(-4) * 10 + +b.p.handover[1]),
    metro: (a, b) => a.p.metro - b.p.metro,
  };
  const ranked = (list, f, sort) => list
    .map(p => ({ p, score: (f.metro ? (METRO_MAX - p.metro) / METRO_MAX : 0) + (f.maxPrice ? (f.maxPrice - priceFor(p, f.beds)) / f.maxPrice : 0) + (p.handover === 'Ready' ? .2 : 0) }))
    .sort((a, b) => SORTS[sort](a, b, f)).map(x => x.p);

  const renderHomes = (turn, list) => {
    const box = turn.node.querySelector('.homes');
    box.replaceChildren();
    const bar = el('div', 'homes__bar');
    bar.append(el('p', 'homes__count grad-text grad-cat', `${list.length} home${list.length > 1 ? 's' : ''} match`));
    const tools = el('div', 'homes__tools');
    tools.append(el('span', 'homes__sample', 'Prototype — listings and details are sample data'));
    const sort = el('label', 'sort', 'Sort');
    const sel = el('select');
    [['best', 'Best match'], ['price', 'Price: low to high'], ['handover', 'Handover: soonest'], ['metro', 'Closest to metro']]
      .forEach(([v, t]) => { const o = el('option', null, t); o.value = v; sel.append(o); });
    sel.value = turn.sort;
    sel.addEventListener('change', () => { turn.sort = sel.value; renderGrid(turn, list); if (turn.view === 'map') renderMap(turn); });
    sort.append(sel); tools.append(sort);
    const seg = el('div', 'view'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'View');
    ['list', 'map'].forEach(v => {
      const b = el('button', 'view__opt', v === 'list' ? 'List' : 'Map'); b.type = 'button'; b.dataset.view = v;
      b.addEventListener('click', () => setView(turn, v));
      seg.append(b);
    });
    tools.append(seg); bar.append(tools);
    box.append(bar, el('div', 'grid'), el('div', 'map'), el('div', 'extra'));
    turn.list = list;
    renderGrid(turn, list);
    setView(turn, turn.view || 'list');
  };
  const renderGrid = (turn, list) => {
    const grid = turn.node.querySelector('.grid');
    const sorted = ranked(list, turn.filters, turn.sort);
    grid.replaceChildren(...sorted.map((p, i) => card(p, turn.filters, i, turn.sort === 'best' && i === 0 && sorted.length > 1)));
  };

  /* ---------- simplified map (not to scale) ---------- */
  const SPOTS = {   // every reference community, roughly where it sits (not to scale)
    'Dubai Islands': [880, 110], 'Al Jaddaf & DHCC': [880, 205], 'Sheikh Zayed Road': [650, 232], 'Meydan – Riviera': [830, 320],
    'Palm Jumeirah': [420, 250], 'Jumeirah Village Circle': [470, 385], 'Dubai Sports City': [430, 440], 'Studio City': [580, 455],
    'Azizi Milan': [720, 470], 'Um Fanain': [660, 545], 'Al Furjan': [318, 452], 'Jebel Ali': [200, 470], 'Dubai South – Azizi Venice': [214, 590],
  };
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const renderMap = turn => {
    const box = turn.node.querySelector('.map');
    box.replaceChildren();
    const svg = sv('svg', { viewBox: '0 0 1054 660', role: 'img', 'aria-label': 'Simplified map of Dubai with matching homes' });
    svg.append(
      sv('rect', { x: 0, y: 0, width: 1054, height: 660, fill: '#efe7de' }),
      sv('path', { d: 'M0 0 H1054 V0 L1054 0 L960 40 C880 70 800 110 700 160 C560 230 450 270 338 318 C240 360 120 420 0 470 Z', fill: '#dfe6ea' }),
      sv('path', { d: 'M560 214 C600 200 640 175 620 150 C600 128 560 150 548 170 C540 186 548 205 560 214 Z', fill: '#dfe6ea' }),
      sv('path', { d: 'M868 72 C890 120 880 170 930 210 C960 236 990 250 1054 262', fill: 'none', stroke: '#dfe6ea', 'stroke-width': 18, 'stroke-linecap': 'round' }),
      sv('path', { d: 'M140 600 C230 520 300 450 380 400 C520 330 660 290 760 262 C830 240 880 200 930 150', fill: 'none', stroke: '#b39b85', 'stroke-width': 2, 'stroke-dasharray': '6 6' }),
    );
    const lab = (x, y, t, cls) => { const n = sv('text', { x, y, class: cls }); n.textContent = t; return n; };
    svg.append(lab(150, 120, 'Arabian Gulf', 'map__sea'), lab(150, 618, 'Metro (indicative)', 'map__metro'));
    Object.entries(SPOTS).forEach(([name, [x, y]]) => svg.append(lab(x + 16, y + 30, name, 'map__area')));
    const pop = el('div', 'map__pop'); pop.hidden = true;
    const seen = {};
    const showPop = p => {
      pop.replaceChildren();
      const im = el('img'); im.src = p.img; im.alt = '';
      const t = el('div');
      t.append(el('p', 'home__area', p.area), el('p', 'map__name', p.name), el('p', 'home__facts', `From ${aed(p.from)} · ${bedsText(p.beds)} · ${p.metro} min to metro`));
      const v = el('button', 'link-cta link-cta--brown', 'Show in list'); v.type = 'button';
      v.addEventListener('click', () => { setView(turn, 'list'); const c = turn.node.querySelector(`.home[data-id="${p.id}"]`); c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); c.classList.add('is-flash'); setTimeout(() => c.classList.remove('is-flash'), 1400); });
      const d = el('button', 'link-cta link-cta--brown', 'See details'); d.type = 'button';
      d.addEventListener('click', () => openDetail(turn, p.id, 'overview'));
      const row = el('div', 'map__links'); row.append(d, v);
      t.append(row);
      pop.append(im, t); pop.hidden = false;
      svg.querySelectorAll('.map__pin').forEach(g => g.classList.toggle('is-on', g.dataset.id === p.id));
    };
    ranked(turn.list, turn.filters, turn.sort).forEach((p, i) => {
      const [bx, by] = SPOTS[p.area]; const k = seen[p.area] = (seen[p.area] || 0) + 1;
      const x = bx + (k - 1) * 30, y = by - (k - 1) * 22;
      const g = sv('g', { class: 'map__pin', tabindex: 0, role: 'button', 'aria-label': `${p.name}, from ${aed(p.from)}` });
      g.dataset.id = p.id;
      g.append(sv('circle', { cx: x, cy: y, r: 22, class: 'map__halo' }), sv('circle', { cx: x, cy: y, r: 9, class: 'map__dot' }));
      const tag = sv('g', { class: 'map__tag' });
      const txt = `${i === 0 && turn.sort === 'best' ? '★ ' : ''}${aed(p.from).replace('AED ', '')}`;
      const w = 12 + txt.length * 8.5;
      tag.append(sv('rect', { x: x - w / 2, y: y - 50, width: w, height: 26, rx: 3 }));
      const tt = sv('text', { x, y: y - 32, 'text-anchor': 'middle' }); tt.textContent = txt; tag.append(tt);
      g.append(tag);
      g.addEventListener('click', () => showPop(p));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPop(p); } });
      svg.append(g);
    });
    box.append(svg, pop, el('p', 'map__note', 'Simplified map, not to scale. Locations are approximate.'));
    const firstP = ranked(turn.list, turn.filters, turn.sort)[0];
    if (firstP) showPop(firstP);
  };
  function setView(turn, v) {
    if (!turn.list) return;
    turn.view = v;
    turn.node.querySelectorAll('.view__opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
    turn.node.querySelector('.grid').hidden = v !== 'list';
    const m = turn.node.querySelector('.map'), x = turn.node.querySelector('.extra');
    m.hidden = v !== 'map';
    x.hidden = !(v === 'plans' || v === 'invest');
    if (v === 'map') renderMap(turn);
    if (v === 'plans') renderPlans(turn);
    if (v === 'invest') renderInvest(turn);
  }

  /* ---------- shared bits for the guide views ---------- */
  const backBar = (turn, title, sub) => {
    const h = el('div', 'extra__head');
    const back = el('button', 'extra__back', '← Back to homes'); back.type = 'button';
    back.addEventListener('click', () => setView(turn, 'list'));
    const t = el('div');
    t.append(el('h3', 'extra__title grad-text grad-cat', title), el('p', 'extra__sub', sub));
    h.append(t, back);
    return h;
  };
  const homePicker = (turn, onPick, current) => {
    const wrap = el('div', 'picker');
    const homes = ranked(turn.list, turn.filters, turn.sort);
    homes.forEach(p => {
      const b = el('button', 'picker__opt'); b.type = 'button';
      const im = el('img'); im.src = p.img; im.alt = '';
      const t = el('span'); t.append(el('b', null, p.name), el('small', null, `From ${aed(p.from)} · ${p.handover === 'Ready' ? 'Ready' : p.handover}`));
      b.append(im, t);
      b.setAttribute('aria-pressed', String(p.id === current));
      b.addEventListener('click', () => onPick(p.id));
      wrap.append(b);
    });
    return wrap;
  };

  /* ---------- payment plans (sample plans; real plans vary by project and unit) ---------- */

  const renderPlans = turn => {
    const box = turn.node.querySelector('.extra');
    const st = turn.plan = turn.plan || {};
    const homes = ranked(turn.list, turn.filters, turn.sort);
    if (!st.id || !homes.find(h => h.id === st.id)) st.id = homes[0].id;
    const p = byId[st.id];
    const options = plansFor(p);
    st.idx = Math.min(st.idx || 0, options.length - 1);
    st.price = st.priceFor === p.id ? st.price : p.from; st.priceFor = p.id;
    const plan = options[st.idx];

    box.replaceChildren(backBar(turn, 'Payment plans', 'Pick a home and a plan to see what you’d pay, and when.'));
    box.append(homePicker(turn, id => { st.id = id; st.idx = 0; renderPlans(turn); }, st.id));

    const body = el('div', 'plan');
    const left = el('div', 'plan__controls');
    const tabs = el('div', 'plan__tabs');
    options.forEach((o, i) => {
      const b = el('button', 'plan__tab', o.name); b.type = 'button';
      b.setAttribute('aria-pressed', String(i === st.idx));
      b.addEventListener('click', () => { st.idx = i; renderPlans(turn); });
      tabs.append(b);
    });
    left.append(el('p', 'extra__label', 'Plan'), tabs, el('p', 'plan__note', plan.note));
    const priceLab = el('label', 'plan__price');
    priceLab.append(el('span', 'extra__label', 'Unit price'));
    const inp = el('input'); inp.type = 'number'; inp.min = String(p.from); inp.step = '10000'; inp.value = String(st.price);
    inp.addEventListener('change', () => { st.price = Math.max(p.from, +inp.value || p.from); renderPlans(turn); });
    priceLab.append(inp, el('small', null, `Starts at ${full(p.from)} for ${p.name}`));
    left.append(priceLab);

    const right = el('div', 'plan__out');
    const bar = el('div', 'plan__bar');
    plan.steps.forEach(([label, pct], i) => {
      const seg = el('span', `plan__seg s${i}`); seg.style.flexBasis = `${pct}%`;
      seg.title = `${label}: ${pct}%`;
      seg.append(el('b', null, `${pct}%`));
      if (pct >= 15) seg.append(el('small', null, label));
      bar.append(seg);
    });
    right.append(bar);
    const tbl = el('table', 'plan__table');
    const tb = el('tbody');
    const fee = st.price * DLD;
    plan.steps.forEach(([label, pct, when], i) => {
      const tr = el('tr');
      tr.append(el('td', 'plan__when', when), el('td', null, label), el('td', 'plan__pct', `${pct}%`), el('td', 'plan__amt', full(st.price * pct / 100)));
      tb.append(tr);
      if (i === 0) {
        const f = el('tr', 'plan__fee');
        f.append(el('td', 'plan__when', when), el('td', null, 'Dubai Land Department fee'), el('td', 'plan__pct', '4%'), el('td', 'plan__amt', full(fee)));
        tb.append(f);
      }
    });
    const tot = el('tr', 'plan__total');
    tot.append(el('td'), el('td', null, 'Total including DLD fee'), el('td'), el('td', 'plan__amt', full(st.price + fee)));
    tb.append(tot);
    tbl.append(tb);
    const first = st.price * plan.steps[0][1] / 100 + fee;
    right.append(el('p', 'plan__headline', `To secure ${p.name}, you’d pay about ${full(first)} upfront, including the 4% DLD fee.`), tbl);
    body.append(left, right);
    box.append(body, el('p', 'extra__fine', 'Sample plans for this prototype — actual plans vary by project and unit. The 4% Dubai Land Department transfer fee is usually paid by the buyer. Agency, trustee and admin fees are not included.'));
  };

  /* ---------- investor guide ---------- */
  const GOLDEN = 2000000;
  const renderInvest = turn => {
    const box = turn.node.querySelector('.extra');
    const st = turn.inv = turn.inv || { yieldPct: 7 };
    const homes = ranked(turn.list, turn.filters, turn.sort);
    if (!st.id || !homes.find(h => h.id === st.id)) st.id = homes[0].id;
    const p = byId[st.id];
    const offPlan = homes.filter(h => h.handover !== 'Ready'), ready = homes.filter(h => h.handover === 'Ready');
    const golden = homes.filter(h => h.from >= GOLDEN);

    box.replaceChildren(backBar(turn, 'Investor guide', 'The main ways to invest in Dubai property, and how the homes in your results fit each one.'));

    const ways = el('div', 'ways');
    const way = (n, title, text, fit, fitHomes) => {
      const c = el('article', 'way');
      c.append(el('span', 'way__n', n), el('h4', 'way__title', title), el('p', 'way__text', text));
      const f = el('p', 'way__fit');
      f.append(el('span', 'extra__label', 'In your results'));
      f.append(el('span', null, fitHomes.length ? fitHomes.map(h => h.name).join(', ') : fit));
      c.append(f);
      return c;
    };
    ways.append(
      way('01', 'Buy off-plan for growth', 'Pay in stages while the building goes up, so less cash is tied up early. The value can rise before handover — but there’s no rent until you get the keys, and timelines can move.', 'None of these homes are off-plan', offPlan),
      way('02', 'Buy ready and rent it out', 'Earn rent from the start. Dubai apartments have recently averaged close to 7% gross yield a year; smaller units in busy areas tend to yield more.', 'None of these homes are ready yet', ready),
      way('03', 'Holiday-home rental', 'Short stays can earn more than a yearly lease in tourist areas, but income is seasonal and you need a holiday-home permit and someone to manage guests.', 'Best suited to ready homes near the water or metro', ready.filter(h => h.waterfront || h.metro <= 6)),
      way('04', 'Residency through property', 'Property worth AED 2M or more can qualify for the 10-year Golden Visa — ready or off-plan, even with a mortgage. A completed home you own alone, at any value, can qualify for the 2-year investor visa.', 'None start at AED 2M — combining properties can count towards it', golden),
    );
    box.append(ways);

    // rental return estimator
    const est = el('div', 'est');
    const left = el('div');
    left.append(el('p', 'extra__label', 'Choose a home'));
    left.append(homePicker(turn, id => { st.id = id; renderInvest(turn); }, st.id));

    const out = el('div', 'est__out');
    const big = (label, val, small) => { const d = el('div', 'est__fig'); d.append(el('span', 'extra__label', label), el('b', null, val)); if (small) d.append(el('small', null, small)); return d; };
    out.append(
      big('Total Purchase Cost', full(p.from * (1 + DLD)), `${full(p.from)} + 4% registration fee`),
      big('Expected Rental Return', `≈ ${st.yieldPct}% a year`, 'Recent Dubai apartment average, before costs'),
    );
    if (p.handover !== 'Ready') out.append(el('p', 'est__warn', `${p.name} hands over in ${p.handover} — rent starts after that.`));
    est.append(left, out);
    box.append(est);

    const src = el('p', 'extra__fine');
    src.append('Estimates only, not financial advice. Rental figures are before service charges, maintenance and empty months. Visa rules from 2026 guidance — confirm with an advisor. Sources: ');
    [['Property Finder — Golden Visa', 'https://help.propertyfinder.ae/hc/en-us/articles/37816365548946-How-to-get-a-UAE-Golden-Visa-through-Dubai-property'],
     ['Bayut — buying costs', 'https://www.bayut.com/mybayut/cost-buying-property-dubai/'],
     ['Engel & Völkers — rental yields', 'https://www.engelvoelkers.com/ae/en/resources/rental-yield-dubai']].forEach(([t, u], i) => {
      const a = el('a', null, t); a.href = u; a.target = '_blank'; a.rel = 'noopener';
      src.append(a, i < 2 ? ' · ' : '.');
    });
    box.append(src);
  };

  const dockChips = document.getElementById('dockChips');
  /* a suggestion fills the box so it can be edited; Enter or the button then runs it */
  function pickChip(btn, t) {
    askInput.value = t;
    askInput.focus();
    askInput.setSelectionRange(t.length, t.length);
    dockChips.querySelectorAll('.dock__chip').forEach(c => c.setAttribute('aria-pressed', String(c === btn)));
  }
  function updateDockChips(turn) {
    const row = label => { const r = el('div', 'dock__row'); r.append(el('span', 'dock__label', label)); return r; };
    const chip = (r, t) => {
      const b = el('button', 'dock__chip', t); b.type = 'button';
      b.addEventListener('click', () => { pickChip(b, t); askGo.textContent = window.AZAsk && window.AZAsk.kind(t) !== 'search' ? 'Ask' : 'Refine'; });
      r.append(b);
    };
    const tryRow = row('Try');
    followUps(turn.filters).forEach(t => chip(tryRow, t));
    dockChips.replaceChildren(tryRow);
    // questions about the home this conversation is on (or the best match)
    const id = (typeof lastTopic !== 'undefined' && lastTopic && lastTopic.project) || (turn.list && turn.list[0] && turn.list[0].id);
    const p = id && byId[id];
    if (p) {
      const askRow = row('Ask');
      const qs = [`Can I get a Golden Visa with ${p.name}?`, `Explain the payment plan for ${p.name}`, `How many units are left at ${p.name}?`,
        `What rent could I earn at ${p.name}?`, 'Talk to an advisor'];
      if (window.AZWish && window.AZWish.list().length >= 2) qs.splice(4, 0, 'Help me choose between my saved homes');
      qs.forEach(t => chip(askRow, t));
      dockChips.append(askRow);
    }
    dockChips.hidden = false;
  }

  const renderFollow = turn => {
    const box = turn.node.querySelector('.follow');
    box.replaceChildren(el('p', 'follow__label', 'Would you like to:'));
    const opts = el('div', 'next');
    const row = (label, sub, tag = 'button') => {
      const n = el(tag, 'next__opt');
      if (tag === 'button') n.type = 'button';
      n.append(el('span', 'next__text', label));
      if (sub) n.append(el('span', 'next__sub', sub));
      n.append(el('span', 'next__arrow', '→'));
      return n;
    };
    const map = row('Explore on map', 'See where these homes are');
    map.addEventListener('click', () => { setView(turn, 'map'); turn.node.querySelector('.turn__main').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    updateDockChips(turn);
    const plans = row('Payment plans', 'See what you’d pay, and when');
    plans.addEventListener('click', () => { setView(turn, 'plans'); turn.node.querySelector('.turn__main').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    const invest = row('Investor guide', 'Ways to invest, rental returns and visas');
    invest.addEventListener('click', () => { setView(turn, 'invest'); turn.node.querySelector('.turn__main').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    const book = row('Book a consultation', 'Talk to an Azizi advisor', 'a');
    book.href = BOOK_URL; book.target = '_blank'; book.rel = 'noopener';
    opts.append(map, plans, invest, book);
    box.append(opts);
  };

  /* answer area for a turn: typed answer, empty state or clarify question */
  const renderResult = async (turn, animate) => {
    const f = turn.filters;
    if (detail.open && detail.turn === turn && !(meaningful(f) && match(f).some(p => p.id === detail.id))) closeDetail(`${byId[detail.id].name} no longer matches your search`);
    const ans = turn.node.querySelector('.answer-slot');
    const homes = turn.node.querySelector('.homes');
    const follow = turn.node.querySelector('.follow');
    ans.replaceChildren(); homes.replaceChildren(); follow.replaceChildren(); dockChips.hidden = true;

    if (!meaningful(f)) {                      // clarify
      const c = el('div', 'clarify rise');
      c.append(el('p', 'clarify__q', 'Happy to help. To narrow it down — what matters most to you first?'));
      const opts = el('div', 'clarify__opts');
      ['Budget under AED 1M', 'Budget under AED 1.5M', '2 bedrooms', 'Near the metro', 'Ready to move', 'Good for families']
        .forEach(t => { const b = el('button', 'pill', t); b.type = 'button'; b.addEventListener('click', () => ask(t)); opts.append(b); });
      c.append(opts); homes.append(c);
      return;
    }

    const list = match(f);
    if (!list.length) {                        // nothing matches: suggest what to loosen
      const c = el('div', 'clarify rise');
      c.append(el('p', 'clarify__q', 'Nothing in the current list matches all of that. Here’s what would open things up:'));
      const opts = el('div', 'clarify__opts');
      const keys = ORDER.filter(k => f[k] != null && k !== 'city');
      keys.forEach(k => {
        const g = { ...f }; delete g[k];
        const n = match(g).length;
        if (!n) return;
        const b = el('button', 'pill', `Drop “${LABEL[k](f)}” → ${n} home${n > 1 ? 's' : ''}`); b.type = 'button';
        b.addEventListener('click', () => { turn.filters = g; renderTags(turn, `Updated — removed “${LABEL[k](f)}”`); softUpdate(turn); });
        opts.append(b);
      });
      if (f.maxPrice) {
        const g = { ...f }; delete g.maxPrice;
        const cheaper = match(g).sort((a, b) => priceFor(a, f.beds) - priceFor(b, f.beds))[0];
        if (cheaper) {
          const b = el('button', 'pill pill--strong', `Raise budget to ${aed(Math.ceil(priceFor(cheaper, f.beds) / 1e5) * 1e5)}`); b.type = 'button';
          b.addEventListener('click', () => { turn.filters = { ...f, maxPrice: Math.ceil(priceFor(cheaper, f.beds) / 1e5) * 1e5 }; renderTags(turn, 'Updated budget'); softUpdate(turn); });
          opts.prepend(b);
        }
      }
      if (!opts.children.length) opts.append(Object.assign(el('button', 'pill', 'Start a new search'), { type: 'button', onclick: () => { startOver(); askInput.focus(); } }));
      c.append(opts); homes.append(c);
      return;
    }

    const wrap = el('div', 'answer fadein');
    const text = el('p', 'answer__text');
    const side = el('details', 'answer__why');
    side.append(el('summary', 'answer__whylabel', 'How I read this'));
    wrap.append(text, side); ans.append(wrap);

    compose(f, ranked(list, f, 'best')).forEach(s => text.append(typeof s === 'string' ? s : projLink(s.p)));

    const ul = el('ul');
    why(f).forEach(t => ul.append(el('li', null, t)));
    side.append(ul);

    renderHomes(turn, list);
    renderFollow(turn);
  };

  /* placeholders while results load */
  function showSkeleton(turn) {
    const ans = turn.node.querySelector('.answer-slot');
    const lines = el('div', 'answer sk-wrap');
    [100, 94, 97, 62].forEach(w => { const l = el('span', 'sk sk--line'); l.style.width = `${w}%`; lines.append(l); });
    ans.replaceChildren(lines);
    const homes = turn.node.querySelector('.homes');
    const bar = el('div', 'homes__bar'); const c = el('span', 'sk sk--count'); bar.append(c);
    const grid = el('div', 'grid');
    for (let i = 0; i < 3; i++) {
      const card = el('div', 'home sk-card');
      card.append(el('span', 'sk sk--media'), el('span', 'sk sk--line sk--short'), el('span', 'sk sk--line sk--title'), el('span', 'sk sk--line sk--mid'));
      grid.append(card);
    }
    homes.replaceChildren(bar, grid);
  }
  /* crossfade: dim, swap the content, fade back in */
  async function softUpdate(turn) {
    if (reduce) { renderResult(turn, false); return; }
    turn.node.classList.add('is-updating');
    await sleep(240);
    await renderResult(turn, false);
    requestAnimationFrame(() => turn.node.classList.remove('is-updating'));
  }

  const newTurn = async (q, filters, isFollow, opt = {}) => {
    const node = el('section', `turn${isFollow ? ' turn--follow' : ''}`);
    const qrow = el('div', 'turn__qrow rise');
    const h = el(isFollow ? 'h2' : 'h1', 'turn__q grad-text grad-brown', isFollow ? q : `“${q}”`);
    qrow.append(h);
    if (!isFollow) {
      const edit = el('button', 'link-cta link-cta--brown turn__edit', 'Edit question'); edit.type = 'button';
      edit.addEventListener('click', () => { setNew(true); askInput.value = q; askInput.focus(); askInput.select(); });
      qrow.append(edit);
    }
    const aside = el('aside', 'turn__side');
    const main = el('div', 'turn__main');
    aside.append(qrow, el('div', 'understood rise'), el('div', 'answer-slot'), el('div', 'follow'));
    main.append(el('div', 'homes'));
    node.append(aside, main);
    thread.append(node);
    const turn = { filters, node, sort: 'best' };
    turns.push(turn);
    renderTags(turn, isFollow ? 'Carried over from your earlier question' : '');
    if (isFollow && !opt.replay) node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

    // quiet placeholders the same size as the real results, so nothing jumps when they arrive
    if (!reduce && !opt.replay) { showSkeleton(turn); await sleep(750); }
    await renderResult(turn, !opt.replay);
    if (window.AZAsk) {
      window.AZAsk.remember({ role: 'user', text: q, kind: 'search' });
      const l = turn.list || [];
      window.AZAsk.remember({ role: 'ai', text: l.length ? `Found ${l.length} ${l.length === 1 ? 'home' : 'homes'}: ${l.slice(0, 3).map(p => p.name).join(', ')}.` : 'No homes matched.', homes: l.slice(0, 3).map(p => p.id), q });
    }
  };

  /* a question that isn't a search: answered in the same conversation, under the results */
  let lastTopic = null;
  const contextFor = q => {
    const named = window.AZAsk.findProject(q);
    const lastBeds = turns.at(-1) && turns.at(-1).filters ? turns.at(-1).filters.beds : null;
    const unitIn = p => (lastBeds != null ? Math.max(0, unitsFor(p).findIndex(u => u.beds === lastBeds)) : 0);
    if (named) return { project: named.id, unit: unitIn(named) };
    if (detail.open && detail.id) return { project: detail.id, unit: detail.unit };
    if (lastTopic) return lastTopic;                 // the home this conversation is already about
    const last = turns.at(-1);
    const top = last && last.list && last.list[0];
    if (!top) return {};
    const b = last.filters && last.filters.beds;
    return { project: top.id, unit: b != null ? Math.max(0, unitsFor(top).findIndex(u => u.beds === b)) : 0 };
  };
  const answerTurn = async (q, opt = {}) => {
    const node = el('section', 'turn turn--answer');
    const aside = el('aside', 'turn__side');
    const qrow = el('div', 'turn__qrow rise');
    qrow.append(el('p', 'turn__who', 'You asked'), el('h2', 'turn__q grad-text grad-brown', q));
    aside.append(qrow);
    const main = el('div', 'turn__main');
    const slot = el('div', 'turn__reply');
    const who = el('p', 'turn__who turn__who--ai'); who.innerHTML = '<img src="assets/ai-icon.svg" alt="" aria-hidden="true">Azizi AI';
    main.append(who, slot);
    node.append(aside, main);
    thread.append(node);
    if (!opt.replay) node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (!reduce && !opt.replay) {
      const lines = el('div', 'answer sk-wrap');
      [96, 100, 72].forEach(w => { const l = el('span', 'sk sk--line'); l.style.width = `${w}%`; lines.append(l); });
      slot.append(lines);
      await sleep(650);
    }
    const ctx = opt.ctx || contextFor(q);
    const r = window.AZAsk.reply(q, ctx);
    if (r.project) lastTopic = { project: r.project, unit: r.project === ctx.project ? ctx.unit || 0 : 0 };
    if (turns.at(-1) && turns.at(-1).list && !replaceNext) updateDockChips(turns.at(-1));
    slot.replaceChildren(r.node);
    slot.classList.add('rise');
    window.AZAsk.remember({ role: 'user', text: q, kind: r.kind, ctx });
    window.AZAsk.remember({ role: 'ai', text: r.summary });
  };

  const askGo = document.getElementById('askGo');
  const NEW_QUESTIONS = [
    'Which community suits a family with school-age children?',
    'Show ready to move apartments in Dubai',
    'Find me a 2 bedroom near the metro under AED 1.5M',
    'A waterfront villa handed over in 2028',
    'Best homes under AED 1M',
    'Which homes qualify for the Golden Visa?',
    'How do payment plans work?',
  ];
  const showNewQuestions = () => {
    dockChips.replaceChildren(el('span', 'dock__label', 'Try asking'));
    NEW_QUESTIONS.forEach(t => {
      const b = el('button', 'dock__chip', t); b.type = 'button';
      b.addEventListener('click', () => pickChip(b, t));
      dockChips.append(b);
    });
    dockChips.hidden = false;
  };
  function setNew(on) {
    if (on) showNewQuestions();
    else if (replaceNext && turns.at(-1) && turns.at(-1).list) updateDockChips(turns.at(-1));
    replaceNext = on;
    askGo.textContent = on ? 'Ask AI' : 'Refine';
    askInput.placeholder = on ? 'Ask a new question' : 'Refine these results, or ask anything';
  }

  /* refine the current results in place (no new conversation step) */
  const refine = async (turn, q, opt = {}) => {
    const add = parse(q);
    const before = JSON.stringify(turn.filters);
    turn.filters = add.project ? { project: add.project } : merge(turn.filters, add);
    turn.refinements = [...(turn.refinements || []), q];
    if (window.AZAsk) window.AZAsk.remember({ role: 'user', text: q, kind: 'refine' });
    const changed = JSON.stringify(turn.filters) !== before;
    renderTags(turn, changed ? `Refined: ${turn.refinements.map(r => `“${r}”`).join(' · ')}` : `Couldn’t find anything to change in “${q}” — try a budget, size, area or “ready to move”.`);
    if (!changed) return;
    if (!opt.replay && turn.node.getBoundingClientRect().top < 0) turn.node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    await softUpdate(turn);
  };

  const startOver = () => { if (window.AZAsk) window.AZAsk.reset(); thread.replaceChildren(); turns = []; replaceNext = false; lastTopic = null; askInput.value = ''; askInput.placeholder = 'Refine these results, or ask anything'; };

  const ask = q => {
    q = q.trim(); if (!q) return;
    const last = turns.at(-1);
    const k = window.AZAsk ? window.AZAsk.kind(q) : 'search';
    if (k !== 'search' && !replaceNext) {
      answerTurn(q);
    } else if (replaceNext || !last) {
      if (replaceNext) { startOver(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
      if (k !== 'search') answerTurn(q); else newTurn(q, parse(q), false);
    } else {
      refine(last, q);
    }
    askInput.value = '';
    setNew(false);
  };

  askForm.addEventListener('submit', e => { e.preventDefault(); ask(askInput.value); askForm.classList.remove('is-open'); });
  /* suggestions only show once the bar is clicked */
  askInput.addEventListener('focus', () => askForm.classList.add('is-open'));
  askInput.addEventListener('input', () => {
    dockChips.querySelectorAll('.dock__chip[aria-pressed]').forEach(c => c.removeAttribute('aria-pressed'));
    if (!replaceNext && window.AZAsk) askGo.textContent = askInput.value.trim() && window.AZAsk.kind(askInput.value) !== 'search' ? 'Ask' : 'Refine';
  });
  askInput.addEventListener('keydown', e => { if (e.key === 'Escape') { askForm.classList.remove('is-open'); askInput.blur(); } });
  document.addEventListener('pointerdown', e => { if (!askForm.contains(e.target)) askForm.classList.remove('is-open'); });
  document.getElementById('askNew').addEventListener('click', () => {
    setNew(true); askInput.value = ''; askInput.focus(); askForm.classList.add('is-open');
  });
  document.querySelector('.nav__action[href="#ask"]').addEventListener('click', e => { e.preventDefault(); askInput.focus(); });

  /* reserve room for the bottom bar so it never sits on top of content */
  const dockEl = document.getElementById('dock');
  const setDockH = () => !document.getElementById('ask').classList.contains('is-open') && root.style.setProperty('--dock-h', `${Math.ceil(dockEl.getBoundingClientRect().height / (parseFloat(getComputedStyle(root).getPropertyValue('--zoom')) || 1))}px`);
  const dockRO = new ResizeObserver(setDockH); dockRO.observe(dockEl); setDockH();


  /* ---------- home detail panel: overview, payment plan, investment for one home ---------- */
  const currentTurnOf = node => turns.find(t => t.node.contains(node));
  /* open the full project page; the choice travels in window.name (works in sandboxed frames) and sessionStorage */
  function goProject(id, unit) {
    const last = turns.at(-1);
    const back = last ? (last.node.querySelector('.turn__q') || {}).textContent || '' : '';
    const data = { aziziProject: id, unit: unit || 0, back: back.replace(/^“|”$/g, '') };
    try { window.name = JSON.stringify(data); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem('azizi.project', JSON.stringify(data)); } catch (e) { /* storage blocked */ }
    window.location.href = 'project.html';
  }
  const detail = { open: false };
  const dp = document.getElementById('detail');
  const dpDim = document.getElementById('detailDim');
  const dpToast = document.getElementById('detailToast');
  let lastFocus = null;

  function openDetail(turn, id, tab) {
    if (!turn) return;
    if (!detail.open) lastFocus = document.activeElement;
    const p = byId[id];
    const units = unitsFor(p);
    const wantBeds = turn.filters.beds;
    const ui = wantBeds != null ? Math.max(0, units.findIndex(u => u.beds === wantBeds)) : 0;
    Object.assign(detail, { open: true, turn, id, tab: tab || 'overview', unit: ui, plan: 0, yieldPct: detail.yieldPct || 7 });
    renderDetail();
    dp.hidden = false; dpDim.hidden = false;
    requestAnimationFrame(() => { dp.classList.add('is-open'); dpDim.classList.add('is-open'); });
    document.body.classList.add('has-detail');
    dp.querySelector('.hp__close').focus({ preventScroll: true });
  }
  function closeDetail(note) {
    if (!detail.open) return;
    detail.open = false;
    dp.classList.remove('is-open'); dpDim.classList.remove('is-open');
    document.body.classList.remove('has-detail');
    setTimeout(() => { if (!detail.open) { dp.hidden = true; dpDim.hidden = true; } }, 350);
    if (note) { dpToast.textContent = note; dpToast.hidden = false; setTimeout(() => { dpToast.hidden = true; }, 3200); }
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  const stepDetail = dir => {
    const list = ranked(detail.turn.list, detail.turn.filters, detail.turn.sort);
    const i = list.findIndex(p => p.id === detail.id);
    const next = list[(i + dir + list.length) % list.length];
    openDetail(detail.turn, next.id, detail.tab);
  };

  function renderDetail() {
    const turn = detail.turn, p = byId[detail.id];
    const list = ranked(turn.list, turn.filters, turn.sort);
    const idx = list.findIndex(x => x.id === p.id);
    const units = unitsFor(p);
    const u = units[Math.min(detail.unit, units.length - 1)];
    dp.replaceChildren();
    dp.dataset.id = p.id; dp.dataset.unit = String(units.indexOf(u)); // read by the wishlist

    // header
    const head = el('div', 'hp__media');
    const im = el('img'); im.src = p.img; im.alt = p.name; head.append(im);
    const top = el('div', 'hp__top');
    const nav = el('div', 'hp__nav');
    const prev = el('button', 'hp__circ', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Previous home');
    const next = el('button', 'hp__circ', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Next home');
    prev.addEventListener('click', () => stepDetail(-1)); next.addEventListener('click', () => stepDetail(1));
    prev.disabled = next.disabled = list.length < 2;
    nav.append(prev, next, el('span', null, `${idx + 1} of ${list.length} home${list.length > 1 ? 's' : ''}`));
    const close = el('button', 'hp__circ hp__close', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', () => closeDetail());
    top.append(nav, close);
    const title = el('div', 'hp__title');
    title.append(el('p', null, p.area), el('h3', null, p.name),
      el('small', null, `From ${aed(p.from)} · ${bedsText(p.beds)} · ${p.handover === 'Ready' ? 'Ready to move' : `Handover ${p.handover}`} · ${p.metro} min to metro`));
    head.append(top, title);
    if (!p.real) head.append(el('span', 'hp__badge', 'Sample listing'));
    dp.append(head);

    // tabs
    const tabs = el('div', 'hp__tabs'); tabs.setAttribute('role', 'tablist');
    [['overview', 'Overview'], ['plan', 'Payment plan'], ['invest', 'Investment Opportunities']].forEach(([k, t]) => {
      const b = el('button', 'hp__tab', t); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(detail.tab === k));
      b.addEventListener('click', () => { detail.tab = k; renderDetail(); });
      tabs.append(b);
    });
    dp.append(tabs);

    const body = el('div', 'hp__body');
    const S = window.AZ.sections, redraw = () => renderDetail();
    if (detail.tab === 'overview') {
      body.append(...S.overview(p, reasons(p, turn.filters)));
    }
    if (detail.tab === 'plan') body.append(...S.plan(p, detail, redraw));
    if (detail.tab === 'invest') body.append(...S.invest(p, detail, redraw, null));
    dp.append(body);

    // footer
    const foot = el('div', 'hp__foot');
    const view = el('button', 'hp__link', 'View full details →'); view.type = 'button';
    view.addEventListener('click', () => goProject(p.id, detail.unit));
    const reg = el('button', 'hp__btn hp__btn--solid', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => window.AZ.registerInterest(p, detail.unit));
    foot.append(view, reg);
    dp.append(foot);
  }
  dpDim.addEventListener('click', () => closeDetail());
  document.addEventListener('keydown', e => {
    if (!detail.open || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDetail(); }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest('input, select, textarea')) { e.preventDefault(); stepDetail(e.key === 'ArrowRight' ? 1 : -1); }
  });

  const MAX_CMP = 3;   // compare up to three homes; a fourth gets a polite message
  const compareFull = () => window.AZCompareFull ? window.AZCompareFull() : alert('Sorry, you can compare up to 3 homes at a time. Remove one to add another.');
  /* ---------- compare ---------- */
  const tray = document.getElementById('compare');
  const trayItems = document.getElementById('compareItems');
  const goBtn = document.getElementById('compareGo');
  const dialog = document.getElementById('cmpDialog');
  function togglePick(id) {
    const i = picked.indexOf(id);
    if (i >= 0) picked.splice(i, 1);
    else { if (picked.length >= MAX_CMP) { compareFull(); return; } picked.push(id); }
    document.querySelectorAll('.home').forEach(c => c.querySelector('.home__pick').setAttribute('aria-pressed', String(picked.includes(c.dataset.id))));
    trayItems.replaceChildren(...picked.map(x => el('span', null, byId[x].name)));
    if (picked.length < 2) trayItems.append(el('em', null, picked.length ? 'Pick one more to compare' : ''));
    tray.hidden = !picked.length;
    goBtn.disabled = picked.length < 2;
  }
  document.getElementById('compareClear').addEventListener('click', () => { [...picked].forEach(togglePick); });
  goBtn.addEventListener('click', () => {
    const ps = picked.map(x => byId[x]);
    const t = el('table'), head = el('thead'), hr = el('tr');
    hr.append(el('th'));
    ps.forEach(p => { const th = el('th'); const im = el('img'); im.src = p.img; im.alt = ''; th.append(im, p.name); hr.append(th); });
    head.append(hr); t.append(head);
    const body = el('tbody');
    const rows = [
      ['From', p => aed(p.from), 'min', p => p.from],
      ['Bedrooms', p => bedsText(p.beds)],
      ['Handover', p => p.handover],
      ['Metro', p => `${p.metro} min`, 'min', p => p.metro],
      ['Area', p => p.area],
      ['Waterfront', p => p.waterfront ? 'Yes' : '—'],
      ['Schools nearby', p => p.family ? 'Within 10 min' : '—'],
      ['Pool', p => p.pool ? 'Yes' : '—'],
    ];
    rows.forEach(([label, fmt, best, val]) => {
      const tr = el('tr'); tr.append(el('th', null, label));
      const bestVal = best ? Math.min(...ps.map(val)) : null;
      ps.forEach(p => tr.append(el('td', best && val(p) === bestVal ? 'is-best' : null, fmt(p))));
      body.append(tr);
    });
    t.append(body);
    document.getElementById('cmpBody').replaceChildren(t, el('p', 'homes__sample', 'Sample data for this prototype.'));
    dialog.showModal();
  });
  document.getElementById('cmpClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  /* ---------- advisor ---------- */
  const status = document.getElementById('advisorStatus');
  document.querySelectorAll('[data-advisor]').forEach(b => b.addEventListener('click', () => {
    const what = { call: 'an advisor call', whatsapp: 'a WhatsApp chat', viewing: 'a viewing request' }[b.dataset.advisor];
    status.textContent = `This would start ${what} with your search attached. Not connected in this prototype.`;
  }));

  /* ---------- start with the question asked on the home page ---------- */
  let first = '', fresh = false;
  try { const w = JSON.parse(window.name || '{}'); if (w && w.aziziAsk) { first = w.aziziAsk; fresh = !!w.aziziNew; } } catch (e) { /* not ours */ }
  if (!first) { try { first = sessionStorage.getItem('azizi.ask') || ''; } catch (e) { /* storage unavailable */ } }
  try { const w = JSON.parse(window.name || '{}'); delete w.aziziAsk; delete w.aziziNew; window.name = JSON.stringify(w); } catch (e) { try { window.name = ''; } catch (x) { /* ignore */ } }
  window.AZResults = { search: q => { setNew(true); ask(q); } };

  /* the results page is the full view of the Ask Azizi conversation: redraw it from the shared memory */
  const replay = async entries => {
    window.AZAsk.mute(true);
    try {
      for (const m of entries) {
        if (m.role !== 'user') continue;
        const k = m.kind || window.AZAsk.kind(m.text);
        if (k === 'answer' || k === 'person') await answerTurn(m.text, { replay: true, ctx: m.ctx });
        else if (k === 'refine' && turns.at(-1)) await refine(turns.at(-1), m.text, { replay: true });
        else await newTurn(m.text, parse(m.text), turns.length > 0, { replay: true });
      }
    } finally { window.AZAsk.mute(false); }
  };
  (async () => {
    const stored = window.AZAsk ? window.AZAsk.log() : [];
    const asked = stored.filter(m => m.role === 'user');
    if (fresh && first) { if (window.AZAsk) window.AZAsk.reset(); ask(first); return; }
    if (asked.length) {
      await replay(stored);
      setNew(false);
      if (first && !asked.some(m => m.text === first)) ask(first);
      else { const lastNode = thread.lastElementChild; if (lastNode && asked.length > 1) lastNode.scrollIntoView({ block: 'start' }); }
      return;
    }
    ask(first || 'Find me a 2 bedroom near the metro under. AED 1.5M');
  })();
}
