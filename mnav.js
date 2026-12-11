/* Phone header: logo + hamburger, and a full-screen menu.
   Built from the desktop nav, and every item clicks the matching desktop control,
   so the menu does exactly what the desktop nav does. Shown only when <html> has .mobile. */
(() => {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const logo = nav.querySelector('.nav__logo');
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  const bar = el('div', 'mnav');
  const home = el('a', 'mnav__logo');
  home.href = logo ? logo.getAttribute('href') : 'index.html';
  home.setAttribute('aria-label', 'Azizi home');
  home.innerHTML = '<img class="on-light" src="assets/logo-dark.svg" alt="Azizi"><img class="on-dark" src="assets/logo-light.svg" alt="">';
  const burger = el('button', 'mnav__burger', '<span></span><span></span><span></span>');
  burger.type = 'button';
  burger.setAttribute('aria-label', 'Open menu');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-controls', 'mnavSheet');
  /* Figma 961:6003: menu + language on the left, logo in the middle, search + wishlist on the right */
  const left = el('div', 'mnav__l'), right = el('div', 'mnav__r');
  const pref = nav.querySelector('.nav__pref');
  if (pref) {
    const lang = el('button', 'mnav__lang', `<span>${pref.textContent.trim()}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10.9764 10.0006L6.85156 5.87577L8.03006 4.69727L13.3334 10.0006L8.03006 15.3038L6.85156 14.1253L10.9764 10.0006Z"/></svg>`);
    lang.type = 'button';
    lang.setAttribute('aria-label', `Language: ${pref.textContent.trim()}`);
    lang.addEventListener('click', () => pref.click());
    left.append(burger, lang);
  } else left.append(burger);
  const find = [...nav.querySelectorAll('.nav__action')].find(a => /search/i.test(a.textContent));
  if (find) {
    const s = el('button', 'mnav__find', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.8696 14.8696L19 19M15.913 10.9565C15.913 13.6939 13.6939 15.913 10.9565 15.913C8.21911 15.913 6 13.6939 6 10.9565C6 8.21911 8.21911 6 10.9565 6C13.6939 6 15.913 8.21911 15.913 10.9565Z"/></svg>');
    s.type = 'button';
    s.setAttribute('aria-label', 'Search');
    s.addEventListener('click', () => find.click());
    right.append(s);
  }
  bar.append(left, home, right);
  /* Home, listing and project pages (Figma 1127:20845, 1127:21593, 1127:22128): menu + search on the left, language + currency on the right */
  if (document.body.classList.contains('page-home') || document.body.classList.contains('m-shell')) {   // v1.40.0: the listing and project pages too
    bar.classList.add('mnav--home');
    const s = right.querySelector('.mnav__find');
    if (s) left.append(s);
    const lang = left.querySelector('.mnav__lang');
    if (lang) right.append(lang);
    const cur = nav.querySelectorAll('.nav__pref')[1];
    if (cur && lang) {
      const c = lang.cloneNode(true);
      c.querySelector('span').textContent = cur.textContent.trim();
      c.setAttribute('aria-label', `Currency: ${cur.textContent.trim()}`);
      c.addEventListener('click', () => cur.click());
      right.append(c);
    }
  }

  const sheet = el('div', 'mnav__sheet');
  sheet.id = 'mnavSheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Menu');
  const inner = el('div', 'mnav__inner');
  const list = el('nav', 'mnav__list');
  list.setAttribute('aria-label', 'Primary');
  let i = 0;
  const item = (src, cls, label, icon) => {
    const a = el(src.tagName === 'A' ? 'a' : 'button', cls);
    if (a.tagName === 'A') a.href = src.getAttribute('href') || '#'; else a.type = 'button';
    a.style.setProperty('--i', i++);
    a.innerHTML = (icon ? `<img src="${icon}" alt="">` : '') + `<span>${label}</span>` + (src.classList.contains('has-caret') ? '<i class="mnav__chev"></i>' : '');
    a.addEventListener('click', e => {
      e.preventDefault();
      close(false);
      setTimeout(() => src.click(), 260);           // same behaviour as the desktop control
    });
    return a;
  };
  nav.querySelectorAll('.nav__left .nav__link').forEach(src => list.append(item(src, 'mnav__link', src.textContent.trim())));
  const acts = el('div', 'mnav__actions');
  nav.querySelectorAll('.nav__action').forEach(src => {
    const ic = src.querySelector('img.on-light');
    acts.append(item(src, 'mnav__action', src.dataset.label || src.textContent.trim(), ic && ic.getAttribute('src')));
  });
  const prefs = el('div', 'mnav__prefs');
  prefs.style.setProperty('--i', i++);
  nav.querySelectorAll('.nav__pref').forEach(src => {
    const b = el('button', 'mnav__pref', `${src.textContent.trim()}<i class="mnav__chev"></i>`);
    b.type = 'button';
    prefs.append(b);
  });
  inner.append(list, acts, prefs);
  sheet.append(inner);
  document.body.append(sheet, bar);

  // follow the desktop nav's light / dark state (it changes over the hero)
  const sync = () => bar.classList.toggle('is-light', nav.classList.contains('is-light'));
  new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
  sync();
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    document.documentElement.classList.add('mnav-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    setTimeout(() => { const f = list.querySelector('a, button'); f && f.focus({ preventScroll: true }); }, 350);
  }
  function close(refocus = true) {
    document.documentElement.classList.remove('mnav-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    if (refocus && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  burger.addEventListener('click', () => document.documentElement.classList.contains('mnav-open') ? close() : open());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('mnav-open')) close(); });
  // leaving the phone layout (rotate / resize) closes the menu
  new MutationObserver(() => { const h = document.documentElement.classList; if (!h.contains('mobile') && h.contains('mnav-open')) close(false); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
