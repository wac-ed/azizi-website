{
  /* Project detail page, laid out like a developer's property page:
     breadcrumb → gallery → title and actions → key facts → lifestyle, amenities and map →
     unit types → payment plan / investment → the community → related homes, with a summary bar
     that stays at the bottom of the screen. Prototype data. */
  const { PROJECTS, byId, BOOK_URL, el, aed, bedsText, unitsFor, sections: S, registerInterest } = window.AZ;

  /* which project: handed over from the results page or the wishlist */
  let data = null;
  try { const w = JSON.parse(window.name || '{}'); if (w && w.aziziProject) data = w; } catch (e) { /* not ours */ }
  if (!data) { try { data = JSON.parse(sessionStorage.getItem('azizi.project') || 'null'); } catch (e) { /* storage blocked */ } }
  const p = byId[data && data.aziziProject] || byId.venice;
  const backQ = (data && data.back) || '';
  const units = unitsFor(p);
  const st = { unit: Math.min((data && data.unit) || 0, units.length - 1), plan: 0, yieldPct: 7, tab: 'plan' };
  document.title = `${p.name} — Azizi`;
  const ready = p.handover === 'Ready';
  const handoverText = ready ? 'Ready to move' : `Handover ${p.handover}`;

  const goBack = () => {
    if (data && data.backUrl) { window.location.href = data.backUrl; return; }
    if (backQ) {
      try { window.name = JSON.stringify({ aziziAsk: backQ }); } catch (e) { /* ignore */ }
      try { sessionStorage.setItem('azizi.ask', backQ); } catch (e) { /* ignore */ }
    }
    window.location.href = 'ai.html';
  };
  const goProject = id => {
    const d = { aziziProject: id, unit: 0, back: backQ, backUrl: data && data.backUrl };
    try { window.name = JSON.stringify(d); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem('azizi.project', JSON.stringify(d)); } catch (e) { /* ignore */ }
    window.location.href = 'project.html';
  };
  const jump = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  const btn = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; if (on) b.addEventListener('click', on); return b; };
  const head = (eyebrow, title) => { const f = document.createDocumentFragment(); f.append(el('p', 'eyebrow eyebrow--brown', eyebrow), el('h2', 'pj__h grad-text grad-brown', title)); return f; };

  const COMMUNITY = {   // the reference communities (home page Location section); sample copy
    'Um Fanain': 'A new waterfront community on the edge of Dubai, planned around open green space, family homes and easy road links to the city.',
    'Dubai South – Azizi Venice': 'A planned city around Al Maktoum International Airport and the Expo City district, with new schools, parks and a growing business district.',
    'Meydan – Riviera': 'A lagoon-side district in Mohammed Bin Rashid City, next to Meydan, with crystal lagoons, a retail boulevard and quick access to Downtown.',
    'Azizi Milan': 'Azizi\'s Milan-inspired community in City of Arabia, Dubailand: a family-focused district with Italian-inspired streets, landscaped courtyards, schools and everyday shops close by.',
    'Palm Jumeirah': 'The palm-shaped island off the Dubai coast, with private beaches, resort hotels, the boardwalk and some of the city\'s most sought-after addresses.',
    'Dubai Islands': 'A new group of islands off Deira, with beaches, marinas, parks and resort-style living a short drive from the old city.',
    'Al Furjan': 'A residential neighbourhood between Sheikh Zayed and Mohammed Bin Zayed roads, popular with families and close to two metro stations.',
    'Jebel Ali': 'A coastal area around the port and free zone, with beachfront homes, Jebel Ali Village and easy links to Dubai Marina and Abu Dhabi.',
    'Al Jaddaf & DHCC': 'A creekside district beside Dubai Healthcare City, with the Al Jaddaf waterfront, metro access and quick links to Downtown and the airport.',
    'Jumeirah Village Circle': 'A leafy, central community of low-rise buildings and parks, popular with young families and well connected to Al Khail Road.',
    'Studio City': 'Dubai Studio City: a media and production district next to Dubai Sports City, with new homes, offices and studios in a quiet setting.',
    'Sheikh Zayed Road': 'Dubai\'s main artery, lined with towers from the Museum of the Future to Business Bay; home to Burj Azizi, planned as the world\'s second-tallest building.',
    'Dubai Sports City': 'A community built around stadiums, academies and a championship golf course, with parks, schools and good value homes.',
  };
  const SIZE = [420, 760, 1180, 1640, 2380];           // sample sizes, sq ft, by bedrooms

  const page = document.getElementById('pjPage');

  /* 1 · breadcrumb */
  const crumbs = el('nav', 'pj__crumbs'); crumbs.setAttribute('aria-label', 'Breadcrumb');
  const home = el('a', null, 'Home'); home.href = 'index.html';
  const res = el('a', null, (backQ || (data && data.backUrl)) ? 'Search results' : 'Ask Azizi AI'); res.href = 'ai.html'; res.addEventListener('click', e => { e.preventDefault(); goBack(); });
  crumbs.append(home, el('span', null, '/'), res, el('span', null, '/'), el('span', null, p.area), el('span', null, '/'), el('b', null, p.name));

  /* 2 · gallery */
  const gallery = el('div', 'pj__gallery');
  const shots = [p.img, 'assets/card-1.webp', 'assets/card-2.webp'];
  shots.forEach((src, i) => { const f = el('figure', `pj__shot pj__shot--${i}`); const im = el('img'); im.src = src; im.alt = i ? '' : p.name; im.loading = i ? 'lazy' : 'eager'; f.append(im); gallery.append(f); });
  if (!p.real) gallery.append(el('span', 'hp__badge pj__badge', 'Sample listing'));

  /* 3 · title + actions */
  const title = el('div', 'pj__title');
  const tl = el('div', 'pj__titleText');
  tl.append(el('p', 'eyebrow eyebrow--brown', `${p.area}${p.waterfront ? ' · Waterfront living' : ''}`),
    el('h1', 'pj__name grad-text grad-brown', p.name),
    el('p', 'pj__loc', `${p.area}, Dubai · ${p.metro} min to the metro`));
  const tr = el('div', 'pj__titleSide');
  const price = el('p', 'pj__from'); price.append(el('span', 'hp__lab', 'Starting from'), el('b', null, aed(p.from)));
  const acts = el('div', 'pj__actions');
  acts.dataset.id = p.id; acts.dataset.unit = String(st.unit);      // read by the wishlist
  const reg = btn('hp__btn hp__btn--solid', 'Register interest', () => registerInterest(p, st.unit));
  const book = el('a', 'hp__btn', 'Book a consultation'); book.href = BOOK_URL; book.target = '_blank'; book.rel = 'noopener';
  acts.append(reg, book);
  tr.append(price, acts);
  title.append(tl, tr);

  /* 4 · key facts strip */
  const facts = el('dl', 'pj__strip');
  [['Unit types', `${bedsText(p.beds)} ${p.type.toLowerCase()}s`], ['Starting price', aed(p.from)], ['Handover', ready ? 'Ready now' : p.handover],
   ['Sizes', `${SIZE[p.beds[0]].toLocaleString('en')}–${SIZE[p.beds[1]].toLocaleString('en')} sq ft`], ['To the metro', `${p.metro} min`]]
    .forEach(([k, v]) => { const d = el('div'); d.append(el('dt', null, k), el('dd', null, v)); facts.append(d); });

  /* 5 · lifestyle, amenities and map */
  const life = el('section', 'pj__sec pj__life'); life.id = 'sec-life';
  const lifeTop = el('div', 'pj__lifeTop');
  const lifeImg = el('figure', 'pj__lifeImg'); const li = el('img'); li.src = 'assets/lifestyle.webp'; li.alt = ''; li.loading = 'lazy'; lifeImg.append(li);
  const lifeTxt = el('div', 'pj__lifeText');
  lifeTxt.append(head('Lifestyle', `Life at ${p.name}`),
    el('p', 'pj__intro', `${p.name} brings ${p.type.toLowerCase()} living to ${p.area}, with ${bedsText(p.beds).replace(' BR', '-bedroom')} homes${p.waterfront ? ' by the water' : ''}, ${p.metro} minutes from the metro${p.pool ? ' and a residents’ pool' : ''}. ${ready ? 'It is ready to move into today.' : `Handover is scheduled for ${p.handover}.`}`));
  lifeTop.append(lifeImg, lifeTxt);
  const lifeBottom = el('div', 'pj__lifeBottom');
  const am = el('div', 'pj__amen');
  am.append(el('p', 'hp__lab', 'Amenities'));
  const ul = el('ul');
  [p.pool && 'Residents’ swimming pool', p.waterfront && 'Waterfront promenade', 'Gym and fitness studio', p.family && 'Children’s play area',
   'Landscaped podium garden', 'Cafés and shops at street level', p.family && 'Schools within 10 minutes', `Metro station ${p.metro} min away`,
   'Covered parking', '24/7 security and concierge'].filter(Boolean).forEach(t => ul.append(el('li', null, t)));
  am.append(ul, el('p', 'hp__fine', 'Sample amenities for this prototype.'));
  const map = el('figure', 'pj__map');
  map.innerHTML = `<svg viewBox="0 0 640 400" role="img" aria-label="Map: ${p.name} in ${p.area}, ${p.metro} minutes from the metro">
    <rect width="640" height="400" fill="#efe8e0"/>
    ${p.waterfront ? '<path d="M0 300 C120 270 200 330 320 300 S520 250 640 280 V400 H0Z" fill="#cfdde6"/>' : '<path d="M420 0 C460 120 520 160 640 170 V0Z" fill="#dfe8d9"/>'}
    <path d="M0 120 L640 210" stroke="#fff" stroke-width="14"/><path d="M180 0 L260 400" stroke="#fff" stroke-width="10"/><path d="M0 40 L640 70" stroke="#fff" stroke-width="6"/>
    <path d="M0 160 L640 250" stroke="#4f6c89" stroke-width="3" opacity=".55"/>
    <circle cx="120" cy="177" r="7" fill="#fff" stroke="#4f6c89" stroke-width="3"/><text x="134" y="168" font-size="13" fill="#4f6c89" font-family="Helvetica Neue, Arial">Metro · ${p.metro} min</text>
    <g transform="translate(360 190)"><circle r="26" fill="#5d432e" opacity=".15"/><path d="M0 0 C-12 -16 -14 -22 -14 -28 a14 14 0 0 1 28 0 c0 6 -2 12 -14 28z" fill="#2a211b"/><circle cy="-28" r="5" fill="#fff"/></g>
    <rect x="384" y="146" rx="4" width="${Math.max(150, p.name.length * 9 + 30)}" height="34" fill="#fff"/><text x="398" y="168" font-size="15" fill="#2a211b" font-family="Helvetica Neue, Arial">${p.name}</text>
    <text x="24" y="380" font-size="12" letter-spacing="2" fill="#8e8176" font-family="Helvetica Neue, Arial">${p.area.toUpperCase()}</text>
  </svg><figcaption>Illustrative map — not to scale.</figcaption>`;
  lifeBottom.append(am, map);
  life.append(lifeTop, lifeBottom);

  /* 6 · unit types */
  const uSec = el('section', 'pj__sec'); uSec.id = 'sec-units';
  uSec.append(head('Unit types', 'Choose your home'));
  const ut = el('table', 'pj__units');
  ut.innerHTML = '<thead><tr><th>Type</th><th>Size (approx.)</th><th>Starting from</th><th></th></tr></thead>';
  const utb = el('tbody');
  units.forEach((u, i) => {
    const r = el('tr');
    const pick = btn('pj__ulink', 'See payment plan →', () => { st.unit = i; setTab('plan'); renderMoney(); jump('sec-money'); });
    const c = el('td'); c.append(pick);
    r.append(el('td', 'pj__uType', `${u.label}${u.beds ? ' apartment' : ''}`), el('td', null, `${SIZE[u.beds].toLocaleString('en')} sq ft`), el('td', 'pj__uPrice', aed(u.price)), c);
    utb.append(r);
  });
  ut.append(utb);
  uSec.append(ut, el('p', 'hp__fine', 'Sample sizes and prices for this prototype.'));

  /* 7 · payment plan / investment */
  const money = el('section', 'pj__sec'); money.id = 'sec-money';
  money.append(head('Payment & investment', 'What you’d pay, and what it could earn'));
  const tabs = el('div', 'pj__tabs'); tabs.setAttribute('role', 'tablist');
  const tabBtns = {};
  [['plan', 'Payment plan'], ['invest', 'Investment Opportunities']].forEach(([k, t]) => {
    const b = btn('pj__tab', t, () => { setTab(k); renderMoney(); }); b.setAttribute('role', 'tab'); tabBtns[k] = b; tabs.append(b);
  });
  const moneyBody = el('div', 'pj__body');
  money.append(tabs, moneyBody);
  function setTab(k) { st.tab = k; Object.entries(tabBtns).forEach(([x, b]) => b.setAttribute('aria-selected', String(x === k))); }
  function renderMoney() {
    const y = window.scrollY;
    acts.dataset.unit = String(st.unit);
    moneyBody.replaceChildren(...(st.tab === 'plan' ? S.plan(p, st, renderMoney) : S.invest(p, st, renderMoney, null)));
    window.scrollTo({ top: y, behavior: 'instant' });
  }

  /* 8 · the community */
  const com = el('section', 'pj__sec pj__com'); com.id = 'sec-community';
  const comText = el('div');
  comText.append(head('The community', p.area), el('p', 'pj__intro', COMMUNITY[p.area] || ''));
  const more = el('a', 'link-cta', 'Find homes in ' + p.area); more.href = 'ai.html';
  more.addEventListener('click', e => { e.preventDefault(); try { window.name = JSON.stringify({ aziziAsk: `Homes in ${p.area}` }); } catch (x) { /* ignore */ } window.location.href = 'ai.html'; });
  comText.append(more);
  const tiles = el('div', 'pj__tiles');
  const inArea = PROJECTS.filter(x => x.area === p.area).length;
  [[`${inArea}`, inArea === 1 ? 'Azizi project here' : 'Azizi projects here'], [`${p.metro} min`, 'to the nearest metro'],
   [p.waterfront ? 'Yes' : 'No', 'waterfront living'], [ready ? 'Ready' : p.handover, ready ? 'to move in now' : 'expected handover']]
    .forEach(([n, t]) => { const d = el('div', 'pj__tile'); d.append(el('b', null, n), el('span', null, t)); tiles.append(d); });
  com.append(comText, tiles);

  /* 9 · related homes */
  const rel = el('section', 'pj__sec'); rel.id = 'sec-related';
  rel.append(head('You may also like', 'Similar homes'));
  const rg = el('div', 'pj__related');
  PROJECTS.filter(x => x.id !== p.id).sort((a, b) => (b.area === p.area) - (a.area === p.area) || Math.abs(a.from - p.from) - Math.abs(b.from - p.from)).slice(0, 3)
    .forEach(x => {
      const c = el('article', 'pj__rcard');
      const m = el('div', 'pj__rmedia'); const im = el('img'); im.src = x.img; im.alt = ''; im.loading = 'lazy'; m.append(im);
      const pr = el('p', 'pj__rprice'); pr.append('From ', el('b', null, aed(x.from)));
      const l = el('div', 'pj__rlinks');
      l.append(btn('hp__link', 'View details', () => goProject(x.id)), btn('hp__link', 'Register interest', () => registerInterest(x, 0)));
      c.append(m, el('p', 'eyebrow eyebrow--brown', x.area), el('h3', 'pj__rname', x.name), pr, el('p', 'pj__rfacts', `${bedsText(x.beds)} · ${x.handover === 'Ready' ? 'Ready to move' : `Handover ${x.handover}`}`), l);
      m.addEventListener('click', () => goProject(x.id));
      rg.append(c);
    });
  rel.append(rg);

  /* 10 · summary bar, fixed to the bottom once the title has scrolled away */
  const bar = el('div', 'pj__bar'); bar.setAttribute('aria-label', `${p.name} summary`);
  const bi = el('div', 'pj__barInfo');
  const bm = el('p', 'pj__barMeta'); bm.append('From ', el('b', null, aed(p.from)), ` · ${handoverText} · ${bedsText(p.beds)}`);
  bi.append(el('p', 'pj__barName', p.name), bm);
  const ba = el('div', 'pj__barActs');
  const bplan = btn('pj__qlink pj__barLink', 'Payment plan', () => { setTab('plan'); renderMoney(); jump('sec-money'); });
  const bbook = el('a', 'hp__btn pj__barBook', 'Book a consultation'); bbook.href = BOOK_URL; bbook.target = '_blank'; bbook.rel = 'noopener';
  ba.append(bplan, bbook, btn('hp__btn hp__btn--solid', 'Register interest', () => registerInterest(p, st.unit)));
  bar.append(bi, ba);
  document.body.append(bar);
  const foot = document.getElementById('book');
  const showBar = () => bar.classList.toggle('is-on', title.getBoundingClientRect().bottom < 0 && foot.getBoundingClientRect().top > window.innerHeight * 0.9);
  window.addEventListener('scroll', showBar, { passive: true });

  const wrap = el('div', 'pj__wrap2');
  wrap.append(life, uSec, money, com, rel);
  page.append(crumbs, gallery, title, facts, wrap);
  setTab('plan'); renderMoney(); showBar();
  if (data && data.section === 'money') setTimeout(() => document.getElementById('sec-money').scrollIntoView({ block: 'start' }), 300);
}
