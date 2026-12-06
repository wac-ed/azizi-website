/* Shared data and building blocks for the results page (ai.html) and the project page (project.html).
   Prototype data: only Azizi Venice's name, area and starting price come from the design. */
window.AZ = (() => {
  const PROJECTS = [
    { id: 'venice', name: 'Azizi Venice', area: 'Dubai South', from: 1960000, beds: [0, 3], type: 'Apartment', handover: 'Q4 2027', metro: 12, waterfront: true, family: true, pool: true, img: 'assets/slide-2.webp', real: true },
    { id: 'harbour', name: 'Harbour Residences', area: 'Dubai Creek Harbour', from: 1320000, beds: [1, 3], type: 'Apartment', handover: 'Ready', metro: 9, waterfront: true, family: true, pool: true, img: 'assets/slide-3.webp' },
    { id: 'marina', name: 'Marina Crest', area: 'Dubai Marina', from: 1450000, beds: [1, 2], type: 'Apartment', handover: 'Q2 2027', metro: 5, waterfront: true, family: false, pool: true, img: 'assets/slide-4.webp' },
    { id: 'furjan', name: 'Metro Heights', area: 'Al Furjan', from: 980000, beds: [0, 2], type: 'Apartment', handover: 'Ready', metro: 4, waterfront: false, family: true, pool: true, img: 'assets/category-1.webp' },
    { id: 'skyline', name: 'Skyline Tower', area: 'Business Bay', from: 1480000, beds: [1, 2], type: 'Apartment', handover: 'Q1 2027', metro: 7, waterfront: false, family: false, pool: true, img: 'assets/category-2.webp' },
    { id: 'twin', name: 'Twin Peaks Residences', area: 'MBR City', from: 2100000, beds: [2, 4], type: 'Apartment', handover: 'Q3 2028', metro: 14, waterfront: true, family: true, pool: true, img: 'assets/category-3.webp' },
    { id: 'cloud', name: 'Cloudline Residences', area: 'Downtown', from: 1900000, beds: [1, 3], type: 'Apartment', handover: 'Ready', metro: 6, waterfront: false, family: false, pool: true, img: 'assets/about.webp' },
    { id: 'spire', name: 'Creek Spire', area: 'Dubai Creek Harbour', from: 2650000, beds: [2, 4], type: 'Apartment', handover: 'Q2 2028', metro: 11, waterfront: true, family: true, pool: false, img: 'assets/location-tower.webp' },
  ];
  /* listing extras for the search page: status, units left, sizes (sq ft), payment plan, offers (sample data) */
  const LISTING = {
    venice:  { status: 'Best seller', left: 46, size: [410, 1650], plan: '60/40', offer: 'Pay 1% a month until handover', best: true },
    harbour: { status: 'Ready to move', left: 9, size: [720, 1880], plan: '100% on transfer', investor: true },
    marina:  { status: 'New launch', left: 112, size: [690, 1240], plan: '70/30', launch: true },
    furjan:  { status: 'Ready to move', left: 14, size: [400, 1180], plan: '100% on transfer', offer: 'DLD fee waived this month', investor: true },
    skyline: { status: 'Now selling', left: 37, size: [700, 1210], plan: '60/40', best: true },
    twin:    { status: 'New launch', left: 128, size: [1150, 2600], plan: '50/50 post-handover', launch: true, investor: true },
    cloud:   { status: 'Best seller', left: 6, size: [760, 1900], plan: '100% on transfer', best: true },
    spire:   { status: 'New launch', left: 96, size: [1120, 2450], plan: '60/40', launch: true, offer: '4% DLD paid by Azizi' },
  };
  PROJECTS.forEach(p => Object.assign(p, LISTING[p.id] || {}));
  /* every community in the search filters: the sample projects' areas plus Azizi's other Dubai communities */
  const COMMUNITIES = [...new Set([...PROJECTS.map(p => p.area), 'Al Jaddaf', 'Dubai Healthcare City', 'Dubai Sports City', 'Dubai Studio City',
    'Jebel Ali', 'Palm Jumeirah', 'Sheikh Zayed Road'])].sort();
  const byId = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const BOOK_URL = 'https://azizi-wireframe.netlify.app/book-visit.html';
  const DLD = 0.04;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const aed = n => n >= 1e6 ? `AED ${(+(n / 1e6).toFixed(2))}M` : `AED ${Math.round(n / 1e3)}K`;
  const full = n => `AED ${Math.round(n).toLocaleString('en-US')}`;
  const bedsText = ([a, b]) => `${a === 0 ? 'Studio' : a}${b > a ? `–${b}` : ''} BR`;

  /* sample unit prices: each extra bedroom adds about 12% to the starting price */
  function unitsFor(p) {
    const out = []; let price = p.from;
    for (let b = p.beds[0]; b <= p.beds[1]; b++) { out.push({ beds: b, label: b === 0 ? 'Studio' : `${b} BR`, price: Math.round(price / 1e4) * 1e4 }); price *= 1.12; }
    return out;
  }
  function priceFor(p, beds) {
    const u = beds == null ? null : unitsFor(p).find(x => x.beds === beds);
    return u ? u.price : p.from;
  }
  /* sample payment plans; real plans vary by project and unit */
  const plansFor = p => p.handover === 'Ready'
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
      b.append(x.label, el('small', null, `from ${aed(x.price)}`));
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
    [['Area', p.area], ['Type', `${p.type}s`], ['Bedrooms', bedsText(p.beds)], ['Starting price', aed(p.from)],
     ['Handover', p.handover === 'Ready' ? 'Ready to move' : p.handover], ['Metro', `${p.metro} min to the nearest station`],
     ['Waterfront', p.waterfront ? 'Yes' : 'No'], ['Schools nearby', p.family ? 'Within 10 minutes' : '—'], ['Residents’ pool', p.pool ? 'Yes' : '—']]
      .forEach(([k, v]) => { const tr = el('tr'); tr.append(el('th', null, k), el('td', null, v)); tb.append(tr); });
    facts.append(tb); out.push(facts);
    return out;
  }

  function plan(p, st, redraw) {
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
    out.push(el('p', 'hp__fine', 'Sample plans and unit prices — actual plans vary by project and unit. Agency, trustee and admin fees are not included.'));
    return out;
  }

  function invest(p, st, redraw, focusSel) {
    const out = [unitChips(p, st, redraw)];
    const u = unitOf(p, st);
    st.yieldPct = st.yieldPct || 7;
    const annual = u.price * st.yieldPct / 100;
    const figs = el('div', 'hp__figs');
    const fig = (l, v, s) => { const d = el('div', 'hp__fig'); d.append(lab(l), el('b', null, v), el('small', null, s)); return d; };
    figs.append(fig('Annual Rental Income', full(annual), `About ${full(annual / 12)} a month`),
      fig('Total Purchase Cost', aed(u.price * (1 + DLD)), 'Price + 4% registration fee'),
      fig('Estimated Rental Payback', `${(100 / st.yieldPct).toFixed(1)} yrs`, 'Years of rent to earn back the price'));
    out.push(figs);
    const sl = el('label', 'hp__slider');
    sl.append(lab(`Expected Rental Return · ${st.yieldPct.toFixed(1)}% a year`), el('small', 'hp__explain', 'The rent you’d earn in a year, as a share of the price. Drag to try other rates.'));
    const r = el('input'); r.type = 'range'; r.min = '5'; r.max = '9'; r.step = '0.5'; r.value = String(st.yieldPct);
    r.addEventListener('input', () => { st.yieldPct = +r.value; redraw(); const n = document.querySelector(focusSel || '.hp__slider input'); if (n) n.focus(); });
    sl.append(r, el('small', null, '5%  ·  recent Dubai apartment average ≈ 7%  ·  9%'));
    out.push(sl);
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
      way(p.waterfront || p.metro <= 6, 'Holiday-home rental', p.waterfront || p.metro <= 6 ? `${p.waterfront ? 'Waterfront' : 'Central'}, ${p.metro} min to metro — good short-stay appeal.` : 'Further from the water and metro — better suited to yearly lets.'),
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
    unitsFor(p).forEach((u, i) => { const o = el('option', null, `${u.label} · from ${aed(u.price)}`); o.value = u.label; if (i === (unitIdx || 0)) o.selected = true; unit.append(o); });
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
        el('p', 'ri__sub', `An Azizi advisor would contact you by ${({ WhatsApp: 'WhatsApp', Call: 'phone', Email: 'email' })[how.querySelector('input:checked').value]} about a ${unit.value} at ${p.name}.`),
        el('p', 'hp__fine', 'Prototype — this form isn’t connected, so nothing was sent.'));
      const ok = el('button', 'hp__btn', 'Done'); ok.type = 'button'; ok.addEventListener('click', () => dlg.close());
      done.append(ok);
      form.replaceWith(done); ok.focus();
    });
    dlg.append(head, form);
    dlg.showModal();
    name.focus();
  }

  return { PROJECTS, COMMUNITIES, byId, BOOK_URL, DLD, el, aed, full, bedsText, unitsFor, priceFor, plansFor, sections: { overview, plan, invest }, registerInterest };
})();
