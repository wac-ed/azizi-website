/* Scroll reveals (v1.31.0), shared by every page.
   Pages only add the classes (.reveal, .reveal-fade, .grow, .reveal-media, with --d for the stagger);
   this switches each one on (.in) the first time it comes into view. The look lives in styles.css.
   AZReveal(scope) watches everything not yet shown inside scope (default: the whole page); call it again
   after adding content. Reduced motion: styles.css shows everything at once. */
(() => {
  const show = el => el.classList.add('in');
  const io = 'IntersectionObserver' in window && new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  window.AZReveal = (scope = document) =>
    scope.querySelectorAll('.reveal:not(.in), .reveal-fade:not(.in), .grow:not(.in)').forEach(el => (io ? io.observe(el) : show(el)));
})();
