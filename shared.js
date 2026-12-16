/* Shared data and building blocks for the results page (ai.html) and the project page (project.html).
   Project data: the four projects of the Figma review set (634:9021). */
window.AZ = (() => {
  /* v1.43.0: the four projects of the Figma review set (634:9021): name, community, price, property type, photo and
     "Just launched" as the design gives them. Only Azizi Venice has full details there (its project page); what the
     design doesn't give for the others is null and reads "On request" — nothing is made up. */
  const PROJECTS = [
    { id: 'venice', name: 'Azizi Venice', area: 'Dubai South – Azizi Venice', from: 1960000, beds: [0, 3], type: 'Apartment', typeLabel: 'Studio – 3 BR apartments',
      handover: 'Q4 2027', metro: 12, waterfront: true, family: true, pool: true, img: 'assets/pj-venice.webp', real: true,
      status: 'New launch', launch: true, left: 46, size: [420, 1640], plan: '60/40',
      units: [[0, 1960000, 420, 14], [1, 2200000, 760, 15], [2, 2460000, 1160, 10], [3, 2750000, 1640, 6]] },
    { id: 'vista', name: 'Azizi Vista', area: 'Studio City', from: 1960000, beds: null, type: 'Villa', typeLabel: 'Villas and townhouses',
      img: 'assets/pj-vista.webp', real: true },
    { id: 'rose', name: 'Azizi Rose', area: 'Jebel Ali', from: 1960000, beds: [0, 1], type: 'Apartment', typeLabel: 'Studio & 1 Bedroom',
      img: 'assets/pj-rose.webp', real: true, status: 'New launch', launch: true, units: [[0, 1960000], [1, null]] },
    { id: 'leily', name: 'Azizi Leily', area: 'Al Jaddaf & DHCC', from: 1960000, beds: null, type: 'Villa', typeLabel: 'Villas and townhouses',
      img: 'assets/pj-leily.webp', real: true, status: 'New launch', launch: true },
  ];
  PROJECTS.forEach(p => Object.assign(p, Object.assign({ handover: null, metro: null, waterfront: null, family: null, pool: null,
    left: null, size: null, plan: null, status: null, emirate: 'Dubai', freehold: true, golf: false, park: false }, p)));
  /* the reference list of communities (the home page's Location section, plus the Burj Azizi landmark on Sheikh Zayed Road),
     used by every filter, search and map */
  const COMMUNITIES = ['Al Furjan', 'Um Fanain', 'Jebel Ali', 'Palm Jumeirah', 'Meydan – Riviera', 'Jumeirah Village Circle', 'Azizi Milan',
    'Studio City', 'Dubai South – Azizi Venice', 'Al Jaddaf & DHCC', 'Dubai Sports City', 'Dubai Islands', 'Sheikh Zayed Road'];
  const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const BOOK_URL = 'https://azizi-wireframe.netlify.app/book-visit.html';
  const DLD = 0.04;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ON = 'On request';
  const aed = n => n == null ? ON : n >= 1e6 ? `AED ${(+(n / 1e6).toFixed(2))}M` : `AED ${Math.round(n / 1e3)}K`;
  const full = n => n == null ? ON : `AED ${Math.round(n).toLocaleString('en-US')}`;
  const bedsText = b => !b ? ON : `${b[0] === 0 ? 'Studio' : b[0]}${b[1] > b[0] ? `–${b[1]}` : ''} BR`;
  const bedsFit = (p, n) => n != null && !!p.beds && n >= p.beds[0] && n <= p.beds[1];
  const hoText = p => p.handover === 'Ready' ? 'Ready to move' : p.handover ? `Handover ${p.handover}` : `Handover ${ON.toLowerCase()}`;
  const metroText = p => p.metro != null ? `${p.metro} min to metro` : `Metro time ${ON.toLowerCase()}`;
  const typeText = p => p.typeLabel || `${p.type}s`;

  /* unit types: as the design lists them (Azizi Venice); with no unit list, one line "from" the project's price */
  function unitsFor(p) {
    /* a unit with no price in the design counts from the project's starting price and reads "price on request" */
    if (p.units) return p.units.map(([b, price, size, left]) => ({ beds: b, label: b === 0 ? 'Studio' : `${b} BR`, price: price == null ? p.from : price,
      onReq: price == null, size: size || null, left: left == null ? null : left }));
    return [{ beds: null, label: p.typeLabel || `${p.type}s`, price: p.from, size: null, left: null }];
  }
  function priceFor(p, beds) {
    const u = beds == null ? null : unitsFor(p).find(x => x.beds === beds);
    return u ? u.price : p.from;
  }
  /* payment plans: Azizi Venice's from the design; none shown where the design gives none */
  const plansFor = p => !p.handover ? [] : p.handover === 'Ready'
    ? [{ name: 'Pay on transfer', note: 'Ready home — pay the balance when ownership transfers, in cash or with a mortgage.',
         steps: [['Deposit when you sign', 10, 'At signing'], ['Balance on transfer', 90, 'Within about 30 days']] }]
    : [{ name: '60 / 40', note: 'Pay 60% while it’s being built and 40% when you get the keys.',
         steps: [['Booking', 10, 'Today'], ['During construction', 50, `5 instalments until ${p.handover}`], ['On handover', 40, p.handover]] },
       { name: '50 / 50 with post-handover', note: 'Move in after paying 70%, then spread the rest over two years.',
         steps: [['Booking', 10, 'Today'], ['During construction', 40, `4 instalments until ${p.handover}`], ['On handover', 20, p.handover], ['After handover', 30, '24 monthly payments']] }];

  const lab = t => el('p', 'hp__lab', t);

  /* unit-type chips; state = { unit, plan, yieldPct }, redraw() re-renders the caller */
  const unitChips = (p, st, redraw) => {
    const units = unitsFor(p);
    const w = el('div'); w.append(lab('Unit type'));
    const c = el('div', 'hp__chips');
    units.forEach((x, i) => {
      const b = el('button', 'hp__chip'); b.type = 'button';
      b.append(x.label, el('small', null, x.onReq ? 'price on request' : `from ${aed(x.price)}`));
      b.setAttribute('aria-pressed', String(i === st.unit));
      b.addEventListener('click', () => { st.unit = i; redraw(); });
      c.append(b);
    });
    w.append(c); return w;
  };
  const unitOf = (p, st) => { const u = unitsFor(p); return u[Math.min(st.unit || 0, u.length - 1)]; };

  function overview(p, why) {
    const out = [];
    if (why && why.length) {
      const w = el('div'); w.append(lab('Why it matches your search'));
      const r = el('div', 'home__why'); why.forEach(t => r.append(el('span', null, t))); w.append(r);
      out.push(w);
    }
    const facts = el('table', 'hp__facts'); const tb = el('tbody');
    const yn = (v, yes) => v == null ? ON : v ? yes : 'No';
    [['Area', shortArea(p.area)], ['Type', typeText(p)], ['Bedrooms', bedsText(p.beds)], ['Starting price', aed(p.from)],
     ['Handover', p.handover === 'Ready' ? 'Ready to move' : p.handover || ON], ['Metro', p.metro != null ? `${p.metro} min to the nearest station` : ON],
     ['Waterfront', yn(p.waterfront, 'Yes')], ['Schools nearby', yn(p.family, 'Within 10 minutes')], ['Residents’ pool', yn(p.pool, 'Yes')]]
      .forEach(([k, v]) => { const tr = el('tr'); tr.append(el('th', null, k), el('td', null, v)); tb.append(tr); });
    facts.append(tb); out.push(facts);
    return out;
  }

  function plan(p, st, redraw) {
    if (!plansFor(p).length) return [el('p', 'hp__note', `Payment plans for ${p.name} are shared on request — register interest and an advisor will send them.`)];
    const out = [unitChips(p, st, redraw)];
    const u = unitOf(p, st);
    const options = plansFor(p);
    st.plan = Math.min(st.plan || 0, options.length - 1);
    const pl = options[st.plan];
    const pw = el('div'); pw.append(lab('Plan'));
    const pc = el('div', 'hp__chips');
    options.forEach((o, i) => {
      const b = el('button', 'hp__chip', o.name); b.type = 'button';
      b.setAttribute('aria-pressed', String(i === st.plan));
      b.addEventListener('click', () => { st.plan = i; redraw(); });
      pc.append(b);
    });
    pw.append(pc, el('p', 'hp__note', pl.note)); out.push(pw);
    const bar = el('div', 'plan__bar');
    pl.steps.forEach(([label, pct], i) => {
      const s = el('span', `plan__seg s${i}`); s.style.flexBasis = `${pct}%`; s.title = `${label}: ${pct}%`;
      s.append(el('b', null, `${pct}%`)); if (pct >= 15) s.append(el('small', null, label));
      bar.append(s);
    });
    out.push(bar);
    const fee = u.price * DLD, first = u.price * pl.steps[0][1] / 100 + fee;
    const hl = el('p', 'plan__headline');
    hl.append(`To secure a ${u.label === 'Studio' ? 'studio' : u.label} at ${p.name}, you’d pay about `, el('b', null, full(first)), ' upfront, including the 4% DLD fee.');
    out.push(hl);
    const tbl = el('table', 'plan__table'); const tb = el('tbody');
    pl.steps.forEach(([label, pct, when], i) => {
      const tr = el('tr'); tr.append(el('td', 'plan__when', when), el('td', null, label), el('td', 'plan__pct', `${pct}%`), el('td', 'plan__amt', full(u.price * pct / 100))); tb.append(tr);
      if (i === 0) { const f = el('tr', 'plan__fee'); f.append(el('td', 'plan__when', when), el('td', null, 'Dubai Land Department fee'), el('td', 'plan__pct', '4%'), el('td', 'plan__amt', full(fee))); tb.append(f); }
    });
    const tot = el('tr', 'plan__total'); tot.append(el('td'), el('td', null, 'Total including DLD fee'), el('td'), el('td', 'plan__amt', full(u.price + fee))); tb.append(tot);
    tbl.append(tb); out.push(tbl);
    out.push(el('p', 'hp__fine', 'Agency, trustee and admin fees are not included.'));
    return out;
  }

  function invest(p, st, redraw, focusSel) {
    if (!p.handover) return [el('p', 'hp__note', `Investment details for ${p.name} are shared on request — register interest and an advisor will send them.`)];
    const out = [unitChips(p, st, redraw)];
    const u = unitOf(p, st);
    st.yieldPct = st.yieldPct || 7;
    const figs = el('div', 'hp__figs');
    const fig = (l, v, s) => { const d = el('div', 'hp__fig'); d.append(lab(l), el('b', null, v), el('small', null, s)); return d; };
    figs.append(fig('Total Purchase Cost', aed(u.price * (1 + DLD)), 'Price + 4% registration fee'),
      fig('Expected Rental Return', `≈ ${st.yieldPct}% a year`, 'Recent Dubai apartment average, before costs'));
    out.push(figs);
    const ready = p.handover === 'Ready', golden = u.price >= 2e6;
    const visa = el('div'); visa.append(lab('Visa & Residency Benefits'));
    const vp = el('div', 'hp__visa');
    vp.append(el('span', 'hp__pill', `✓ 2-year investor visa${ready ? '' : ' after handover'}`),
      el('span', `hp__pill${golden ? '' : ' off'}`, golden ? '✓ 10-year Golden Visa (AED 2M+)' : 'Golden Visa needs AED 2M+'));
    visa.append(vp); out.push(visa);
    const ways = el('div'); ways.append(lab('Your Investment Potential'));
    const g = el('div', 'hp__ways');
    const way = (yes, t, s) => { const d = el('div', `hp__way ${yes ? 'yes' : 'no'}`); d.append(el('i', null, yes ? '✓' : '–'), el('b', null, t), el('span', null, s)); return d; };
    g.append(
      way(!ready, 'Potential for Capital Growth', ready ? 'Already built, so you buy at today’s finished-home price.' : `Bought before it’s finished, the home can rise in value by handover in ${p.handover} — while you pay in stages.`),
      way(ready, 'Rent from day one', ready ? 'Already handed over, so it can be let straight away.' : `Not yet — rent starts after handover in ${p.handover}.`),
      way(p.waterfront || p.metro <= 6, 'Holiday-home rental', p.waterfront || p.metro <= 6 ? `${p.waterfront ? 'Waterfront' : 'Central'}, ${metroText(p)} — good short-stay appeal.` : 'Further from the water and metro — better suited to yearly lets.'),
      way(golden, 'Golden Visa', golden ? 'This unit is AED 2M or more, so it can qualify.' : 'Below AED 2M; combining properties can count.'),
    );
    ways.append(g); out.push(ways);
    out.push(el('p', 'hp__fine', 'Estimates only, not financial advice. Rental figures are before service charges, maintenance and empty months.'));
    return out;
  }

  /* ---------- Register interest (prototype: nothing is sent or stored) ---------- */
  let dlg = null;
  function registerInterest(p, unitIdx) {
    if (!dlg) {
      dlg = el('dialog', 'ri'); dlg.setAttribute('aria-labelledby', 'riTitle');
      document.body.append(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
    dlg.replaceChildren();
    const head = el('div', 'ri__head');
    const t = el('div');
    t.append(el('p', 'hp__lab', 'Register interest'), Object.assign(el('h2', 'ri__title grad-text grad-brown', p.name), { id: 'riTitle' }), el('p', 'ri__sub', `${p.area} · from ${aed(p.from)}`));
    const x = el('button', 'ri__close', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => dlg.close());
    head.append(t, x);
    const form = el('form', 'ri__form'); form.noValidate = true;
    const field = (label, input, hint) => { const l = el('label', 'ri__field'); l.append(el('span', null, label), input); if (hint) l.append(el('small', null, hint)); return l; };
    const mk = (type, name, ac) => { const i = el('input'); i.type = type; i.name = name; i.required = true; if (ac) i.autocomplete = ac; return i; };
    const name = mk('text', 'name', 'name'), phone = mk('tel', 'phone', 'tel'), email = mk('email', 'email', 'email');
    const unit = el('select'); unit.name = 'unit';
    unitsFor(p).forEach((u, i) => { const o = el('option', null, u.onReq ? `${u.label} · price on request` : `${u.label} · from ${aed(u.price)}`); o.value = u.label; if (i === (unitIdx || 0)) o.selected = true; unit.append(o); });
    const how = el('div', 'ri__how');
    ['WhatsApp', 'Call', 'Email'].forEach((m, i) => {
      const l = el('label', 'ri__radio'); const r = el('input'); r.type = 'radio'; r.name = 'contact'; r.value = m; if (!i) r.checked = true;
      l.append(r, el('span', null, m)); how.append(l);
    });
    const consent = el('label', 'ri__consent'); const cb = el('input'); cb.type = 'checkbox'; cb.required = true;
    consent.append(cb, el('span', null, 'I agree to be contacted by Azizi about this project.'));
    const err = el('p', 'ri__err'); err.setAttribute('role', 'alert');
    const send = el('button', 'hp__btn hp__btn--solid ri__send', 'Register interest'); send.type = 'submit';
    const grid = el('div', 'ri__grid');
    grid.append(field('Full name', name), field('Mobile number', phone, 'With country code, e.g. +971'), field('Email', email), field('Interested in', unit));
    const howWrap = el('div'); howWrap.append(el('span', 'ri__legend', 'Preferred contact'), how);
    form.append(grid, howWrap, consent, err, send);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const missing = [[name, 'your name'], [phone, 'a mobile number'], [email, 'a valid email']].find(([i]) => !i.value.trim() || !i.checkValidity());
      if (missing) { err.textContent = `Please add ${missing[1]}.`; missing[0].focus(); return; }
      if (!cb.checked) { err.textContent = 'Please tick the box so an advisor can contact you.'; cb.focus(); return; }
      const first = name.value.trim().split(/\s+/)[0];
      const done = el('div', 'ri__done');
      done.append(el('p', 'ri__title grad-text grad-brown', `Thank you, ${first}.`),
        el('p', 'ri__sub', `An Azizi advisor would contact you by ${({ WhatsApp: 'WhatsApp', Call: 'phone', Email: 'email' })[how.querySelector('input:checked').value]} about ${/^(Studio|\d)/.test(unit.value) ? 'a ' : ''}${unit.value} at ${p.name}.`),
        el('p', 'hp__fine', 'Prototype — this form isn’t connected, so nothing was sent.'));
      const ok = el('button', 'hp__btn', 'Done'); ok.type = 'button'; ok.addEventListener('click', () => dlg.close());
      done.append(ok);
      form.replaceWith(done); ok.focus();
    });
    dlg.append(head, form);
    dlg.showModal();
    name.focus();
  }

  /* ---------- the property card (Figma 841:9256): photo with Compare, heart and a tag; community, name,
     price; Register interest + Explore. One builder for the listing page, Ask Azizi and the project page.
     o: { tag, lead, price, unit, delay, pick: { on, toggle } | null, open, explore, register } ---------- */
  const TAGS = { 'New launch': 'Just launched' };
  const shortArea = a => a.replace(/\s–\s*Azizi .*$/, '');   // 'Dubai South – Azizi Venice' → 'Dubai South'
  function homeCard(p, o = {}) {
    const a = el('article', 'home pc rise'); a.dataset.id = p.id; a.dataset.unit = String(o.unit || 0);
    if (o.delay != null) a.style.setProperty('--d', `${o.delay}ms`);
    const m = el('div', 'home__media is-clickable');
    const img = el('img'); img.src = p.img; img.alt = p.name; img.loading = 'lazy'; img.decoding = 'async';
    m.append(img, el('span', 'pc__shade'));
    if (o.pick) {
      const pick = el('button', 'home__pick'); pick.type = 'button';
      pick.append(el('span'), document.createTextNode('Compare'));
      pick.setAttribute('aria-pressed', String(!!o.pick.on)); pick.setAttribute('aria-label', `Compare ${p.name}`);
      pick.addEventListener('click', () => o.pick.toggle(p.id));
      m.append(pick);
    }
    const tag = o.tag === undefined ? (TAGS[p.status] || p.status) : o.tag;
    if (tag) { const t = el('span', 'pc__tag'); t.append(el('i'), document.createTextNode(tag)); m.append(t); }
    if (o.open) m.addEventListener('click', e => { if (!e.target.closest('.home__pick, .wlh')) o.open(); });
    const body = el('div', 'pc__body');
    const nm = el('h3', 'home__name', p.name);
    if (o.open) { nm.classList.add('is-clickable'); nm.addEventListener('click', o.open); }
    const price = el('p', 'home__price');
    price.append(`${o.lead || `${p.type}s from`} `, el('b', null, aed(o.price != null ? o.price : p.from)));
    const row = el('div', 'pc__facts'); row.append(price);   // v1.43.0 (Figma 634:10064): price, and property type beside it
    if (p.typeLabel) { const ty = el('p', 'home__price home__ptype'); ty.append('Property type ', el('b', null, p.typeLabel)); row.append(ty); }
    body.append(el('p', 'home__area', shortArea(p.area)), nm, row);
    const acts = el('div', 'pc__acts');
    const reg = el('button', 'pc__btn', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => (o.register || (() => registerInterest(p, o.unit || 0)))());
    const ex = el('button', 'pc__btn pc__btn--solid', 'Explore'); ex.type = 'button';
    if (o.explore) ex.addEventListener('click', o.explore);
    acts.append(reg, ex);
    a.append(m, body, acts);
    return a;
  }

  /* ---------- the map view (Figma 841:10025 · PROJECT LIST MAP): the Dubai coast render, a pin for each home
     (the chosen one in copper) and a card beside it: community, name, price, Register interest · Explore, photo.
     Positions are on a 1920 × 1080 view of the render; approximate, not to scale.
     o: { price(p), lead(p), open(p), explore(p), register(p) } ---------- */
  const MAP_SPOTS = {
    'Dubai Islands': [1560, 70], 'Al Jaddaf & DHCC': [1800, 230], 'Meydan – Riviera': [1720, 430], 'Sheikh Zayed Road': [1166, 462],
    'Palm Jumeirah': [700, 470], 'Jumeirah Village Circle': [1300, 760], 'Al Furjan': [1010, 860], 'Dubai Sports City': [1240, 930],
    'Studio City': [1500, 900], 'Azizi Milan': [1720, 860], 'Um Fanain': [1600, 1010], 'Jebel Ali': [820, 990], 'Dubai South – Azizi Venice': [1070, 1040],
  };
  function mapView(list, o = {}) {
    const box = el('div', 'mv');
    const stage = el('div', 'mv__stage');
    const bg = el('img', 'mv__bg'); bg.src = 'assets/map-dubai.webp'; bg.alt = 'Map of the Dubai coast from Palm Jumeirah to Jebel Ali'; bg.decoding = 'async';
    stage.append(bg);
    const pop = el('div', 'mv__pop'); pop.hidden = true;
    const pins = [], seen = {};
    const at = (x, y) => [`${(x / 1920) * 100}%`, `${(y / 1080) * 100}%`];
    const show = (p, x, y) => {
      pins.forEach(b => b.classList.toggle('is-on', b.dataset.id === p.id));
      const txt = el('div', 'mv__txt');
      const nm = el('p', 'mv__name', p.name);
      if (o.open) { nm.classList.add('is-clickable'); nm.addEventListener('click', () => o.open(p)); }
      const pr = el('p', 'mv__price', `${o.lead ? o.lead(p) : `${p.type}s from`} ${aed(o.price ? o.price(p) : p.from)}`);
      const links = el('div', 'mv__links');
      const reg = el('button', 'mv__link', 'Register interest'); reg.type = 'button';
      reg.addEventListener('click', () => (o.register ? o.register(p) : registerInterest(p, 0)));
      const ex = el('button', 'mv__link', 'Explore'); ex.type = 'button';
      if (o.explore) ex.addEventListener('click', () => o.explore(p));
      links.append(reg, ex);
      txt.append(el('p', 'mv__area', shortArea(p.area)), nm, pr, links);
      const th = el('div', 'mv__thumb'); th.dataset.id = p.id;
      const im = el('img'); im.src = p.img; im.alt = ''; th.append(im, el('span', 'pc__shade'));
      if (o.open) { th.classList.add('is-clickable'); th.addEventListener('click', e => { if (!e.target.closest('.wlh')) o.open(p); }); }
      pop.replaceChildren(txt, th);
      const [l, t] = at(x, y); pop.style.left = l; pop.style.top = t;
      pop.classList.toggle('is-right', x < 640); pop.classList.toggle('is-below', y < 260);
      pop.hidden = false;
    };
    list.forEach(p => {
      const s = MAP_SPOTS[p.area]; if (!s) return;
      const k = seen[p.area] = (seen[p.area] || 0) + 1, x = s[0] + (k - 1) * 40, y = s[1] - (k - 1) * 30;
      const b = el('button', 'mv__pin'); b.type = 'button'; b.dataset.id = p.id; b.title = p.name;
      b.setAttribute('aria-label', `${p.name}, ${shortArea(p.area)}, from ${aed(o.price ? o.price(p) : p.from)}`);
      b.append(el('i'));
      const [l, t] = at(x, y); b.style.left = l; b.style.top = t;
      b.addEventListener('click', () => show(p, x, y));
      pins.push(b); stage.append(b);
    });
    stage.append(pop);
    box.append(stage, el('p', 'mv__note', 'Map not to scale. Locations are approximate.'));
    const first = list.find(p => MAP_SPOTS[p.area]);
    if (first) { const s = MAP_SPOTS[first.area]; show(first, s[0], s[1]); }
    return box;
  }

  return { PROJECTS, COMMUNITIES, byId, BOOK_URL, DLD, ON, el, aed, full, bedsText, bedsFit, hoText, metroText, typeText, unitsFor, priceFor, plansFor, sections: { overview, plan, invest }, registerInterest, homeCard, shortArea, mapView };
})();
