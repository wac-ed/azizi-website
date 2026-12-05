{
  const root = document.documentElement;
  const fit = () => root.style.setProperty('--zoom', Math.min(window.innerWidth, 2560) / 1920);
  fit();
  window.addEventListener('resize', fit);

  const { byId, BOOK_URL, el, aed, bedsText, unitsFor, sections: S, registerInterest } = window.AZ;

  /* which project: handed over from the results page */
  let data = null;
  try { const w = JSON.parse(window.name || '{}'); if (w && w.aziziProject) data = w; } catch (e) { /* not ours */ }
  if (!data) { try { data = JSON.parse(sessionStorage.getItem('azizi.project') || 'null'); } catch (e) { /* storage blocked */ } }
  const p = byId[data && data.aziziProject] || byId.venice;
  const backQ = (data && data.back) || '';
  const st = { unit: Math.min((data && data.unit) || 0, unitsFor(p).length - 1), plan: 0, yieldPct: 7 };
  document.title = `${p.name} — Azizi`;

  const goBack = () => {
    if (backQ) {
      try { window.name = JSON.stringify({ aziziAsk: backQ }); } catch (e) { /* ignore */ }
      try { sessionStorage.setItem('azizi.ask', backQ); } catch (e) { /* ignore */ }
    }
    window.location.href = 'ai.html';
  };

  /* hero */
  const hero = document.getElementById('pjHero');
  const img = el('img', 'pj__img'); img.src = p.img; img.alt = p.name;
  const back = el('button', 'pj__back', backQ ? '← Back to results' : '← Back to Ask AI'); back.type = 'button';
  back.addEventListener('click', goBack);
  const txt = el('div', 'pj__heroText');
  txt.append(el('p', 'eyebrow', p.area), el('h1', 'pj__name grad-text grad-hero', p.name),
    el('p', 'pj__facts', `${bedsText(p.beds)} · ${p.type}s · ${p.handover === 'Ready' ? 'Ready to move' : `Handover ${p.handover}`} · ${p.metro} min to metro`));
  const price = el('div', 'pj__price');
  price.append(el('p', 'eyebrow', 'Starting from'), el('p', 'pj__priceVal', aed(p.from)));
  if (!p.real) price.append(el('span', 'hp__badge pj__badge', 'Sample listing'));
  hero.append(img, el('span', 'pj__shade'), back, txt, price);

  const main = document.getElementById('pjMain');
  const aside = document.getElementById('pjAside');
  const SECTIONS = [['overview', 'Overview'], ['plan', 'Payment plan'], ['invest', 'Investment']];

  function render() {
    const y = window.scrollY;
    main.replaceChildren();
    SECTIONS.forEach(([k, title]) => {
      const s = el('section', 'pj__sec'); s.id = `sec-${k}`;
      s.append(el('p', 'eyebrow eyebrow--brown', title));
      const heads = { overview: `Life at ${p.name}`, plan: 'What you’d pay, and when', invest: 'As an investment' };
      s.append(el('h2', 'pj__h grad-text grad-brown', heads[k]));
      const body = el('div', 'pj__body');
      if (k === 'overview') {
        body.append(el('p', 'pj__intro', `${p.name} brings ${p.type.toLowerCase()} living to ${p.area}, with ${bedsText(p.beds).replace(' BR', '-bedroom')} homes${p.waterfront ? ' by the water' : ''}, ${p.metro} minutes from the metro${p.pool ? ' and a residents’ pool' : ''}. ${p.handover === 'Ready' ? 'It is ready to move into today.' : `Handover is scheduled for ${p.handover}.`}`));
        body.append(...S.overview(p));
      }
      if (k === 'plan') body.append(...S.plan(p, st, render));
      if (k === 'invest') body.append(...S.invest(p, st, render, '#sec-invest .hp__slider input'));
      s.append(body);
      main.append(s);
    });

    aside.replaceChildren();
    const card = el('div', 'pj__card');
    card.append(el('p', 'hp__lab', p.area), el('p', 'pj__cardName', p.name));
    const u = unitsFor(p)[st.unit];
    const pr = el('p', 'pj__cardPrice'); pr.append(`${u.label} from `, el('b', null, aed(u.price)));
    card.append(pr);
    const chips = el('div', 'hp__chips');
    unitsFor(p).forEach((x, i) => {
      const b = el('button', 'hp__chip', x.label); b.type = 'button';
      b.setAttribute('aria-pressed', String(i === st.unit));
      b.addEventListener('click', () => { st.unit = i; render(); });
      chips.append(b);
    });
    card.append(chips);
    const reg = el('button', 'hp__btn hp__btn--solid pj__cta', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => registerInterest(p, st.unit));
    const book = el('a', 'hp__btn pj__cta', 'Book a consultation →'); book.href = BOOK_URL; book.target = '_blank'; book.rel = 'noopener';
    card.append(reg, book);
    const jump = el('nav', 'pj__jump'); jump.setAttribute('aria-label', 'On this page');
    SECTIONS.forEach(([k, t]) => {
      const a = el('a', null, t); a.href = `#sec-${k}`;
      a.addEventListener('click', e => { e.preventDefault(); document.getElementById(`sec-${k}`).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      jump.append(a);
    });
    aside.append(card, jump);
    window.scrollTo({ top: y, behavior: 'instant' });
  }
  render();
}
