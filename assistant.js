/* Ask Azizi — one assistant, one conversation.
   - kind(q): is this a search (find / refine homes), a question to answer, or a request for a person?
   - reply(q, ctx): the answer as DOM (text + cards), from the same project data the search uses.
   - One conversation memory shared by every page (localStorage, carried in window.name when blocked).
   - On pages other than the results page: an "Ask Azizi" button that opens the same conversation in a
     panel (side panel on desktop, full-screen sheet on phones), and on phones a WhatsApp · Call · Ask bar.
   Prototype: answers are written from the project data; nothing is sent anywhere. */
(() => {
  const AZ = window.AZ;
  if (!AZ) return;
  const { PROJECTS, byId, BOOK_URL, el, aed, full, bedsText, unitsFor, plansFor } = AZ;
  const root = document.documentElement;
  const isResults = !!document.getElementById('thread');
  const isProject = document.body.classList.contains('pj-page');
  const isHome = !!document.getElementById('searchInput');

  /* ---------- conversation memory ---------- */
  const KEY = 'azizi.chat';
  const MAX = 40;
  const load = () => {
    try { const v = localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch (e) { /* storage blocked */ }
    try { const w = JSON.parse(window.name || '{}'); if (w && Array.isArray(w.aziziChat)) return w.aziziChat; } catch (e) { /* not ours */ }
    return [];
  };
  let log = load();
  /* For now a refresh starts a clean conversation (set to false to keep it across refreshes again).
     Moving between pages still keeps it, so the results page and the panel stay in step. */
  const RESET_ON_REFRESH = true;
  const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  if (RESET_ON_REFRESH && (nav.type === 'reload' || (performance.navigation && performance.navigation.type === 1))) {
    log = [];
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    try { const w = JSON.parse(window.name || '{}'); if (w && typeof w === 'object') { delete w.aziziChat; window.name = JSON.stringify(w); } } catch (e) { /* ignore */ }
  }
  let muted = false;                     // the results page redrawing a stored conversation
  const subs = new Set();
  const notify = () => subs.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
  const save = () => { log = log.slice(-MAX); try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { /* window.name carries it */ } };
  const remember = m => { if (muted) return; log.push(Object.assign({ t: Date.now() }, m)); save(); notify(); };
  /* one "start over" for both the results page and the panel */
  const reset = () => { log = []; save(); try { sessionStorage.removeItem('azizi.ask'); } catch (e) { /* ignore */ } notify(); };
  window.addEventListener('storage', e => { if (e.key === KEY) { log = load(); notify(); } });
  window.addEventListener('pagehide', () => {
    try {
      let w = {}; try { w = JSON.parse(window.name || '{}') || {}; } catch (e) { w = {}; }
      if (typeof w !== 'object') w = {};
      w.aziziChat = log; window.name = JSON.stringify(w);
    } catch (e) { /* ignore */ }
  });

  /* ---------- understanding ---------- */
  const lc = s => (s || '').toLowerCase();
  const PERSON = /\b(talk|speak|chat) (to|with) (a |an |some)?(person|human|someone|agent|advisor|adviser|sales)|\b(human|real person|agent|advisor|adviser)\b|call me|call back|callback|whatsapp|book (a |an )?(visit|viewing|site visit|video call|call|appointment)|site visit|video call|contact (you|sales|someone)/;
  const SEARCHY = /\b(show|find|search|list|looking for|i want|i need|give me|homes?|apartments?|flats?|villas?|townhouses?|studios?|properties|projects|options)\b|\b\d\s*-?\s*(bed|br|bhk|bedroom)|\b(under|below|less than|up ?to|max|budget|cheaper|bigger|smaller|only|without|with a pool|ready to move|waterfront|near the metro)\b/;
  const QUESTION = /^(can|could|is|are|was|does|do|did|will|would|should|what|what's|whats|how|how's|when|why|where|who|explain|tell me|help me|which (is|one)|compare my|i don't understand|what about)\b|\?$/;
  const TOPIC = /payment plan|golden visa|visa|residen|service charge|maintenance fee|dld|registration fee|fees?\b|mortgage|loan|finance|handover|hand over|completion|ready\b.*\bwhen|rent|rental|yield|roi|return|invest|units? (left|available|remaining)|availability|available units|how many units|price|cost|how much|starting|saved homes|my wishlist|my saved|hello|hi\b|hey\b|thank/;
  function kind(q) {
    const s = lc(q).trim();
    if (!s) return 'search';
    if (PERSON.test(s)) return 'person';
    if (/^(hi|hello|hey|good (morning|evening|afternoon)|thanks?|thank you)\b/.test(s)) return 'answer';
    if (/\b(which|what) (homes|apartments|projects|properties|communities|community)\b/.test(s) && !/my saved|wishlist/.test(s)) return 'search';
    if (QUESTION.test(s) && (TOPIC.test(s) || !SEARCHY.test(s))) return 'answer';
    if (TOPIC.test(s) && !SEARCHY.test(s)) return 'answer';
    return 'search';
  }
  const findProject = q => {
    const s = lc(q);
    return PROJECTS.find(p => s.includes(lc(p.name)) || s.includes(lc(p.name).replace(/^azizi /, '')) || (p.id === 'venice' && s.includes('venice'))) || null;
  };
  const findBeds = q => { const m = lc(q).match(/(\d)\s*-?\s*(?:bed|br\b|bhk|bedroom)/); return m ? +m[1] : (/studio/.test(lc(q)) ? 0 : null); };
  const unitIndex = (p, beds, fallback) => {
    const us = unitsFor(p);
    if (beds != null) { const i = us.findIndex(u => u.beds === beds); if (i >= 0) return i; }
    return Math.min(fallback || 0, us.length - 1);
  };
  const wishIds = () => (window.AZWish ? window.AZWish.list().map(x => x.id) : []);

  /* a small home matcher for searches typed into the panel (the results page has the full one) */
  function matchHomes(q) {
    const s = lc(q), f = {};
    const pr = s.match(/(?:under|below|less than|up ?to|max(?:imum)?|budget(?: of)?)[\s.:]*(?:aed\s*)?([\d.,]+)\s*(m|mn|million|k)?/);
    if (pr) { let v = parseFloat(pr[1].replace(/,/g, '')); const u = pr[2] || ''; f.max = u.startsWith('k') ? v * 1e3 : (u || v < 100) ? v * 1e6 : v; }
    f.beds = findBeds(q);
    const areas = [...new Set(PROJECTS.map(p => p.area))];
    f.area = areas.find(a => s.includes(lc(a))) || null;
    f.ready = /ready|move in now/.test(s); f.water = /waterfront|beach|by the water/.test(s);
    f.metro = /metro/.test(s); f.family = /famil|school|kids/.test(s);
    return PROJECTS.filter(p => (f.beds == null || AZ.bedsFit(p, f.beds)) &&
      (!f.max || AZ.priceFor(p, f.beds) <= f.max) && (!f.area || p.area === f.area) && (!f.ready || p.handover === 'Ready') &&
      (!f.water || p.waterfront) && (!f.metro || (p.metro != null && p.metro <= 10)) && (!f.family || p.family))
      .sort((a, b) => AZ.priceFor(a, f.beds) - AZ.priceFor(b, f.beds));
  }

  /* ---------- navigation helpers ---------- */
  const handoff = (data, url) => {
    try { window.name = JSON.stringify(Object.assign({}, data, { aziziChat: log, aziziWL: window.AZWish ? window.AZWish.list() : undefined })); } catch (e) { /* ignore */ }
    try { if (data.aziziAsk) sessionStorage.setItem('azizi.ask', data.aziziAsk); if (data.aziziProject) sessionStorage.setItem('azizi.project', JSON.stringify(data)); } catch (e) { /* ignore */ }
    window.location.href = url;
  };
  const openProject = (id, unit) => handoff({ aziziProject: id, unit: unit || 0, back: '' }, 'project.html');
  const openResults = q => handoff({ aziziAsk: q }, 'ai.html');
  const btn = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; if (on) b.addEventListener('click', on); return b; };
  const para = (...parts) => { const p = el('p', 'aza-p'); parts.forEach(x => p.append(x)); return p; };
  const B = t => el('b', null, t);

  /* ---------- cards ---------- */
  function homesCard(list, q, beds) {
    const c = el('div', 'aza-card aza-homes');
    list.slice(0, 3).forEach(p => {
      const r = el('div', 'aza-home');
      const im = el('img'); im.src = p.img; im.alt = ''; im.loading = 'lazy';
      const t = el('div');
      const u = beds != null ? unitsFor(p).find(x => x.beds === beds) : null;
      t.append(el('p', 'aza-home__area', p.area), el('p', 'aza-home__name', p.name),
        el('p', 'aza-home__price', `${u ? u.label : 'From'} ${u ? 'from ' : ''}${aed(u ? u.price : p.from)} · ${p.handover === 'Ready' ? 'Ready' : p.handover || AZ.typeText(p)}`));
      const v = btn('aza-link', 'View', () => openProject(p.id, u ? unitsFor(p).indexOf(u) : 0));
      r.append(im, t, v); c.append(r);
    });
    if (q && list.length) c.append(btn('aza-more', isResults ? 'Show these as results' : `See all ${list.length} in results →`, () => (isResults && window.AZResults ? window.AZResults.search(q) : openResults(q))));
    return c;
  }
  function planCard(p, i) {
    const u = unitsFor(p)[i], plan = plansFor(p)[0];
    const c = el('div', 'aza-card');
    c.append(el('p', 'aza-card__lab', `${plan.name} plan · ${u.label} at ${p.name}`));
    const t = el('table', 'aza-plan');
    plan.steps.forEach(([what, pct, when]) => {
      const tr = el('tr'); tr.append(el('td', null, what), el('td', 'aza-plan__when', when), el('td', 'aza-plan__pct', `${pct}%`), el('td', 'aza-plan__amt', full(u.price * pct / 100))); t.append(tr);
    });
    const fee = el('tr', 'aza-plan__fee'); fee.append(el('td', null, 'Registration fee (DLD)'), el('td', 'aza-plan__when', 'With booking'), el('td', 'aza-plan__pct', '4%'), el('td', 'aza-plan__amt', full(u.price * 0.04))); t.append(fee);
    c.append(t, btn('aza-more', 'Full payment plan →', () => (isProject ? (document.getElementById('sec-money') || document.body).scrollIntoView({ behavior: 'smooth' }) : openProject(p.id, i))));
    return c;
  }
  function factsCard(rows) {
    const c = el('div', 'aza-card');
    const dl = el('dl', 'aza-facts');
    rows.forEach(([k, v]) => { const d = el('div'); d.append(el('dt', null, k), el('dd', null, v)); dl.append(d); });
    c.append(dl); return c;
  }
  /* talk to a person: WhatsApp pre-filled with context, call back, visit or video call at a chosen time */
  function personCard(p, unitI) {
    const c = el('div', 'aza-card aza-person');
    const u = p ? unitsFor(p)[unitI || 0] : null;
    const msg = p ? `Hello Azizi, I'm interested in a ${u.label} at ${p.name} (${p.area}). Source: website, Ask Azizi.` : 'Hello Azizi, I have a question about your homes. Source: website, Ask Azizi.';
    c.append(el('p', 'aza-card__lab', p ? `An advisor for ${p.name}` : 'An Azizi advisor'));
    const row = el('div', 'aza-person__row');
    const wa = el('a', 'aza-btn aza-btn--solid', 'WhatsApp'); wa.href = `https://wa.me/?text=${encodeURIComponent(msg)}`; wa.target = '_blank'; wa.rel = 'noopener';
    const flow = el('div', 'aza-flow');
    const pick = (label, withSlots) => () => { row.querySelectorAll('.aza-btn').forEach(b => b.classList.toggle('is-on', b.textContent === label)); bookFlow(flow, label, withSlots, p, u); };
    row.append(wa, btn('aza-btn', 'Call me back', pick('Call me back', false)), btn('aza-btn', 'Book a visit', pick('Book a visit', true)), btn('aza-btn', 'Video call', pick('Video call', true)));
    c.append(row, el('p', 'aza-note', `WhatsApp opens with: “${msg}”`), flow);
    return c;
  }
  function bookFlow(box, label, withSlots, p, u) {
    box.replaceChildren();
    let slot = withSlots ? null : 'As soon as possible';
    if (withSlots) {
      box.append(el('p', 'aza-card__lab', 'Pick a time'));
      const slots = el('div', 'aza-slots');
      const d0 = new Date();
      for (let d = 1; d <= 3; d++) {
        const day = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + d);
        const name = day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        ['10:00', '13:00', '17:00'].forEach(t => {
          const s = btn('aza-slot', `${name} · ${t}`, () => { slot = `${name} at ${t}`; slots.querySelectorAll('.aza-slot').forEach(x => x.setAttribute('aria-pressed', String(x === s))); });
          s.setAttribute('aria-pressed', 'false'); slots.append(s);
        });
      }
      box.append(slots);
    }
    const f = el('form', 'aza-form'); f.noValidate = true;
    const name = el('input'); name.placeholder = 'Your name'; name.autocomplete = 'name'; name.setAttribute('aria-label', 'Your name');
    const phone = el('input'); phone.type = 'tel'; phone.placeholder = 'Mobile, e.g. +971 50 123 4567'; phone.autocomplete = 'tel'; phone.setAttribute('aria-label', 'Mobile number');
    const err = el('p', 'aza-err'); err.setAttribute('role', 'alert');
    f.append(name, phone, err, btn('aza-btn aza-btn--solid', `Confirm ${lc(label)}`));
    f.lastChild.type = 'submit';
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (withSlots && !slot) { err.textContent = 'Pick a time first.'; return; }
      if (!name.value.trim()) { err.textContent = 'Please add your name.'; name.focus(); return; }
      if (phone.value.replace(/\D/g, '').length < 7) { err.textContent = 'Please add a mobile number.'; phone.focus(); return; }
      const first = name.value.trim().split(/\s+/)[0];
      const what = { 'Call me back': 'An advisor would call you back', 'Book a visit': 'Your site visit would be booked', 'Video call': 'Your video call would be booked' }[label];
      box.replaceChildren(el('p', 'aza-done', `Thank you, ${first}. ${what}${slot ? ` for ${slot}` : ''}${p ? `, about ${u.label} at ${p.name}` : ''}.`),
        el('p', 'aza-note', 'Prototype — not connected, so nothing was sent. In the live site this goes to Salesforce with this conversation.'));
      remember({ role: 'ai', text: `${what}${slot ? ` for ${slot}` : ''}. (Prototype — nothing sent.)`, note: true });
    });
    box.append(f);
    name.focus({ preventScroll: true });
  }

  /* ---------- answers ---------- */
  function reply(q, ctx = {}) {
    const k = kind(q);
    const named = findProject(q);
    const p = named || (ctx.project && byId[ctx.project]) || null;
    const beds = findBeds(q);
    const i = p ? unitIndex(p, beds, ctx.unit) : 0;
    const s = lc(q);
    const out = el('div', 'aza-answer');
    const say = (...x) => out.append(para(...x));
    let summary = '';
    const ask = t => { summary = summary || t; };

    if (k === 'person') {
      say(p ? `Of course. An Azizi advisor can help with ${p.name} — choose how you’d like to talk.` : 'Of course. Choose how you’d like to talk to an Azizi advisor.');
      say('In working hours (9am–7pm, UAE time) an advisor usually replies within minutes; later than that, first thing next morning.');
      out.append(personCard(p, i));
      ask('Offered WhatsApp, a call back, a site visit or a video call.');
    } else if (k === 'search') {
      const list = matchHomes(q);
      if (list.length) { say(`I found ${list.length} ${list.length === 1 ? 'home' : 'homes'} that fit. The closest ${Math.min(3, list.length) === 1 ? 'is' : 'are'}:`); out.append(homesCard(list, q, beds)); ask(`Found ${list.length} homes: ${list.slice(0, 3).map(x => x.name).join(', ')}.`); }
      else { say('Nothing matches all of that in our current projects. Try a higher budget, another area, or fewer must-haves.'); ask('No homes matched.'); }
    } else if (/^(hi|hello|hey|good (morning|evening|afternoon))\b/.test(s)) {
      say('Hello. I can find homes, explain prices and payment plans, check availability, answer visa and investment questions, or connect you with an advisor. What would you like to know?');
      ask('Greeted.');
    } else if (/^(thanks?|thank you)\b/.test(s)) {
      say('You’re welcome. I’m here whenever you have another question.'); ask('You’re welcome.');
    } else if (/compare my|my saved|my wishlist|saved homes|between my/.test(s)) {
      const ids = wishIds();
      if (ids.length < 2) { say('Save at least two homes with the heart, and I’ll help you choose between them.'); ask('Asked to save homes first.'); }
      else {
        const ps = ids.map(id => byId[id]).filter(Boolean);
        const cheapest = ps.slice().sort((a, b) => a.from - b.from)[0], closest = ps.filter(x => x.metro != null).sort((a, b) => a.metro - b.metro)[0], ready = ps.find(x => x.handover === 'Ready');
        say(`You’ve saved ${ps.length} homes. `, B(cheapest.name), ` is the most affordable (from ${aed(cheapest.from)})`, ...(closest ? ['; ', B(closest.name), ` is closest to the metro (${closest.metro} min)`] : []), ready ? `; ` : '.', ready ? B(ready.name) : '', ready ? ' is ready to move into now.' : '');
        say('If you’ll live there, the metro and handover usually matter most; for renting out, the lower price often earns the better return.');
        out.append(homesCard(ps, '', null));
        if (window.AZWish) out.append(btn('aza-more', 'Open my wishlist to compare →', () => window.AZWish.open()));
        ask(`Compared saved homes: ${ps.map(x => x.name).join(', ')}.`);
      }
    } else if (!p && /payment plan|instal|how do i pay|down ?payment/.test(s)) {
      say('Most Azizi homes are sold off-plan with a ', B('60/40 plan'), ': about ', B('10% to book'), ', 50% in instalments while it’s being built, and ', B('40% when you get the keys'), '. Some homes add a post-handover option, so you can move in and spread the rest over about two years.');
      say('For ready homes you pay a deposit when you sign and the balance on transfer, in cash or with a mortgage. On top of the price there’s the ', B('4% Dubai Land Department fee'), ', paid with the booking.');
      say('Tell me a home, or open one, and I’ll show its exact amounts.');
      ask('Explained how payment plans work.');
    } else if (!p && /payment plan|golden visa|visa|price|cost|how much|units?|availab|handover|ready|rent|yield|return|invest/.test(s) && !/golden visa|visa|residen/.test(s)) {
      say('Happy to help — which home do you mean? For example: ', ...PROJECTS.slice(0, 3).flatMap((x, n) => [n ? ', ' : '', B(x.name)]), '. Or say “show me” what you’re looking for and I’ll find homes first.');
      ask('Asked which home.');
    } else if (/golden visa|visa|residen/.test(s)) {
      say('Property worth ', B('AED 2M or more'), ' can qualify for the ', B('10-year Golden Visa'), ' — ready or off-plan, even with a mortgage. Homes below that can still qualify for a ', B('2-year investor visa'), ' once completed.');
      if (p) {
        const us = unitsFor(p), ok = us.filter(x => x.price >= 2e6);
        say(ok.length ? `At ${p.name}, the ${ok.map(x => x.label).join(' and ')} ${ok.length > 1 ? 'are' : 'is'} AED 2M or more, so ${ok.length > 1 ? 'they' : 'it'} can qualify.` : `At ${p.name}, homes start below AED 2M (from ${aed(p.from)}), so on its own it would suit the 2-year investor visa${p.handover === 'Ready' ? '' : ' after handover'}. Combining two properties can reach the AED 2M threshold.`);
      }
      say(el('small', 'aza-fine', 'Visa rules from 2026 guidance — confirm with an advisor.'));
      ask(p ? `Explained Golden Visa eligibility for ${p.name}.` : 'Explained Golden Visa eligibility.');
    } else if (/payment plan|instal|pay\b|60 ?\/ ?40|how do i pay|down ?payment|booking amount/.test(s)) {
      const plan = plansFor(p)[0], u = unitsFor(p)[i];
      if (!plan) {
        say(`Payment plans for ${p.name} are shared on request — register interest and an advisor will send them.`);
        ask(`Payment plans for ${p.name}: on request.`);
      } else {
      say(p.handover === 'Ready' ? `${p.name} is ready, so you pay a deposit when you sign and the balance on transfer.` : `${p.name} uses a `, p.handover === 'Ready' ? '' : B(plan.name), p.handover === 'Ready' ? '' : ` plan: ${plan.note.charAt(0).toLowerCase() + plan.note.slice(1)}`);
      say(`For a ${u.label} from ${aed(u.price)}, you’d pay about `, B(full(u.price * (plan.steps[0][1] + 4) / 100)), ' to secure it, including the 4% registration fee.');
      out.append(planCard(p, i));
      ask(`Explained the ${plan.name} plan for ${u.label} at ${p.name}.`);
      }
    } else if (/units? (left|available|remaining)|availab|how many units|sold out|still available/.test(s)) {
      const us = unitsFor(p);
      say(`Here’s what’s available at ${p.name} right now:`);
      out.append(factsCard(us.map(u => [u.label, [u.left != null ? `${u.left} left` : 'Availability on request', u.onReq ? 'price on request' : `from ${aed(u.price)}`].join(' · ')])));
      ask(`Shared availability at ${p.name}.`);
    } else if (/handover|hand over|completion|complete|when.*ready|ready.*when|move in/.test(s)) {
      say(...(p.handover === 'Ready' ? [`${p.name} is `, B('ready now'), ' — you could move in or rent it out once ownership transfers.'] : p.handover ? [`${p.name} is scheduled for handover in `, B(p.handover), '. You pay in stages until then, and rent can start after handover.'] : [`The handover date for ${p.name} is shared on request — an advisor can confirm it.`]));
      ask(`Handover for ${p.name}: ${p.handover || 'on request'}.`);
    } else if (/rent|rental|yield|roi|return|invest|income|payback/.test(s)) {
      const u = unitsFor(p)[i], annual = u.price * 0.07;
      say(`At a 7% rental return (around the recent Dubai apartment average), a ${u.label} at ${p.name} from ${aed(u.price)} could earn about `, B(full(annual)), ` a year — about ${full(annual / 12)} a month — and earn back its price in roughly `, B(`${(100 / 7).toFixed(1)} years`), '.');
      if (p.handover && p.handover !== 'Ready') say(`Rent starts after handover in ${p.handover}; until then the value can rise while you pay in stages.`);
      say(el('small', 'aza-fine', 'Estimate only, before service charges and empty months — not financial advice.'));
      ask(`Estimated rental income for ${u.label} at ${p.name}.`);
    } else if (/price|cost|how much|starting|cheapest/.test(s)) {
      say(`${p.name} starts from `, B(aed(p.from)), '. By type:');
      out.append(factsCard(unitsFor(p).map(u => [u.label, u.onReq ? 'price on request' : `from ${aed(u.price)}`])));
      ask(`Shared prices at ${p.name}.`);
    } else if (/service charge|maintenance fee|community fee/.test(s)) {
      say('Service charges are set yearly by the Dubai Land Department’s RERA index for each building. For new apartments they’re commonly in the region of ', B('AED 12–25 per sq ft a year'), p ? `; an advisor can give you the exact figure for ${p.name}.` : '.');
      say(el('small', 'aza-fine', 'Indicative range — confirm the building’s current rate with an advisor.'));
      ask('Explained service charges.');
    } else if (/dld|registration fee|fees?\b|extra cost|hidden/.test(s)) {
      say('On top of the price, buyers pay the ', B('4% Dubai Land Department registration fee'), ', plus small trustee and admin fees. There’s no stamp duty or annual property tax in Dubai.');
      ask('Explained buying fees.');
    } else if (/mortgage|loan|finance|bank/.test(s)) {
      say('For ready homes, UAE banks offer mortgages to residents and non-residents. For off-plan homes, most buyers use the developer’s payment plan during construction and can switch to a mortgage at handover.');
      say('An advisor can introduce you to partner banks and work out what you could borrow.');
      ask('Explained mortgages.');
    } else if (p) {
      say(`${p.name} is in ${p.area}: homes from `, B(aed(p.from)), ` (${p.typeLabel || `${bedsText(p.beds)} ${p.type.toLowerCase()}s`})` + [p.handover === 'Ready' ? ', ready to move in' : p.handover ? `, handover ${p.handover}` : '', p.metro != null ? `, ${p.metro} minutes from the metro` : '', p.waterfront ? ', by the water' : '', p.pool ? ', with a residents’ pool' : ''].join('') + '.');
      say('I can explain its payment plan, check availability, estimate rental income, or connect you with an advisor.');
      ask(`Summarised ${p.name}.`);
    } else {
      say('I can find homes, explain prices and payment plans, check availability, answer visa and investment questions, or connect you with an advisor. Could you tell me a little more?');
      ask('Asked for more detail.');
    }
    return { node: out, summary, kind: k, project: p ? p.id : null };
  }

  /* suggestions that fit where the buyer is */
  function suggestions(ctx = {}) {
    const p = ctx.project && byId[ctx.project];
    if (p) return [`Explain the payment plan`, `How many units are left?`, `Can I get a Golden Visa with ${p.name}?`, `What rent could I earn?`, 'Talk to an advisor'];
    const s = ['Find me a 2 bedroom near the metro under AED 2M', 'How do payment plans work?', 'Can I get a Golden Visa?', 'Talk to an advisor'];
    if (wishIds().length >= 2) s.splice(1, 0, 'Help me choose between my saved homes');
    return s;
  }

  window.AZAsk = { kind, reply, suggestions, remember, reset, log: () => log.slice(), personCard, findProject, homesCard,
    mute: on => { muted = !!on; }, subscribe: f => { subs.add(f); return () => subs.delete(f); } };

  /* ======================= panel (every page except the results page) ======================= */
  if (isResults) return;

  const ctxNow = () => {
    if (isProject) { const a = document.querySelector('.pj__actions[data-id]'); if (a) return { project: a.dataset.id, unit: +a.dataset.unit || 0 }; }
    return {};
  };

  const AI_ICON = '<img src="assets/ai-icon.svg" alt="" aria-hidden="true">';
  const fab = btn('aza-fab', null, () => open());
  fab.innerHTML = `${AI_ICON}<span>Ask Azizi</span>`;
  fab.setAttribute('aria-label', 'Ask Azizi');
  const dim = el('div', 'aza-dim'); dim.hidden = true;
  const panel = el('aside', 'aza'); panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'azaTitle');
  const head = el('div', 'aza__head');
  const ht = el('div');
  const title = el('h2', 'aza__title grad-text grad-brown', 'Ask Azizi'); title.id = 'azaTitle';
  const sub = el('p', 'aza__sub');
  ht.append(title, sub);
  const x = btn('aza__x', '✕', () => close()); x.setAttribute('aria-label', 'Close');
  const fresh = btn('aza__new', '+ New conversation', () => { reset(); input.focus(); });
  const hb = el('div', 'aza__headBtns'); hb.append(fresh, x);
  head.append(ht, hb);
  const body = el('div', 'aza__body'); body.setAttribute('aria-live', 'polite');
  const chips = el('div', 'aza__chips');
  const form = el('form', 'aza__form');
  const input = el('input'); input.type = 'text'; input.placeholder = 'Ask about homes, prices, plans or visas'; input.setAttribute('aria-label', 'Ask Azizi'); input.autocomplete = 'off';
  const send = el('button', 'aza__send', 'Ask'); send.type = 'submit';
  form.append(input, send);
  const foot = el('div', 'aza__foot');
  foot.append(chips, form, el('p', 'aza__legal', 'Azizi AI can make mistakes. Prices and availability are indicative.'));
  panel.append(el('div', 'aza__grab'), head, body, foot);
  document.body.append(fab, dim, panel);

  /* phones: WhatsApp · Call · Ask Azizi bar (home page, after the hero) */
  let mbar = null;
  if (isHome) {
    mbar = el('nav', 'aza-mbar'); mbar.setAttribute('aria-label', 'Contact');
    const wa = el('a', 'aza-mbar__btn', '<span>WhatsApp</span>'); wa.innerHTML = '<img src="assets/icon-whatsapp-dark.svg" alt="" aria-hidden="true"><span>WhatsApp</span>';
    wa.href = `https://wa.me/?text=${encodeURIComponent('Hello Azizi, I have a question about your homes. Source: website.')}`; wa.target = '_blank'; wa.rel = 'noopener';
    const call = el('a', 'aza-mbar__btn'); call.innerHTML = '<img src="assets/icon-call-dark.svg" alt="" aria-hidden="true"><span>Call</span>'; call.href = BOOK_URL; call.target = '_blank'; call.rel = 'noopener';
    const ask = btn('aza-mbar__btn aza-mbar__btn--ask', null, () => open()); ask.innerHTML = `${AI_ICON}<span>Ask Azizi</span>`;
    mbar.append(wa, call, ask);
    document.body.append(mbar);
  }
  /* project page: "Ask Azizi" lives in the summary bar; the floating button steps aside while the bar shows */
  if (isProject) {
    const addToBar = () => {
      const acts = document.querySelector('.pj__barActs');
      if (!acts || acts.querySelector('.aza-barbtn')) return;
      const b = btn('hp__btn aza-barbtn', null, () => open()); b.innerHTML = `${AI_ICON}<span>Ask about this home</span>`;
      acts.insertBefore(b, acts.querySelector('.hp__btn--solid'));
      const bar = document.querySelector('.pj__bar');
      new MutationObserver(() => root.classList.toggle('aza-bar-on', bar.classList.contains('is-on'))).observe(bar, { attributes: true, attributeFilter: ['class'] });
    };
    addToBar(); document.addEventListener('DOMContentLoaded', addToBar);
  }
  /* home page: the search bar and Ask Azizi are never on screen together. Ask Azizi appears the
     moment the search bar has left the screen, and steps away just before it comes back. */
  const heroSearch = isHome ? (document.querySelector('.hero .search') || document.getElementById('searchInput').closest('form, div')) : null;
  if (heroSearch) {
    // appears as soon as the search bar has left the top of the screen; on the way back it steps away
    // while the search bar is still 140px out of view, so the two never share the screen
    let shown = false;
    const check = () => {
      const r = heroSearch.getBoundingClientRect();
      const next = shown ? r.bottom < -140 : r.bottom < 0;
      if (next !== shown) {
        // a jump straight back to the search (e.g. tapping the top of the screen): vanish at once
        const jump = !next && r.bottom > 0;
        if (jump) root.classList.add('aza-instant');
        shown = next; root.classList.toggle('aza-show', shown);
        if (jump) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('aza-instant')));
      }
    };
    window.addEventListener('scroll', check, { passive: true });   // scroll events fire before the next paint
    window.addEventListener('resize', check);
    check();
  } else root.classList.add('aza-show');

  const bubble = (role, content) => {
    const m = el('div', `aza-msg aza-msg--${role}`);
    if (typeof content === 'string') m.append(el('p', 'aza-p', content)); else m.append(content);
    return m;
  };
  function renderHistory() {
    body.replaceChildren();
    const ctx = ctxNow();
    const users = log.filter(m => m.role === 'user');
    fresh.hidden = !users.length;
    if (!users.length) {
      body.append(bubble('ai', ctx.project
        ? `Hello — ask me anything about ${byId[ctx.project].name}: prices, payment plan, availability, visas or rental income. Or talk to an advisor anytime.`
        : 'Hello — I’m Azizi’s assistant. I can find homes, explain prices and payment plans, answer visa and investment questions, or connect you with an advisor.'));
    } else {
      // replay the shared conversation: the same answers the results page shows
      log.forEach((m, n) => {
        if (m.role === 'user') { body.append(bubble('user', m.text)); return; }
        const u = log.slice(0, n).reverse().find(x => x.role === 'user');
        if (u && (u.kind === 'answer' || u.kind === 'person') && !m.note) {
          muted = true; const r = reply(u.text, u.ctx || {}); muted = false;
          body.append(bubble('ai', r.node));
        } else {
          const b = bubble('ai', m.text);
          if (m.homes && m.homes.length) b.append(homesCard(m.homes.map(id => byId[id]).filter(Boolean), m.q || (u && u.text) || '', null));
          body.append(b);
        }
      });
      if (ctx.project && !users.some(u => u.ctx && u.ctx.project === ctx.project)) body.append(bubble('ai', `You’re looking at ${byId[ctx.project].name} — ask me anything about it.`));
    }
    renderChips();
    body.scrollTop = body.scrollHeight;
  }
  function renderChips() {
    chips.replaceChildren();
    // the panel keeps just these three: the questions buyers most often need answered or acted on
    ['How do payment plans work?', 'Can I get a Golden Visa?', 'Talk to an advisor'].forEach(t => chips.append(btn('aza-chip', t, () => { input.value = t; input.focus(); })));
  }
  async function submit(q) {
    q = q.trim(); if (!q) return;
    busy = true;
    const ctx = ctxNow();
    body.append(bubble('user', q));
    remember({ role: 'user', text: q, kind: kind(q), ctx });
    fresh.hidden = false;
    input.value = '';
    const typing = el('div', 'aza-msg aza-msg--ai aza-typing', '<span></span><span></span><span></span>');
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.append(typing); body.scrollTop = body.scrollHeight;
    await new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650));
    const r = reply(q, ctx);
    typing.replaceWith(bubble('ai', r.node));
    busy = true;
    const homes = [...r.node.querySelectorAll('.aza-home .aza-home__name')].map(n => (PROJECTS.find(p => p.name === n.textContent) || {}).id).filter(Boolean);
    remember({ role: 'ai', text: r.summary, homes: r.kind === 'search' ? homes : undefined, q: r.kind === 'search' ? q : undefined });
    busy = false;
    const lastUser = body.querySelectorAll('.aza-msg--user'); const lu = lastUser[lastUser.length - 1];
    lu.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  form.addEventListener('submit', e => { e.preventDefault(); submit(input.value); });
  let busy = false;
  subs.add(() => { if (isOpen && !busy && !(log[log.length - 1] || {}).note) renderHistory(); });

  let isOpen = false, last = null, hideT = 0;
  function open(prefill) {
    if (isOpen) return;
    isOpen = true; last = document.activeElement;
    const ctx = ctxNow();
    sub.textContent = ctx.project ? `About ${byId[ctx.project].name} · same conversation on every page` : 'One conversation across the site';
    renderHistory();
    clearTimeout(hideT); dim.hidden = false; panel.hidden = false;
    document.body.classList.add('aza-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => { dim.classList.add('is-open'); panel.classList.add('is-open'); }));
    if (prefill) input.value = prefill;
    setTimeout(() => input.focus({ preventScroll: true }), 80);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    dim.classList.remove('is-open'); panel.classList.remove('is-open');
    document.body.classList.remove('aza-lock');
    hideT = setTimeout(() => { dim.hidden = true; panel.hidden = true; }, 520);
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  dim.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen && !document.querySelector('dialog[open]')) { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  window.AZAsk.open = open; window.AZAsk.close = close;
})();
