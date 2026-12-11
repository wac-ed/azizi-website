/* Phone shell shared by Home, the project listing and the project page (v1.40.0): the footer's link
   groups fold away, and the bottom tab bar's Wishlist and Home buttons. Does nothing on desktop
   (html without .ph), where the tab bar is hidden and the footer is unchanged. */
(() => {
  const root = document.documentElement;
  const ph = () => root.classList.contains('ph');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer: Explore, Services and Company fold away on phones (Explore starts open) ---------- */
  const cols = [...document.querySelectorAll('.foot__col')];
  const heads = cols.map(c => c.querySelector('.foot__h'));
  const syncFoot = () => heads.forEach((h, k) => {
    if (!h) return;
    if (ph()) { h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', String(cols[k].classList.contains('is-open'))); }
    else { h.removeAttribute('role'); h.removeAttribute('tabindex'); h.removeAttribute('aria-expanded'); }
  });
  if (cols[0]) cols[0].classList.add('is-open');
  heads.forEach((h, k) => {
    if (!h) return;
    const toggle = () => { if (!ph()) return; const open = cols[k].classList.toggle('is-open'); h.setAttribute('aria-expanded', String(open)); };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
  syncFoot();
  window.addEventListener('resize', syncFoot);

  /* ---------- tab bar: Wishlist opens the same panel as the header heart ---------- */
  const wl = document.querySelector('.mtab [data-mtab="wishlist"]');
  if (wl) wl.addEventListener('click', () => { const b = document.querySelector('.mnav__wl'); if (b) b.click(); });
  const home = document.querySelector('.mtab a[href="#top"]');   // on Home it scrolls up; elsewhere it links to the home page
  if (home) home.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
})();
