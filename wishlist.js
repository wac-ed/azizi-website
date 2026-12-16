/* Wishlist: save homes with a heart, see them in one panel, compare them, register interest in all of
   them at once, or share the list as a link. A self-contained add-on: it watches the page for result
   cards, the home detail panel, the project card and the Venice slide, and adds its heart to each.
   Saved on this device only (localStorage; carried in window.name when storage is blocked). Prototype:
   nothing is sent anywhere. */
(() => {
  const AZ = window.AZ;
  if (!AZ) return;
  const { byId, el, aed, unitsFor } = AZ;
  const root = document.documentElement;
  const KEY = 'azizi.wishlist';
  const MAX_CMP = 3;

  /* ---------- store ---------- */
  const clean = arr => (Array.isArray(arr) ? arr : [])
    .filter(x => x && byId[x.id])
    .map(x => ({ id: x.id, unit: Math.max(0, Math.min(+x.unit || 0, unitsFor(byId[x.id]).length - 1)) }))
    .filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
  const read = () => {
    try { const v = localStorage.getItem(KEY); if (v) return clean(JSON.parse(v)); } catch (e) { /* storage blocked */ }
    try { const w = JSON.parse(window.name || '{}'); if (w && w.aziziWL) return clean(w.aziziWL); } catch (e) { /* not ours */ }
    return [];
  };
  let list = read();
  let picked = list.slice(0, 2).map(x => x.id);          // ticked for compare
  const subs = new Set();
  const write = () => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked: window.name carries it */ }
    picked = picked.filter(id => has(id));
    subs.forEach(f => f());
  };
  const has = id => list.some(x => x.id === id);
  const add = (id, unit) => {
    if (!has(id)) { list.unshift({ id, unit: unit || 0 }); if (picked.length < 2) picked.push(id); }
    else list.find(x => x.id === id).unit = unit || 0;
    write();
  };
  const remove = id => { list = list.filter(x => x.id !== id); write(); };
  // keep the list when the page hands over to another page through window.name
  window.addEventListener('pagehide', () => {
    try {
      let w = {}; try { w = JSON.parse(window.name || '{}') || {}; } catch (e) { w = {}; }
      if (typeof w !== 'object') w = {};
      w.aziziWL = list; window.name = JSON.stringify(w);
    } catch (e) { /* ignore */ }
  });
  window.addEventListener('storage', e => { if (e.key === KEY) { list = read(); subs.forEach(f => f()); } });

  /* a shared link: index.html?wl=venice.2,rose.0 */
  let openFromLink = false;
  try {
    const q = new URLSearchParams(location.search).get('wl');
    if (q) {
      const incoming = clean(q.split(',').map(s => { const [id, u] = s.split('.'); return { id, unit: +u || 0 }; }));
      incoming.reverse().forEach(x => { if (!has(x.id)) list.unshift(x); });
      write(); openFromLink = incoming.length > 0;
      const u = new URL(location.href); u.searchParams.delete('wl'); history.replaceState(null, '', u);
    }
  } catch (e) { /* ignore */ }

  /* ---------- small pieces ---------- */
  const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19.6s-6.6-4-8.5-7.9C2.1 8.9 3.7 5.6 6.8 5.6c1.9 0 3.3 1.1 4.2 2.4.5.6.6.6 1 0 .9-1.3 2.3-2.4 4.2-2.4 3.1 0 4.7 3.3 3.3 6.1-1.9 3.9-7.5 7.9-7.5 7.9z"/></svg>';
  const unitOf = (p, i) => unitsFor(p)[Math.min(i || 0, unitsFor(p).length - 1)];

  let toastEl = null, toastT = 0;
  function toast(msg, action, onAction) {
    if (!toastEl) { toastEl = el('div', 'wl-toast'); toastEl.setAttribute('role', 'status'); document.body.append(toastEl); }
    toastEl.replaceChildren(el('span', null, msg));
    if (action) { const b = el('button', 'wl-toast__act', action); b.type = 'button'; b.addEventListener('click', () => { hideToast(); onAction(); }); toastEl.append(b); }
    toastEl.classList.remove('is-on'); void toastEl.offsetWidth; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(hideToast, 3800);
  }
  const hideToast = () => toastEl && toastEl.classList.remove('is-on');

  /* a heart for one home; `getUnit` reads the bedroom type being looked at when it's tapped */
  const hearts = new Set();
  function heart(id, getUnit, cls) {
    const p = byId[id];
    const b = el('button', `wlh ${cls || ''}`); b.type = 'button';
    b.innerHTML = SVG;
    b.dataset.wl = id;
    b.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (has(id)) {
        const prev = list.find(x => x.id === id).unit;
        remove(id);
        toast(`Removed ${p.name}`, 'Undo', () => add(id, prev));
      } else {
        add(id, getUnit ? getUnit() : 0);
        b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
        toast('Saved to your wishlist', 'View', open);
      }
    });
    hearts.add(b); paintHeart(b);
    return b;
  }
  function paintHeart(b) {
    const on = has(b.dataset.wl), n = byId[b.dataset.wl].name;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? `Remove ${n} from wishlist` : `Save ${n} to wishlist`);
    b.classList.toggle('is-on', on);
    const t = b.querySelector('.wlh__text'); if (t) t.textContent = on ? 'Saved to wishlist' : 'Save to wishlist';
  }
  subs.add(() => hearts.forEach(b => b.isConnected ? paintHeart(b) : hearts.delete(b)));

  /* ---------- where hearts go ---------- */
  function attach() {
    // results cards
    document.querySelectorAll('.home[data-id] .home__media').forEach(m => {
      if (m.querySelector('.wlh')) return;
      const card = m.closest('.home');
      m.append(heart(card.dataset.id, () => +card.dataset.unit || 0, 'wlh--card'));
    });
    // map view card photo (AZ.mapView)
    document.querySelectorAll('.mv__thumb[data-id]').forEach(t => { if (!t.querySelector('.wlh')) t.append(heart(t.dataset.id, () => 0, 'wlh--card')); });
    // home detail panel header, next to close
    const dp = document.getElementById('detail');
    const top = dp && dp.querySelector('.hp__top');
    if (top && dp.dataset.id && !top.querySelector('.wlh')) {
      const close = top.querySelector('.hp__close');
      const wrap = el('div', 'wl-hpwrap');
      const h = heart(dp.dataset.id, () => +dp.dataset.unit || 0, 'wlh--circ');
      close.replaceWith(wrap); wrap.append(h, close);
    }
    // project page price card
    const heroActs = document.querySelector('.pd__heroActs[data-id]');   // project page hero: a round heart beside Share
    if (heroActs && !heroActs.querySelector('.wlh')) heroActs.append(heart(heroActs.dataset.id, () => +heroActs.dataset.unit || 0, 'pd__circ pd__heart'));
    const card = document.querySelector('.pj__card[data-id], .pj__actions[data-id]:not(.pd__heroActs)');
    if (card && !card.querySelector('.wlh')) {
      const b = heart(card.dataset.id, () => +card.dataset.unit || 0, 'wlh--wide hp__btn pj__cta');
      b.insertAdjacentHTML('beforeend', '<span class="wlh__text"></span>'); paintHeart(b);
      const reg = card.querySelector('.hp__btn--solid');
      (reg ? reg.nextElementSibling : null) ? card.insertBefore(b, reg.nextElementSibling) : card.append(b);
    }
    // home page: Azizi Venice slide
    const slides = document.querySelector('.slides');
    if (slides && !slides.querySelector('.wlh'))   // one heart per slide's project; only the shown slide's heart is visible
      [...slides.querySelectorAll('.slide[data-pj]')].map(s => s.dataset.pj).filter((id, i, a) => byId[id] && a.indexOf(id) === i)
        .forEach((id, i) => { const h = heart(id, () => 0, 'wlh--slide'); if (i) h.classList.add('is-off'); slides.append(h); });
  }
  new MutationObserver(() => attach()).observe(document.body, { childList: true, subtree: true });
  attach();

  /* ---------- nav: "Wishlist (n)" on desktop, a heart with a badge in the phone header ---------- */
  const counts = new Set();
  const navActs = document.querySelector('.nav__actions');
  let navLink = null;
  if (navActs) {
    navLink = el('a', 'nav__action wl-nav'); navLink.href = '#wishlist'; navLink.dataset.label = 'Wishlist';
    navLink.innerHTML = '<span class="nav__icon"><img class="on-dark" src="assets/icon-heart-light.svg" alt=""><img class="on-light" src="assets/icon-heart-dark.svg" alt=""></span>Wishlist';
    const c = el('b', 'wl-count'); c.setAttribute('aria-hidden', 'true'); navLink.append(c); counts.add(c);
    navLink.addEventListener('click', e => { e.preventDefault(); open(); });
    const after = navActs.dataset.wlAfter === 'search' && navActs.querySelector('a[href="#search"]');
    if (after) after.after(navLink); else navActs.prepend(navLink);
  }
  const addPhoneHeart = () => {
    const bar = document.querySelector('.mnav');
    if (!bar || bar.querySelector('.mnav__wl')) return;
    const b = el('button', 'mnav__wl'); b.type = 'button'; b.setAttribute('aria-label', 'Wishlist');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.5 18C9.53444 15.6187 6 13.5694 6 10.5139C6 8.57318 7.74603 7 9.9 7C10.875 7 11.7477 7.33361 12.5 7.91667C13.2523 7.33361 14.125 7 15.1 7C17.254 7 19 8.57318 19 10.5139C19 13.5694 15.4656 15.6187 12.5 18Z"/></svg>';   // Figma 961:6003 header heart
    const c = el('b', 'wl-count'); c.setAttribute('aria-hidden', 'true'); b.append(c); counts.add(c);
    b.addEventListener('click', open);
    const right = bar.querySelector('.mnav__r');
    if (right) right.append(b); else bar.insertBefore(b, bar.querySelector('.mnav__burger'));
    paintCounts();
  };
  function paintCounts() {
    counts.forEach(c => { c.textContent = list.length; c.hidden = !list.length; });
    if (navLink) navLink.setAttribute('aria-label', `Wishlist, ${list.length} saved`);
  }
  subs.add(paintCounts); paintCounts();
  document.addEventListener('DOMContentLoaded', addPhoneHeart);
  if (document.readyState !== 'loading') setTimeout(addPhoneHeart, 0);

  /* ---------- the wishlist panel ---------- */
  const dim = el('div', 'wl-dim'); dim.hidden = true;
  const panel = el('aside', 'wl'); panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'wlTitle');
  document.body.append(dim, panel);
  let isOpen = false, lastFocus = null, hideT = 0;

  function open() {
    if (isOpen) return;
    isOpen = true; lastFocus = document.activeElement;
    render();
    clearTimeout(hideT);
    dim.hidden = false; panel.hidden = false;
    document.body.classList.add('wl-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add('is-open'); panel.classList.add('is-open'); }));
    setTimeout(() => { const x = panel.querySelector('.wl__x'); x && x.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    dim.classList.remove('is-open'); panel.classList.remove('is-open');
    document.body.classList.remove('wl-lock');
    hideT = setTimeout(() => { dim.hidden = true; panel.hidden = true; }, 520);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  dim.addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen && !document.querySelector('dialog[open]')) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  }, true);
  subs.add(() => isOpen && render());

  function goProject(id, unit) {
    const q = [...document.querySelectorAll('.turn__q')].pop();
    const data = { aziziProject: id, unit: unit || 0, back: q ? q.textContent.replace(/^“|”$/g, '') : '' };
    try { window.name = JSON.stringify(Object.assign(data, { aziziWL: list })); } catch (e) { /* ignore */ }
    try { sessionStorage.setItem('azizi.project', JSON.stringify(data)); } catch (e) { /* storage blocked */ }
    window.location.href = 'project.html';
  }

  function render() {
    const n = list.length;
    const head = el('div', 'wl__head');
    const t = el('div');
    const h = el('h2', 'wl__title grad-text grad-brown', 'Wishlist'); h.id = 'wlTitle';
    t.append(h, el('p', 'wl__sub', n ? `${n} ${n === 1 ? 'home' : 'homes'} saved on this device` : 'Nothing saved yet'));
    const x = el('button', 'wl__x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close wishlist'); x.addEventListener('click', close);
    head.append(t, x);

    const body = el('div', 'wl__list');
    if (!n) {
      const empty = el('div', 'wl__empty');
      const icon = el('span', 'wl__emptyIcon'); icon.innerHTML = SVG;
      empty.append(icon, el('p', 'wl__emptyTitle', 'Keep the homes you love here'),
        el('p', 'wl__emptyText', 'Tap the heart on any home to save it. Your wishlist stays on this device, ready to compare or share.'));
      const go = el('a', 'hp__btn', 'Start a search'); go.href = 'index.html';
      go.addEventListener('click', e => {
        const s = document.querySelector('.nav__action[href="#search"]');
        if (s && document.getElementById('searchInput')) { e.preventDefault(); close(); setTimeout(() => s.click(), 300); }
      });
      empty.append(go); body.append(empty);
    }
    list.forEach(item => {
      const p = byId[item.id], u = unitOf(p, item.unit);
      const row = el('div', 'wl__item');
      const im = el('img'); im.src = p.img; im.alt = ''; im.loading = 'lazy';
      const txt = el('div', 'wl__txt');
      const price = el('p', 'wl__price'); price.append(`${u.label} from `, el('b', null, aed(u.price)));
      txt.append(el('p', 'wl__area', p.area), el('p', 'wl__name', p.name), price,
        el('p', 'wl__facts', [p.handover ? AZ.hoText(p) : (p.typeLabel || `${p.type}s`), p.metro != null ? AZ.metroText(p) : null].filter(Boolean).join(' · ')));
      const links = el('div', 'wl__links');
      const v = el('button', 'wl__link', 'View details'); v.type = 'button'; v.addEventListener('click', () => goProject(p.id, item.unit));
      const r = el('button', 'wl__link wl__link--rm', 'Remove'); r.type = 'button';
      r.addEventListener('click', () => { const prev = item.unit; remove(p.id); toast(`Removed ${p.name}`, 'Undo', () => add(p.id, prev)); });
      links.append(v, r); txt.append(links);
      const on = picked.includes(p.id);
      const c = el('button', 'wl__cmp'); c.type = 'button';
      c.setAttribute('aria-pressed', String(on)); c.setAttribute('aria-label', `Compare ${p.name}`); c.title = 'Compare';
      c.addEventListener('click', () => {
        const i = picked.indexOf(p.id);
        if (i >= 0) picked.splice(i, 1); else { if (picked.length >= MAX_CMP) { window.AZCompareFull(); return; } picked.push(p.id); }
        render();
      });
      row.append(im, txt, c);
      body.append(row);
    });

    const foot = el('div', 'wl__foot');
    const share = el('button', 'wl__share', 'Share list'); share.type = 'button'; share.disabled = !n;
    share.addEventListener('click', shareList);
    const cmp = el('button', 'hp__btn wl__btn', `Compare (${picked.length})`); cmp.type = 'button'; cmp.disabled = picked.length < 2;
    cmp.title = picked.length < 2 ? 'Tick two or three homes to compare' : '';
    cmp.addEventListener('click', compare);
    const reg = el('button', 'hp__btn hp__btn--solid wl__btn wl__btn--main', root.classList.contains('ph') ? 'Register interest' : 'Register interest in all'); reg.type = 'button'; reg.disabled = !n;
    reg.addEventListener('click', registerAll);
    const row = el('div', 'wl__row'); row.append(cmp, reg);
    foot.append(share, row);
    if (n === 1) foot.append(el('p', 'wl__hint', 'Save one more home to compare.'));

    panel.replaceChildren(el('div', 'wl__grab'), head, body, foot);
  }

  /* ---------- share ---------- */
  function shareList() {
    const url = new URL('index.html', location.href);
    url.search = ''; url.hash = '';
    url.searchParams.set('wl', list.map(x => `${x.id}.${x.unit}`).join(','));
    const s = url.toString();
    const fallback = () => {
      const i = el('textarea'); i.value = s; i.setAttribute('readonly', ''); i.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
      document.body.append(i); i.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      i.remove();
      toast(ok ? 'Link copied — anyone with it sees this list' : 'Couldn’t copy the link here');
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(() => toast('Link copied — anyone with it sees this list'), fallback);
    else fallback();
  }

  /* ---------- compare (same table as the results page) ---------- */
  let cmpDlg = null;
  function compare() {
    const items = picked.map(id => list.find(x => x.id === id)).filter(Boolean);
    if (items.length < 2) return;
    if (!cmpDlg) {
      cmpDlg = el('dialog', 'cmp wl-cmp'); cmpDlg.setAttribute('aria-labelledby', 'wlCmpTitle');
      cmpDlg.addEventListener('click', e => { if (e.target === cmpDlg) cmpDlg.close(); });
      document.body.append(cmpDlg);
    }
    const head = el('div', 'cmp__head');
    const ttl = el('h2', 'cmp__title grad-text grad-brown', 'Side by side'); ttl.id = 'wlCmpTitle';
    const x = el('button', 'cmp__close', 'Close'); x.type = 'button'; x.addEventListener('click', () => cmpDlg.close());
    head.append(ttl, x);
    const ps = items.map(it => ({ p: byId[it.id], u: unitOf(byId[it.id], it.unit) }));
    const t = el('table'), th = el('thead'), hr = el('tr');
    hr.append(el('th'));
    ps.forEach(({ p }) => { const c = el('th'); const im = el('img'); im.src = p.img; im.alt = ''; c.append(im, p.name); hr.append(c); });
    th.append(hr); t.append(th);
    const rows = [
      ['Your pick', ({ u }) => `${u.label} · ${aed(u.price)}`, 'min', ({ u }) => u.price],
      ['Bedrooms', ({ p }) => AZ.bedsText(p.beds)],
      ['Handover', ({ p }) => p.handover || 'On request'],
      ['Metro', ({ p }) => p.metro != null ? `${p.metro} min` : 'On request', 'min', ({ p }) => p.metro ?? 1e3],
      ['Area', ({ p }) => p.area],
      ['Waterfront', ({ p }) => p.waterfront == null ? 'On request' : p.waterfront ? 'Yes' : '—'],
      ['Schools nearby', ({ p }) => p.family == null ? 'On request' : p.family ? 'Within 10 min' : '—'],
      ['Pool', ({ p }) => p.pool == null ? 'On request' : p.pool ? 'Yes' : '—'],
    ];
    const tb = el('tbody');
    rows.forEach(([label, fmt, best, val]) => {
      const tr = el('tr'); tr.append(el('th', null, label));
      const bv = best ? Math.min(...ps.map(val)) : null;
      ps.forEach(x => tr.append(el('td', best && val(x) === bv ? 'is-best' : null, fmt(x))));
      tb.append(tr);
    });
    t.append(tb);
    const bodyEl = el('div', 'cmp__body'); bodyEl.append(t);
    cmpDlg.replaceChildren(head, bodyEl);
    cmpDlg.showModal();
  }

  /* ---------- register interest in every saved home (prototype: nothing is sent) ---------- */
  let riDlg = null;
  function registerAll() {
    if (!list.length) return;
    if (!riDlg) {
      riDlg = el('dialog', 'ri wl-ri'); riDlg.setAttribute('aria-labelledby', 'wlRiTitle');
      riDlg.addEventListener('click', e => { if (e.target === riDlg) riDlg.close(); });
      document.body.append(riDlg);
    }
    const head = el('div', 'ri__head'), t = el('div');
    const ttl = el('h2', 'ri__title grad-text grad-brown', 'Your wishlist'); ttl.id = 'wlRiTitle';
    t.append(el('p', 'hp__lab', 'Register interest'), ttl,
      el('p', 'ri__sub', `One message to an Azizi advisor about the ${list.length === 1 ? 'home' : `${list.length} homes`} you saved.`));
    const x = el('button', 'ri__close', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => riDlg.close());
    head.append(t, x);

    const form = el('form', 'ri__form'); form.noValidate = true;
    const homes = el('div', 'wl-ri__homes');
    const boxes = list.map(item => {
      const p = byId[item.id], u = unitOf(p, item.unit);
      const l = el('label', 'wl-ri__home'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = true; cb.value = p.id;
      const im = el('img'); im.src = p.img; im.alt = '';
      const s = el('span'); s.append(el('b', null, p.name), el('small', null, `${u.label} · from ${aed(u.price)}`));
      l.append(cb, im, s); homes.append(l);
      return { cb, p, u };
    });
    const field = (label, input, hint) => { const l = el('label', 'ri__field'); l.append(el('span', null, label), input); if (hint) l.append(el('small', null, hint)); return l; };
    const mk = (type, name, ac) => { const i = el('input'); i.type = type; i.name = name; i.required = true; if (ac) i.autocomplete = ac; return i; };
    const name = mk('text', 'name', 'name'), phone = mk('tel', 'phone', 'tel'), email = mk('email', 'email', 'email');
    const how = el('div', 'ri__how');
    ['WhatsApp', 'Call', 'Email'].forEach((m, i) => {
      const l = el('label', 'ri__radio'); const r = el('input'); r.type = 'radio'; r.name = 'contact'; r.value = m; if (!i) r.checked = true;
      l.append(r, el('span', null, m)); how.append(l);
    });
    const consent = el('label', 'ri__consent'); const ok = el('input'); ok.type = 'checkbox'; ok.required = true;
    consent.append(ok, el('span', null, 'I agree to be contacted by Azizi about these homes.'));
    const err = el('p', 'ri__err'); err.setAttribute('role', 'alert');
    const send = el('button', 'hp__btn hp__btn--solid ri__send', 'Register interest'); send.type = 'submit';
    const grid = el('div', 'ri__grid');
    grid.append(field('Full name', name), field('Mobile number', phone, 'With country code, e.g. +971'), field('Email', email));
    const homesWrap = el('div'); homesWrap.append(el('span', 'ri__legend', 'Homes'), homes);
    const howWrap = el('div'); howWrap.append(el('span', 'ri__legend', 'Preferred contact'), how);
    form.append(homesWrap, grid, howWrap, consent, err, send);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const chosen = boxes.filter(b => b.cb.checked);
      if (!chosen.length) { err.textContent = 'Please keep at least one home ticked.'; boxes[0].cb.focus(); return; }
      const missing = [[name, 'your name'], [phone, 'a mobile number'], [email, 'a valid email']].find(([i]) => !i.value.trim() || !i.checkValidity());
      if (missing) { err.textContent = `Please add ${missing[1]}.`; missing[0].focus(); return; }
      if (!ok.checked) { err.textContent = 'Please tick the box so an advisor can contact you.'; ok.focus(); return; }
      const first = name.value.trim().split(/\s+/)[0];
      const via = ({ WhatsApp: 'WhatsApp', Call: 'phone', Email: 'email' })[how.querySelector('input:checked').value];
      const done = el('div', 'ri__done');
      const names = chosen.map(b => `${b.u.label} at ${b.p.name}`);
      const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
      done.append(el('p', 'ri__title grad-text grad-brown', `Thank you, ${first}.`),
        el('p', 'ri__sub', `An Azizi advisor would contact you by ${via} about ${joined}.`),
        el('p', 'hp__fine', 'Prototype — this form isn’t connected, so nothing was sent.'));
      const fin = el('button', 'hp__btn', 'Done'); fin.type = 'button'; fin.addEventListener('click', () => riDlg.close());
      done.append(fin); form.replaceWith(done); fin.focus();
    });
    riDlg.replaceChildren(head, form);
    riDlg.showModal();
    name.focus();
  }

  window.AZWish = { open, close, has, add, remove, list: () => list.slice(), toast };
  /* shared message when a fourth home is ticked for compare */
  window.AZCompareFull = () => toast('Sorry, you can compare up to 3 homes at a time. Remove one to add another.');
  if (openFromLink) setTimeout(open, 700);
})();
