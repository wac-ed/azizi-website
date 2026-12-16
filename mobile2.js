/* Phone layout v2 (Figma "For Review – Mobile" 1127:20844, v1.44.0) — add-on: remove this script and mobile2.css to take it out.
   Phones only (html.ph). Text stays as on desktop; this only moves things where the phone design puts them:
   - header: menu + search on the left, logo in the middle, EN + AED on the right; the wishlist heart moves to a bottom bar
   - bottom bar (Home · Wishlist · Call us · WhatsApp) on the home and listing pages
   - footer link groups fold open and closed (Explore open)
   - home: the gallery photos become a swipe row between the heading and the text; the journal's lead story joins the row
   Every move is undone when the page leaves the phone layout (rotate / resize). */
(() => {
  const root = document.documentElement;
  const isPh = () => root.classList.contains('ph');
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const undo = [];                          // functions that put things back
  const move = (node, parent, before) => {  // remember where a node was, then move it
    if (!node || !parent) return;
    const p = node.parentNode, nx = node.nextSibling;
    parent.insertBefore(node, before || null);
    undo.push(() => { if (p) p.insertBefore(node, nx && nx.parentNode === p ? nx : null); else node.remove(); });
  };

  /* ---------- header ---------- */
  function header() {
    const bar = document.querySelector('.mnav');
    if (!bar) return false;
    const l = bar.querySelector('.mnav__l'), r = bar.querySelector('.mnav__r');
    const find = bar.querySelector('.mnav__find'), lang = bar.querySelector('.mnav__lang');
    if (find) move(find, l);
    if (lang) move(lang, r);
    const prefs = document.querySelectorAll('.nav__pref');
    if (prefs[1]) {                           // currency, next to the language: the same as the desktop header
      const curTxt = prefs[1].textContent.trim();
      const cur = el('button', 'mnav__lang mnav__cur', `<span>${curTxt}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10.9764 10.0006L6.85156 5.87577L8.03006 4.69727L13.3334 10.0006L8.03006 15.3038L6.85156 14.1253L10.9764 10.0006Z"/></svg>`);
      cur.type = 'button'; cur.setAttribute('aria-label', `Currency: ${curTxt}`);
      cur.addEventListener('click', () => prefs[1].click());
      r.append(cur); undo.push(() => cur.remove());
    }
    return true;
  }

  /* ---------- bottom bar ---------- */
  const ICON = {
    home: '<svg viewBox="0 0 24 24"><path d="M5 10.5 12 5l7 5.5V19h-4.5v-5h-5v5H5z"/></svg>',
    wish: '<svg viewBox="0 0 24 24"><path d="M12.5 18C9.53444 15.6187 6 13.5694 6 10.5139C6 8.57318 7.74603 7 9.9 7C10.875 7 11.7477 7.33361 12.5 7.91667C13.2523 7.33361 14.125 7 15.1 7C17.254 7 19 8.57318 19 10.5139C19 13.5694 15.4656 15.6187 12.5 18Z"/></svg>',
    call: '<svg viewBox="0 0 24 24"><path class="f" d="M8.2 6.5c.4-.4 1-.4 1.3 0l1.6 2c.3.4.3.9 0 1.2l-.9 1c.7 1.4 1.8 2.5 3.2 3.2l1-.9c.4-.3.9-.3 1.2 0l2 1.6c.4.3.4.9 0 1.3l-1 1.1c-.6.6-1.5.8-2.3.5-3.3-1.2-5.9-3.8-7.1-7.1-.3-.8-.1-1.7.5-2.3z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path class="f" d="M12 4.5a7.4 7.4 0 0 0-6.4 11.2l-1 3.6 3.7-1A7.4 7.4 0 1 0 12 4.5zm0 13.5c-1.1 0-2.2-.3-3.1-.9l-.2-.1-2.2.6.6-2.1-.1-.2A6.1 6.1 0 1 1 12 18zm3.4-4.6c-.2-.1-1.1-.5-1.3-.6-.2-.1-.3-.1-.4.1l-.6.7c-.1.1-.2.1-.4 0-.2-.1-.8-.3-1.5-.9-.6-.5-.9-1.1-1-1.3-.1-.2 0-.3.1-.4l.3-.3.2-.3v-.3l-.6-1.4c-.1-.4-.3-.3-.4-.3h-.4a.7.7 0 0 0-.5.2c-.2.2-.7.7-.7 1.6s.7 1.9.8 2c.1.1 1.4 2.1 3.3 2.9 1.6.6 1.9.5 2.3.5.4 0 1.1-.5 1.3-.9.2-.4.2-.8.1-.9l-.3-.2z"/></svg>',
  };
  function bottomBar() {
    if ((document.body.classList.contains('ai-page') && !document.body.classList.contains('sr-page')) || document.getElementById('pjPage')) return;   // Ask Azizi has its own dock; the project page has its enquiry bar
    const navActs = [...document.querySelectorAll('.nav__action')];
    const call = navActs.find(a => /call/i.test(a.textContent)), wa = navActs.find(a => /whats/i.test(a.textContent));
    const bb = el('nav', 'mbar'); bb.setAttribute('aria-label', 'Quick links');
    const item = (key, label, on, href) => {
      const a = el(href ? 'a' : 'button', 'mbar__i', `${ICON[key]}<span>${label}</span>`);
      if (href) a.href = href; else a.type = 'button';
      if (on) a.addEventListener('click', e => { e.preventDefault(); on(); });
      bb.append(a); return a;
    };
    item('home', 'Home', null, 'index.html');
    const w = item('wish', 'Wishlist', () => { const h = document.querySelector('.mnav__wl'); if (h) h.click(); });
    const cnt = el('b', 'mbar__n'); w.append(cnt);
    const paint = () => { const s = document.querySelector('.mnav__wl .wl-count'); cnt.textContent = s ? s.textContent : ''; cnt.hidden = !s || s.hidden || !+s.textContent; };
    const ob = new MutationObserver(paint);
    const watch = () => { const s = document.querySelector('.mnav__wl .wl-count'); if (s) { ob.observe(s, { childList: true, characterData: true, subtree: true, attributes: true }); paint(); } else setTimeout(watch, 200); };
    watch();
    item('call', 'Call us', call ? () => call.click() : null, call ? null : 'tel:');
    item('wa', 'WhatsApp', wa ? () => wa.click() : null, wa ? null : '#');
    document.body.append(bb); root.classList.add('has-mbar');
    undo.push(() => { bb.remove(); ob.disconnect(); root.classList.remove('has-mbar'); });
  }

  /* ---------- footer: fold-open link groups ---------- */
  function footer() {
    document.querySelectorAll('.foot__col').forEach((col, i) => {
      const h = col.querySelector('.foot__h'); if (!h) return;
      const btn = el('button', 'foot__acc', `<span>${h.textContent}</span><i aria-hidden="true"></i>`);
      btn.type = 'button';
      const links = el('div', 'foot__links');
      [...col.querySelectorAll('a')].forEach(a => move(a, links));
      const set = open => { col.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
      btn.addEventListener('click', () => set(!col.classList.contains('is-open')));
      h.hidden = true;
      col.append(btn, links); set(i === 0);
      undo.push(() => { btn.remove(); links.remove(); h.hidden = false; col.classList.remove('is-open'); });
    });
  }

  /* ---------- headings: the desktop line breaks become spaces on phones ---------- */
  function breaks() {
    document.querySelectorAll('.about__heading .h-display br, .burj__heading .h-display br, .book__title br').forEach(br => {
      const sp = document.createTextNode(' '); br.replaceWith(sp); undo.push(() => sp.replaceWith(br));
    });
  }

  /* ---------- home: gallery swipe row, journal row ---------- */
  function home() {
    const gal = document.querySelector('.gallery');
    if (gal) {
      const copy = gal.querySelector('.gallery__copy'), body = gal.querySelector('.gallery__body');
      const row = el('div', 'mgal'), track = el('div', 'mgal__track scroller'), cap = el('p', 'mgal__cap');
      row.append(track);
      const figs = [...gal.querySelectorAll('figure.gtile')];
      figs.forEach(f => { move(f, track); const im = f.querySelector('img'); if (im) im.loading = 'eager'; });
      move(row, copy, body); move(cap, copy, body);
      const capOf = f => { const c = f.querySelector('figcaption'); return c ? c.textContent.replace(/\s*\n\s*/g, ' ').replace(/(\S)(Palm|Meydan|Dubai South)/, '$1 | $2') : (f.querySelector('img').alt || ''); };
      const pick = () => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = figs[0], d = 1e9;
        figs.forEach(f => { const c = f.offsetLeft + f.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < d) { d = dd; best = f; } });
        figs.forEach(f => f.classList.toggle('is-mid', f === best));
        cap.textContent = capOf(best);
      };
      track.addEventListener('scroll', pick, { passive: true });
      requestAnimationFrame(() => { const f = figs[0]; track.scrollLeft = f.offsetLeft - (track.clientWidth - f.offsetWidth) / 2; pick(); });
      undo.push(() => track.removeEventListener('scroll', pick));
    }
    const lead = document.querySelector('.journal .post--lead'), jt = document.getElementById('jTrack');
    if (lead && jt) { move(lead, jt, jt.firstChild); requestAnimationFrame(() => { jt.scrollLeft = 0; }); }
  }

  /* ---------- listing: the grid / map switch beside the title, Filters at the end of the tabs ---------- */
  function listing() {
    const head = document.querySelector('.sr__head'), view = document.getElementById('srView'), cols = document.getElementById('srCols'), all = document.getElementById('srAll');
    if (!head) return;
    if (view) move(view, head);
    if (all && cols) move(all, cols.parentNode, cols.nextSibling);
  }

  /* ---------- project page: section tabs under the header, a counter under the gallery ---------- */
  function project() {
    const page = document.getElementById('pjPage');
    if (!page) return;
    const go = el => el && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    const T = [['Overview', () => window.scrollTo({ top: 0, behavior: 'smooth' }), page.querySelector('.pd__hero')], ['Gallery', 'sec-gallery'], ['Amenities', 'sec-amenities'],
      ['Units', 'sec-units'], ['Payment', 'sec-money'], ['Progress', 'sec-progress'], ['Location', 'sec-location']];
    const bar = el('nav', 'pd-mtabs'); bar.setAttribute('aria-label', 'Sections');
    const items = T.map(([label, id, node]) => {
      const sec = node || document.getElementById(id);
      if (!sec) return null;
      const b = el('button', null, label); b.type = 'button';
      b.addEventListener('click', () => typeof id === 'function' ? id() : go(sec));
      bar.append(b); return [b, sec];
    }).filter(Boolean);
    document.body.append(bar); root.classList.add('has-ptabs');
    const mark = () => {
      let cur = items[0];
      items.forEach(it => { if (it[1].getBoundingClientRect().top - 110 <= 0) cur = it; });
      items.forEach(it => it[0].setAttribute('aria-current', String(it === cur)));
      const b = cur[0]; if (b.offsetLeft < bar.scrollLeft || b.offsetLeft + b.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' });
    };
    window.addEventListener('scroll', mark, { passive: true }); mark();
    undo.push(() => { bar.remove(); root.classList.remove('has-ptabs'); window.removeEventListener('scroll', mark); });
    const tr = page.querySelector('.pd__gtrack');
    if (tr) {
      const n = tr.children.length, c = el('div', 'pd__gcount', '<i><b></b></i><span></span>');
      const b = c.querySelector('b'), s = c.querySelector('span');
      b.style.width = `${100 / n}%`;
      const paint = () => { const i = Math.min(n - 1, Math.round(tr.scrollLeft / Math.max(1, (tr.scrollWidth - tr.clientWidth)) * (n - 1))); s.textContent = `${i + 1} / ${n}`; b.style.transform = `translateX(${i * 100}%)`; };
      tr.after(c); tr.addEventListener('scroll', paint, { passive: true }); paint();
      undo.push(() => { c.remove(); tr.removeEventListener('scroll', paint); });
    }
  }

  let on = false;
  function apply() {
    if (isPh() === on) return;
    on = isPh();
    if (on) { header(); bottomBar(); footer(); breaks(); home(); listing(); project(); }
    else { while (undo.length) undo.pop()(); }
  }
  const start = () => { apply(); new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['class'] }); };
  // the header and the wishlist heart are added by mnav.js / wishlist.js on load: wait for them
  let tries = 0;
  const ready = () => ((document.querySelector('.mnav') && document.querySelector('.mnav__wl')) || ++tries > 60) ? start() : setTimeout(ready, 50);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
