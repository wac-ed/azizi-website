{
  /* Project detail page, built to the Figma "PROJECT DETAIL" frame:
     hero photo → breadcrumb → title and actions → key facts → wide photo → lifestyle → gallery → 360 view →
     amenities → unit types → payment & investment → completion progress → the community (with its master plan) →
     location highlights → more in the community → footer, with a summary bar at the bottom of the screen.
     Prototype data: only Azizi Venice's name, area and starting price come from the design. */
  const { PROJECTS, byId, BOOK_URL, el, aed, bedsText, unitsFor, sections: S, registerInterest, shortArea } = window.AZ;

  /* which project: handed over from the results page, the listing or the wishlist */
  let data = null;
  try { const w = JSON.parse(window.name || '{}'); if (w && w.aziziProject) data = w; } catch (e) { /* not ours */ }
  if (!data) { try { data = JSON.parse(sessionStorage.getItem('azizi.project') || 'null'); } catch (e) { /* storage blocked */ } }
  const p = byId[data && data.aziziProject] || byId.venice;
  const backQ = (data && data.back) || '';
  const units = unitsFor(p);
  const st = { unit: Math.min((data && data.unit) || 0, units.length - 1), plan: 0, yieldPct: 7, tab: 'plan' };
  document.title = `${p.name} — Azizi`;
  const ready = p.handover === 'Ready';
  const area = shortArea(p.area);
  const isSouth = /Dubai South/.test(p.area);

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
  const askAbout = q => { try { window.name = JSON.stringify({ aziziAsk: q }); } catch (x) { /* ignore */ } window.location.href = 'ai.html'; };
  const jump = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  const btn = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; if (on) b.addEventListener('click', on); return b; };
  const link = (cls, text, href) => { const a = el('a', cls, text); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const img = (src, alt, cls) => { const i = el('img', cls); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; i.decoding = 'async'; return i; };
  const eyebrow = t => el('p', 'pd__eyebrow', t);
  const uline = (text, on) => { const b = btn('pd__uline', text, on); return b; };
  const fmtSize = n => `${n.toLocaleString('en')} sq ft`;

  const COMMUNITY = {   // the reference communities (home page Location section); sample copy
    'Um Fanain': 'A new waterfront community on the edge of Dubai, planned around open green space, family homes and easy road links to the city.',
    'Dubai South – Azizi Venice': 'A planned city around Al Maktoum International Airport and the Expo City district, with new schools, parks and a growing business hub.',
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
  /* units left by type (sample): the project's total spread across its unit types */
  const leftTotal = p.left || 40;
  const SHARE = [0.3, 0.33, 0.22, 0.15, 0.1];
  const left = units.map((u, i) => Math.max(1, Math.round(leftTotal * SHARE[i] / SHARE.slice(0, units.length).reduce((a, b) => a + b, 0))));
  const leftText = `${leftTotal} units left`;
  const intro = `${p.name} brings ${p.type.toLowerCase()} living to ${area}, with ${bedsText(p.beds).replace(' BR', '-bedroom')} homes${p.waterfront ? ' by the water' : ''}, ${p.metro} minutes from the metro${p.pool ? ' and a residents’ pool' : ''}. ${ready ? 'It is ready to move into today.' : `Handover is scheduled for ${p.handover}.`}`;

  const page = document.getElementById('pjPage');

  /* 1 · hero photo, with share and wishlist */
  const hero = el('section', 'pd__hero');
  hero.append(img(p.real ? 'assets/pj-hero.webp' : p.img, p.name, 'pd__heroImg'));
  hero.querySelector('img').loading = 'eager';
  const heroActs = el('div', 'pj__actions pd__heroActs');            // read by the wishlist (heart) and Ask Azizi (context)
  heroActs.dataset.id = p.id; heroActs.dataset.unit = String(st.unit);
  const share = btn('pd__circ pd__share', null, async () => {
    const url = location.href.split('#')[0];
    try { if (navigator.share) { await navigator.share({ title: p.name, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(url); share.classList.add('is-done'); share.setAttribute('aria-label', 'Link copied'); setTimeout(() => { share.classList.remove('is-done'); share.setAttribute('aria-label', 'Share'); }, 1800); } catch (e) { /* ignore */ }
  });
  share.setAttribute('aria-label', 'Share'); share.append(img('assets/pj-share.svg'));
  heroActs.append(share);
  hero.append(heroActs);

  /* 2 · breadcrumb */
  const crumbs = el('nav', 'pd__crumbs'); crumbs.setAttribute('aria-label', 'Breadcrumb');
  const chev = () => img('assets/pj-crumb-chev.svg', '', 'pd__chev');
  const home = el('a', null, 'Home'); home.href = 'index.html';
  const res = el('a', null, (backQ || (data && data.backUrl)) ? 'Search results' : 'Ask Azizi AI'); res.href = 'ai.html';
  res.addEventListener('click', e => { e.preventDefault(); goBack(); });
  crumbs.append(home, chev(), res, chev(), el('span', null, area), chev(), el('b', null, p.name));

  /* 3 · title + price + actions */
  const title = el('div', 'pd__title');
  const tl = el('div', 'pd__titleText');
  tl.append(el('h1', 'pd__name', p.name), el('p', 'pd__loc', `${area}, Dubai · ${p.metro} min to the metro`));
  const tr = el('div', 'pd__titleSide');
  const from = el('p', 'pd__from'); from.append(el('span', 'pd__fromK', 'From'), el('span', 'pd__fromC', ','), ' ', el('span', 'pd__fromV', aed(p.from)));   // reads "From, AED 1.96M"; phones size the parts apart
  const price = el('div', 'pd__price'); price.append(from, el('p', 'pd__left', leftText));
  const acts = el('div', 'pd__btns');
  acts.append(link('pd__btn', 'Book a consultation', BOOK_URL), btn('pd__btn pd__btn--solid', 'Register interest', () => registerInterest(p, st.unit)));
  tr.append(price, acts);
  title.append(tl, tr);

  /* 4 · key facts */
  const facts = el('dl', 'pd__facts');
  [['pj-ic-units.svg', 'Unit types', `${bedsText(p.beds).replace('–', ' – ')} ${p.type.toLowerCase()}s`],
   ['pj-ic-sizes.svg', 'Sizes', `${SIZE[p.beds[0]].toLocaleString('en')} – ${fmtSize(SIZE[p.beds[1]])}`],
   ['pj-ic-plan.svg', 'Payment plan', p.plan || (ready ? '100% on transfer' : '60/40'), () => { setTab('plan'); renderMoney(); jump('sec-money'); }],
   ['pj-ic-handover.svg', 'Handover', ready ? 'Ready now' : p.handover]]
    .forEach(([ic, k, v, on], i) => {
      if (i) facts.append(el('span', 'pd__factRule'));
      const d = el('div', 'pd__fact'); d.append(img(`assets/${ic}`, '', 'pd__factIc'));
      const t = el('div'); t.append(el('dt', null, k), el('dd', null, v)); d.append(t);
      if (on) { d.classList.add('is-link'); d.tabIndex = 0; d.setAttribute('role', 'link'); d.addEventListener('click', on); d.addEventListener('keydown', e => { if (e.key === 'Enter') on(); }); }
      facts.append(d);
    });

  /* 5 · wide photo */
  const wide = el('section', 'pd__wide'); wide.append(img('assets/pj-wide.webp'));

  /* 6 · lifestyle */
  const life = el('section', 'pj__sec pd__life'); life.id = 'sec-life';
  const lifeHead = el('div', 'pd__lifeHead');
  lifeHead.append(eyebrow('Lifestyle'), el('p', 'pd__lifeIntro', intro), btn('pd__btn', 'Download brochure', () => registerInterest(p, st.unit)));
  lifeHead.append(img('assets/pj-wave.svg', '', 'pd__wave'));
  const row = (cls, photo, eb, h, body, items) => {
    const r = el('div', `pd__row ${cls}`);
    const f = el('figure', 'pd__rowImg'); f.append(img(photo));
    const t = el('div', 'pd__rowText');
    t.append(eyebrow(eb), el('h3', 'pd__h3', h), el('p', 'pd__body', body));
    const ul = el('ul', 'pd__feat');
    items.forEach(([ic, label]) => { const li = el('li'); li.append(img(`assets/${ic}`, '', 'pd__featIc'), el('span', null, label)); ul.append(li); });
    t.append(ul); r.append(f, t); return r;
  };
  life.append(lifeHead,
    row('', 'assets/pj-resort.webp', 'Resort living', p.waterfront ? 'Effortless living by the water' : 'Effortless living, close to home',
      'An infinity pool, shaded cabanas and a quiet sun deck, a lift ride from your door. Made for slow afternoons.',
      [['pj-ic-pool.svg', 'Infinity pool & cabanas'], ['pj-ic-lounge.svg', 'Residents’ lounge']]),
    row('pd__row--flip', 'assets/pj-family.webp', 'Family life', 'Family moments, beautifully kept',
      'Shaded play gardens, splash pads and car-free walkways, with schools minutes away. Room for children to roam, and for you to unwind.',
      [['pj-ic-play.svg', 'Play gardens & splash pads'], ['pj-ic-school.svg', 'Schools within 10 min']]),
    row('', 'assets/pj-wellness.webp', 'Wellness', 'Wellness, at your own pace',
      `A rooftop yoga deck, spa and 24/7 fitness studio. Mornings ${p.waterfront ? 'by the lagoon' : 'in the garden'}, evenings in soft, quiet light.`,
      [['pj-ic-spa.svg', 'Spa, sauna & steam'], ['pj-ic-dumbbell.svg', '24/7 fitness studio']]));

  /* 7 · gallery (drag or swipe sideways) + 360 view */
  const gal = el('section', 'pj__sec pd__gallery'); gal.id = 'sec-gallery';
  const gh = el('div', 'pd__center'); gh.append(eyebrow('Gallery'), el('h2', 'pd__h2', `${p.name} from every angle`));
  const track = el('div', 'pd__gtrack'); track.setAttribute('aria-label', `${p.name} gallery`); track.tabIndex = 0;
  [['g01', 'w'], ['g02', 'n'], ['g03', 'n'], ['g04', 'w'], ['g05', 'w'], ['g06', 'n'], ['g07', 'n'], ['g08', 'w'], ['g09', 'w'], ['g10', 'n']]
    .forEach(([g, w]) => { const f = el('figure', `pd__gshot pd__gshot--${w}`); f.append(img('assets/pj-' + g + '.webp')); track.append(f); });
  dragScroll(track);
  const pano = el('div', 'pd__pano'); pano.setAttribute('role', 'img'); pano.setAttribute('aria-label', `360° view of ${p.name}. Drag to look around.`); pano.tabIndex = 0;
  const panoImg = img('assets/pj-pano.webp', '', 'pd__panoImg'); panoImg.draggable = false;
  const hint = el('span', 'pd__panoHint'); hint.append(img('assets/pj-ic-360.svg', '', 'pd__360'), el('span', null, 'Drag to look around'));
  pano.append(panoImg, hint);
  panoDrag(pano, panoImg);
  gal.append(gh, track, mRail(track, true), pano);

  /* 8 · amenities */
  const am = el('section', 'pj__sec pd__amen'); am.id = 'sec-amenities';
  const amText = el('div', 'pd__amenText');
  const amH = el('h2', 'pd__h2'); amH.append('Space to ', el('br'), 'Breathe & Belong');   // the space joins the lines when phones hide the break
  amText.append(eyebrow('Amenities'), amH, el('p', 'pd__body', intro));
  const AMEN = [
    [p.pool, 'pj-am-pool.svg', 'Residents’ Infinity pool'], [p.waterfront, 'pj-am-water.svg', 'Waterfront promenade'],
    [true, 'pj-am-fit.svg', 'Gym and fitness studio'], [p.family, 'pj-am-play.svg', 'Children’s play area'],
    [true, 'pj-am-podium.svg', 'Landscaped podium garden'], [true, 'pj-am-cafe.svg', 'Cafés and shops at street level'],
    [p.family, 'pj-am-school.svg', 'Schools within 10 minutes'], [true, 'pj-am-metro.svg', `Metro station ${p.metro} min away`],
    [true, 'pj-am-parking.svg', 'Covered parking'], [true, 'pj-am-security.svg', '24/7 security and concierge']].filter(a => a[0]);
  const amList = el('ul', 'pd__amenList');
  AMEN.forEach(([, ic, t]) => { const li = el('li'); li.append(img(`assets/${ic}`, '', 'pd__amenIc'), el('span', null, t)); amList.append(li); });
  am.append(amText, amList);

  /* 9 · unit types */
  const uSec = el('section', 'pj__sec pd__units'); uSec.id = 'sec-units';
  uSec.append(eyebrow('Unit Types'), el('h2', 'pd__h2', 'Choose your home'));
  const ut = el('table', 'pd__table');
  ut.innerHTML = '<thead><tr><th>Type</th><th>Size (approx.)</th><th>Starting from</th><th>Availability</th><th><span class="sr-only">Payment plan</span></th></tr></thead>';
  const utb = el('tbody');
  units.forEach((u, i) => {
    const r = el('tr');
    const c = el('td', 'pd__tdLink');
    c.append(uline('See payment plan', () => { st.unit = i; setTab('plan'); renderMoney(); jump('sec-money'); }));
    r.append(el('td', null, `${u.label}${u.beds ? ' apartment' : ''}`), el('td', null, fmtSize(SIZE[u.beds])), el('td', null, aed(u.price)), el('td', null, `${left[i]} Left`), c);
    if (left[i] < 10) r.dataset.low = '';
    utb.append(r);
  });
  ut.append(utb);
  uSec.append(ut);

  /* 10 · payment plan / investment (dark) */
  const money = el('section', 'pj__sec pd__money'); money.id = 'sec-money';
  const mIn = el('div', 'pd__moneyIn');
  const mh = el('h2', 'pd__h2'); mh.append('What you’d pay, ', el('br'), 'and what it could earn');
  const tabs = el('div', 'pd__tabs'); tabs.setAttribute('role', 'tablist');
  const tabBtns = {};
  [['plan', 'Payment plan'], ['invest', 'Investment opportunities']].forEach(([k, t]) => {
    const b = btn('pd__tab', t, () => { setTab(k); renderMoney(); }); b.setAttribute('role', 'tab'); tabBtns[k] = b; tabs.append(b);
  });
  const moneyBody = el('div', 'pd__moneyBody');
  mIn.append(eyebrow('Payment & investment'), mh, tabs, moneyBody);
  money.append(mIn);
  function setTab(k) { st.tab = k; Object.entries(tabBtns).forEach(([x, b]) => b.setAttribute('aria-selected', String(x === k))); }
  function renderMoney() {
    const y = window.scrollY;
    heroActs.dataset.unit = String(st.unit);
    moneyBody.replaceChildren(...(st.tab === 'plan' ? S.plan(p, st, renderMoney) : S.invest(p, st, renderMoney, null)));
    window.scrollTo({ top: y, behavior: 'instant' });
  }

  /* 11 · completion progress */
  const prog = el('section', 'pj__sec pd__prog'); prog.id = 'sec-progress';
  const ph = el('div', 'pd__center'); ph.append(eyebrow('Completion progress'), el('h2', 'pd__h2', ready ? 'Built and handed over' : 'Watch it rise'));
  const ptrack = el('div', 'pd__ptrack');
  [['assets/pj-pr-launch.webp', 'Launch', 'Dec 2024'], ['assets/pj-pr-ground.webp', 'Groundbreaking', 'Apr 2025'],
   ['assets/pj-pr-found.webp', 'Foundations', 'Sep 2025'], [p.img, ready ? 'Handed over' : 'Handover', ready ? 'Ready now' : `Expected ${p.handover}`]]
    .forEach(([src, t, d]) => { const c = el('article', 'pd__pcard'); const f = el('figure'); f.append(img(src)); c.append(f, el('h3', null, t), el('p', null, d)); ptrack.append(c); });
  const pnav = el('div', 'pd__pnav');
  const pline = el('div', 'pd__pline'); const pthumb = el('i'); pline.append(pthumb);
  const parr = el('div', 'pd__arrows');
  const prev = btn('pd__arrow pd__arrow--prev', null, () => ptrack.scrollBy({ left: -stepOf(ptrack), behavior: 'smooth' })); prev.setAttribute('aria-label', 'Previous');
  const next = btn('pd__arrow', null, () => ptrack.scrollBy({ left: stepOf(ptrack), behavior: 'smooth' })); next.setAttribute('aria-label', 'Next');
  prev.append(img('assets/pj-arrow.svg')); next.append(img('assets/pj-arrow.svg'));
  parr.append(prev, next); pnav.append(pline, parr);
  const paintProg = () => {
    const max = ptrack.scrollWidth - ptrack.clientWidth;
    const vis = ptrack.clientWidth / ptrack.scrollWidth;
    pthumb.style.width = `${Math.max(8, vis * 100)}%`;
    pthumb.style.transform = `translateX(${max > 0 ? (ptrack.scrollLeft / max) * (1 / vis - 1) * 100 : 0}%)`;
    prev.disabled = ptrack.scrollLeft <= 2; next.disabled = ptrack.scrollLeft >= max - 2;
  };
  ptrack.addEventListener('scroll', paintProg, { passive: true }); window.addEventListener('resize', paintProg);
  dragScroll(ptrack);
  prog.append(ph, ptrack, pnav);

  /* 12 · the community, with the master plan (Dubai South) */
  const com = el('section', 'pj__sec pd__com'); com.id = 'sec-community';
  const comHead = el('div', 'pd__comHead');
  comHead.append(el('h2', 'pd__h2', `${area} Community`), el('p', 'pd__body', COMMUNITY[p.area] || ''));
  const more = uline(`Explore ${area}`, () => askAbout(`Homes in ${p.area}`));
  comHead.append(more);
  com.append(comHead);
  if (isSouth) {
    const mp = el('div', 'pd__map');
    const base = img('assets/pj-map.webp', `Master plan of ${area}`, 'pd__mapBase');
    const apts = img('assets/pj-map-apts.svg', '', 'pd__mapLayer pd__mapApts');
    const villas = img('assets/pj-map-villas.svg', '', 'pd__mapLayer pd__mapVillas');
    const mark = img('assets/pj-map-marker.svg', '', 'pd__mapLayer pd__mapMark');
    const pin = img('assets/pj-map-pin.svg', '', 'pd__mapLayer pd__mapPin');
    const menu = el('div', 'pd__mapMenu'); menu.setAttribute('role', 'tablist'); menu.setAttribute('aria-label', 'Master plan layers');
    const LAYERS = [['project', p.name], ['plots', 'Residential plots'], ['parks', 'Parks & Schools'], ['lagoon', 'Lagoon'], ['retail', 'Retail & Community'], ['metro', 'Metro Lines']];
    const pick = k => {
      mp.dataset.layer = k;
      [...menu.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === k)));
    };
    LAYERS.forEach(([k, t]) => {
      const b = btn('pd__mapItem', null, () => pick(k)); b.dataset.k = k; b.setAttribute('role', 'tab');
      b.append(el('span', null, t), img('assets/pj-map-chev.svg', '', 'pd__mapChev')); menu.append(b);
    });
    mp.append(base, apts, villas, mark, pin, menu);
    pick('plots');
    com.append(mp);
  }

  /* 13 · location highlights (Dubai South) */
  let locSec = null;
  if (isSouth) {
    locSec = el('section', 'pj__sec pd__near'); locSec.id = 'sec-location';
    const lh = el('div', 'pd__center'); lh.append(eyebrow('Location highlights'), el('h2', 'pd__h2 pd__h2--60', `Around ${area}`));
    const grid = el('div', 'pd__locGrid');
    [['loc-airport', 'Al Maktoum Intl. Airport', '10 min drive'], ['loc-expo', 'Expo City Dubai', '12 min drive'], ['loc-metro', 'Expo 2020 Metro', `${p.metro} min to the station`],
     ['loc-dip', 'Dubai Investments Park', '15 min drive'], ['loc-golf', 'Jebel Ali Golf Resort', '20 min drive'], ['loc-ibn', 'Ibn Battuta Mall', '25 min drive']]
      .forEach(([f, t, d]) => { const c = el('article', 'pd__locCard'); const fg = el('figure'); fg.append(img('assets/pj-' + f + '.webp')); c.append(fg, el('h3', null, t), el('p', null, d)); grid.append(c); });
    lh.append(el('p', 'pd__body pd__nearNote m-only', `Approximate travel times from ${p.name}.`));
    locSec.append(lh, grid, mRail(grid));
  }

  /* 14 · more in the community / similar homes */
  const rel = el('section', 'pj__sec pd__more'); rel.id = 'sec-related';
  const others = PROJECTS.filter(x => x.id !== p.id).sort((a, b) => (b.area === p.area) - (a.area === p.area) || Math.abs(a.from - p.from) - Math.abs(b.from - p.from)).slice(0, 3);
  const sameArea = others.some(x => x.area === p.area);
  rel.append(eyebrow(sameArea ? 'More in the community' : 'You may also like'), el('h2', 'pd__h2 pd__h2--60', sameArea ? `More in ${area}` : 'Similar homes'));
  const rg = el('div', 'pd__moreGrid');
  others.forEach(x => {
    const c = el('a', 'pd__mcard'); c.href = 'project.html'; c.dataset.id = x.id;
    c.addEventListener('click', e => { e.preventDefault(); goProject(x.id); });
    const f = el('figure'); f.append(img(x.img, x.name));
    c.append(f, el('p', 'pd__mArea', shortArea(x.area)), el('h3', 'pd__mName', x.name));
    rg.append(c);
  });
  rel.append(rg, mRail(rg));

  /* 15 · summary bar, fixed to the bottom once the title has scrolled away */
  const bar = el('div', 'pj__bar'); bar.setAttribute('aria-label', `${p.name} summary`);
  const bi = el('div', 'pj__barInfo');
  bi.append(el('p', 'pj__barName', p.name), el('p', 'pj__barMeta', `From ${aed(p.from)}  ·  ${leftText}`));
  const ba = el('div', 'pj__barActs');
  ba.append(link('pd__visit', 'Book a visit', BOOK_URL), link('hp__btn pd__btn pj__barBook', 'Video call', BOOK_URL),
    btn('hp__btn hp__btn--solid pd__btn pd__btn--solid', 'Register interest', () => registerInterest(p, st.unit)));
  bar.append(bi, ba);
  document.body.append(bar);
  const foot = document.querySelector('.foot');
  const showBar = () => bar.classList.toggle('is-on', title.getBoundingClientRect().bottom < 0 && foot.getBoundingClientRect().top > window.innerHeight * 0.9);
  window.addEventListener('scroll', showBar, { passive: true });

  /* footer: Get in touch, Ask AI, newsletter, back to top */
  const getInTouch = document.querySelector('.foot__btn--solid'); if (getInTouch) { getInTouch.href = BOOK_URL; getInTouch.target = '_blank'; getInTouch.rel = 'noopener'; }
  document.querySelectorAll('[data-ask-open]').forEach(b => b.addEventListener('click', () => { if (window.AZAsk && window.AZAsk.open) window.AZAsk.open(); }));
  document.querySelectorAll('.foot__top').forEach(a => a.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
  const news = document.getElementById('newsForm');
  if (news) news.addEventListener('submit', e => {
    e.preventDefault();
    const v = news.elements.email.value.trim(), msg = news.querySelector('.foot__msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Please enter a valid email address.'; news.elements.email.focus(); return; }
    msg.textContent = 'Thanks, you’re on the list for launch announcements.'; news.reset();
  });

  /* phones (Figma 1127:22128): a thin progress line under a sideways row, with an optional "1 / 6" counter */
  function mRail(row, count) {
    const r = el('div', 'pd__mrail m-only'); r.setAttribute('aria-hidden', 'true');
    const line = el('span', 'pd__mline'), thumb = el('i'); line.append(thumb); r.append(line);
    const num = count ? el('span', 'pd__mcount') : null; if (num) r.append(num);
    const paint = () => {
      const max = row.scrollWidth - row.clientWidth, vis = row.scrollWidth ? row.clientWidth / row.scrollWidth : 1;
      const f = max > 0 ? row.scrollLeft / max : 0;
      thumb.style.width = `${Math.max(8, Math.min(100, vis * 100))}%`;
      thumb.style.transform = `translateX(${f * (1 / Math.min(1, vis) - 1) * 100}%)`;
      if (num) { const n = row.children.length, step = row.firstElementChild ? row.firstElementChild.offsetWidth : 1; num.textContent = `${Math.min(n, Math.round(row.scrollLeft / step) + 1)} / ${n}`; }
    };
    row.addEventListener('scroll', paint, { passive: true }); window.addEventListener('resize', paint); window.addEventListener('load', paint);
    requestAnimationFrame(paint);
    return r;
  }

  /* helpers: drag-to-scroll rows, and the 360 view */
  function stepOf(t) { const c = t.firstElementChild; return c ? c.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0) : t.clientWidth; }
  /* mouse drag for sideways rows (touch scrolls natively). The row follows the pointer 1:1; on letting go it keeps
     its speed and eases to a stop, unless the row snaps (the progress row), where the snap takes over. */
  function dragScroll(t) {
    let down = false, x0 = 0, s0 = 0, moved = false, z = 1, lastX = 0, lastT = 0, v = 0, glide = 0;
    const stop = () => { if (glide) cancelAnimationFrame(glide); glide = 0; };
    t.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      stop(); down = true; moved = false; v = 0;
      x0 = lastX = e.clientX; lastT = e.timeStamp; s0 = t.scrollLeft;
      z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;   // read once, not on every move
      e.preventDefault();                                   // no text selection or native image drag while dragging
      t.classList.add('is-drag');
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = (e.clientX - x0) / z; if (Math.abs(dx) > 4) moved = true;
      t.scrollLeft = s0 - dx;
      const dt = e.timeStamp - lastT;
      if (dt > 0) v = Math.max(-3.5, Math.min(3.5, 0.8 * ((lastX - e.clientX) / z / dt) + 0.2 * v));   // px per ms, smoothed and capped (a jumpy mouse event must not fling it to the end)
      lastX = e.clientX; lastT = e.timeStamp;
    });
    const up = e => {
      if (!down) return; down = false; t.classList.remove('is-drag');
      if (e.timeStamp - lastT > 90 || Math.abs(v) < 0.05 || getComputedStyle(t).scrollSnapType !== 'none') return;   // held still, too slow, or a snapping row
      let prev = performance.now();
      const step = now => {
        const dt = Math.min(32, now - prev); prev = now;
        const before = t.scrollLeft; t.scrollLeft = before + v * dt; v *= Math.pow(0.94, dt / 16);
        glide = Math.abs(v) > 0.02 && t.scrollLeft !== before ? requestAnimationFrame(step) : 0;
      };
      glide = requestAnimationFrame(step);
    };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    t.addEventListener('wheel', stop, { passive: true }); t.addEventListener('touchstart', stop, { passive: true });
    t.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    t.addEventListener('dragstart', e => e.preventDefault());
  }
  function panoDrag(box, im) {
    let x = 0, down = false, x0 = 0, xs = 0;
    const clamp = () => { const max = (im.offsetWidth - box.clientWidth) / 2; x = Math.max(-max, Math.min(max, x)); im.style.transform = `translateX(calc(-50% + ${x}px))`; };
    box.addEventListener('pointerdown', e => { down = true; x0 = e.clientX; xs = x; box.setPointerCapture(e.pointerId); box.classList.add('is-drag'); });
    box.addEventListener('pointermove', e => { if (!down) return; const z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1; x = xs + (e.clientX - x0) / z; clamp(); });
    const up = () => { down = false; box.classList.remove('is-drag'); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { x += 60; clamp(); } if (e.key === 'ArrowRight') { x -= 60; clamp(); } });
    window.addEventListener('resize', clamp); im.addEventListener('load', clamp);
  }

  /* phones: section tabs held under the header (Figma 1127:22647); the one for the section on screen is marked */
  const stabs = el('nav', 'pd__stabs m-only'); stabs.setAttribute('aria-label', 'Sections');
  const STABS = [['Overview', hero], ['Gallery', gal], ['Amenities', am], ['Units', uSec], ['Payment', money], ['Progress', prog], ['Location', locSec || com]];
  const sBtns = STABS.map(([t, sec]) => { const b = btn('pd__stab', t, () => { const y = sec === hero ? 0 : sec.getBoundingClientRect().top + window.scrollY - stabs.offsetHeight - (stabs.getBoundingClientRect().top > 0 ? stabs.getBoundingClientRect().top : 0) + 1; window.scrollTo({ top: y, behavior: 'smooth' }); }); stabs.append(b); return b; });
  let sOn = -1;
  const spy = () => {
    if (!stabs.offsetParent) return;
    const line = stabs.getBoundingClientRect().bottom + 8;
    let k = 0; STABS.forEach(([, sec], i) => { if (sec.getBoundingClientRect().top <= line) k = i; });
    if (k === sOn) return; sOn = k;
    sBtns.forEach((b, i) => b.setAttribute('aria-current', String(i === k)));
    const b = sBtns[k]; stabs.scrollTo({ left: b.offsetLeft - (stabs.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  };
  window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy);

  const parts = [stabs, hero, crumbs, title, facts, wide, life, gal, am, uSec, money, prog, com];
  if (locSec) parts.push(locSec);
  parts.push(rel);
  page.append(...parts);
  /* scroll experience, as on the home page. The first screen comes in with the page landing (styles.css);
     after that (reveal.js + styles.css): headings and copy rise out of a soft blur one piece after another,
     list rows and facts follow in turn, cards and framed photos open out as they arrive (cards in the sideways
     rows as they are dragged or swiped into view), and big headings fade as they slide up under the header.
     Depth (photos drifting against the page) is motion.js; the wide photo drifts in its frame (styles.css). */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.AZReveal && !reduce) {
    const mark = (els, ...cls) => [...els].forEach((e, i) => { e.classList.add(...cls); e.style.setProperty('--d', `${Math.min(i, 5) * 80}ms`); });
    [['.pd__center, .pd__comHead, .pd__amenText, .pd__moneyIn', ':scope > *'],
     ['.pd__lifeHead', ':scope > :not(.pd__wave)'],
     ['.pd__rowText', ':scope > :not(.pd__feat)'],
     ['.pd__units, .pd__more', ':scope > .pd__eyebrow, :scope > .pd__h2'],
     ['.pd__facts', ':scope > .pd__fact'],
     ['.pd__feat, .pd__amenList', ':scope > li'],
     ['.pd__table tbody', ':scope > tr']]
      .forEach(([box, kids]) => page.querySelectorAll(box).forEach(b => mark(b.querySelectorAll(kids), 'reveal')));
    page.querySelectorAll('.pd__gtrack, .pd__ptrack, .pd__locGrid, .pd__moreGrid').forEach(row => mark(row.children, 'reveal', 'reveal-media'));
    page.querySelectorAll('.pd__rowImg').forEach(f => f.classList.add('reveal-fade', 'reveal-media'));
    mark(page.querySelectorAll('.pd__wide'), 'reveal-fade');   // its photo drifts with the scroll instead (styles.css)
    page.querySelectorAll('.pd__pano, .pd__map, .pd__pnav, .pd__mrail').forEach(e => e.classList.add('reveal-fade'));
    window.AZReveal(page);

    /* big headings fade (and soften) as they slide up under the header, or under the section tabs on phones,
       so a stop part-way through shows a soft fade rather than letters cut off by the bar (as main.js) */
    const heads = [...page.querySelectorAll('.pd__name, .pd__h2, .pd__lifeIntro')];
    const nav = document.querySelector('.nav');
    let hraf = 0;
    const fadeHeads = () => {
      hraf = 0;
      const barEl = document.documentElement.classList.contains('ph') ? stabs : nav;
      if (!barEl) return;
      const edge = barEl.getBoundingClientRect().bottom + 24;
      heads.forEach(h => {
        const r = h.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < -200) return;
        if (!h.classList.contains('x-ready')) {            // wait for its rise-in to finish, so the two never fight
          if (h.classList.contains('reveal') && !h.classList.contains('in')) return;
          if (!h._xr) h._xr = setTimeout(() => { h.classList.add('x-ready'); if (!hraf) hraf = requestAnimationFrame(fadeHeads); }, h.classList.contains('reveal') ? 1400 : 0);
          return;
        }
        const v = (r.top >= edge ? 1 : Math.max(0, Math.min(1, (r.bottom - edge) / Math.max(1, r.height)))).toFixed(2);
        if (h._exit !== v) { h._exit = v; h.style.setProperty('--exit', v); }
      });
    };
    window.addEventListener('scroll', () => { if (!hraf) hraf = requestAnimationFrame(fadeHeads); }, { passive: true });
    window.addEventListener('resize', fadeHeads);
    fadeHeads();
  }
  setTab('plan'); renderMoney(); showBar(); paintProg(); spy();
  if (data && data.section === 'money') setTimeout(() => document.getElementById('sec-money').scrollIntoView({ block: 'start' }), 300);
}
