"""Frame-exact recorder for the Azizi walkthrough.

Time never runs on its own: the page clock (timers, requestAnimationFrame, performance.now) is faked and
every CSS / Web Animation is frozen, then both are moved on by exactly one frame before each capture.
So every frame is fully drawn and nothing can drop or stutter, however slow the capture is.

Two modes, same script:
  sheet  - runs the whole flow but captures only one frame per held stop, and checks it for cuts
  video  - captures every frame of a shot and pipes it to ffmpeg (one .mp4 per shot)
"""
import json, math, os, subprocess, time
from playwright.sync_api import sync_playwright

BASE = os.environ.get('AZ_BASE', 'http://localhost:8765/')
OUT = os.environ.get('AZ_OUT', '/home/claude/video/out')
os.makedirs(OUT, exist_ok=True)

EASE_IO = lambda t: 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
EASE_OUT = lambda t: 1 - (1 - t) ** 3

# --- overlay: cursor (or a touch dot on the phone), caption, fade-to-black ---------------------------------
OVERLAY = r"""
(() => {
  if (document.getElementById('vxCur')) return;
  const css = document.createElement('style');
  css.textContent = `
  #vxCur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:26px;height:26px;transform:translate(-200px,-200px);transition:none}
  #vxCur svg{display:block;width:26px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transform-origin:4px 3px}
  #vxCur.is-dot{width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.25)}
  #vxCur.is-dot svg{display:none}
  #vxCap{position:fixed;left:56px;bottom:52px;z-index:2147483646;pointer-events:none;opacity:0;
    padding:12px 18px 11px;background:rgba(20,14,10,.78);color:#fff;border-radius:2px;
    font:500 14px/18px "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;
    -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  #vxCap.is-ph{left:50%;bottom:28px;transform:translateX(-50%);font-size:12px;padding:9px 14px 8px;white-space:nowrap}
  #vxFade{position:fixed;inset:0;z-index:2147483645;background:#000;opacity:0;pointer-events:none}
  .vxMatte{position:fixed;left:0;right:0;z-index:35;pointer-events:none;display:none}   /* under the site's own bars (40+), over the page */`;
  document.head.appendChild(css);
  const c = document.createElement('div'); c.id = 'vxCur';
  c.innerHTML = '<svg viewBox="0 0 26 26"><path d="M4 3l16.5 9.2-7.3 1.6 4.2 8.1-3 1.5-4.2-8.2L4.8 20z" fill="#fff" stroke="#14100d" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const cap = document.createElement('div'); cap.id = 'vxCap';
  const f = document.createElement('div'); f.id = 'vxFade';
  const m1 = document.createElement('div'); m1.className = 'vxMatte'; m1.id = 'vxMatteT';
  const m2 = document.createElement('div'); m2.className = 'vxMatte'; m2.id = 'vxMatteB';
  document.body.append(m1, m2, f, cap, c);
})(); 0
"""

# --- the no-cut check: anything with text, every picture, card and control on screen must be wholly in or out ---
CUT_CHECK = r"""
(() => {
  const vw = innerWidth, vh = innerHeight, T = 2, bad = [];
  const ix = (a, b) => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });
  const empty = a => a.r - a.l < 1 || a.b - a.t < 1;
  const R = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  // the header bar sits over the page once scrolled: what slides under it counts as cut
  let navB = 0;
  const nav = document.querySelector('.mnav') && getComputedStyle(document.querySelector('.mnav')).display !== 'none' ? document.querySelector('.mnav') : document.querySelector('.nav');
  if (nav && scrollY > 4 && getComputedStyle(nav).display !== 'none') navB = Math.max(0, nav.getBoundingClientRect().bottom);
  // bars and buttons that stay put on screen (Ask Azizi, the phone action bar, a project's bottom bar) cover what is
  // under them: a thing half under one is cut. Big panels (filters, wishlist, chat, dialogs) are meant to cover the page.
  const fixedEls = [...document.querySelectorAll('body *')].filter(e => {
    if (e.closest('#vxCur,#vxCap,#vxFade,.vxMatte')) return false;
    const cs = getComputedStyle(e); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false;
    const r = e.getBoundingClientRect(); if (!(r.width > 4 && r.height > 4 && r.width * r.height < vw * vh * 0.25 && r.bottom > 0 && r.top < vh)) return false;
    // an empty, see-through holder (the answer dock with nothing in it) covers nothing
    const paints = n => { const c = getComputedStyle(n); return (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') || c.backgroundImage !== 'none' || c.backdropFilter !== 'none' || (c.borderTopWidth !== '0px' && c.borderTopStyle !== 'none'); };
    if (paints(e)) return true;
    return [...e.querySelectorAll('*')].some(c => { const q = c.getBoundingClientRect(), cs2 = getComputedStyle(c); return q.width > 2 && q.height > 2 && cs2.visibility !== 'hidden' && +cs2.opacity > 0.05 && (paints(c) || c.tagName === 'IMG' || c.tagName === 'svg' || [...c.childNodes].some(t => t.nodeType === 3 && t.nodeValue.trim())); });
  });
  // a floating button or bar needs a little clear space around it: something touching it reads as covered
  const obs = fixedEls.filter(e => !fixedEls.some(o => o !== e && o.contains(e))).map(e => { const r = R(e.getBoundingClientRect()); return { l: r.l - 10, t: r.t - 10, r: r.r + 10, b: r.b + 10, bar: r.r - r.l > vw * 0.6 }; });
  // a full-width bar along the bottom is the bottom edge of the picture
  let viewB = vh;
  for (const o of obs) if (o.bar && o.b >= vh - 2 && o.t + 10 > vh * 0.6) viewB = Math.min(viewB, o.t + 10);
  // a cover band (matte) is an edge of the picture too: what slides under it is cut, what is wholly behind it is hidden
  const mt = !window.__vxBoxes && window.__vxMT != null ? window.__vxMT : null, mb = !window.__vxBoxes && window.__vxMB != null ? window.__vxMB : null;
  const view = { l: 0, t: Math.max(navB, mt ?? 0), r: vw, b: Math.min(viewB, mb ?? vh) };
  const SKIP = '#vxCur,#vxCap,#vxFade,.nav,.mnav,.intro,script,style,noscript,[aria-hidden="true"] .sr-only';
  const isFixed = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === 'fixed') return true; } return false; };
  const shown = el => el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
  // the part of an element left after its scrolling / clipping parents (a peeking card in a row is design, not a cut)
  const clipped = el => {
    let a = R(el.getBoundingClientRect());
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none' || cs.contain.includes('paint')) {
        const r = R(n.getBoundingClientRect());
        a = ix(a, { l: cs.overflowX === 'visible' ? -1e6 : r.l, r: cs.overflowX === 'visible' ? 1e6 : r.r, t: cs.overflowY === 'visible' ? -1e6 : r.t, b: cs.overflowY === 'visible' ? 1e6 : r.b });
        if (empty(a)) return a;
      }
    }
    return a;
  };
  // a window or panel is open over a dimmed page: only what is in it counts
  const modal = [...document.querySelectorAll('dialog[open], body *')].find(e => {
    if (e.closest('#vxCur,#vxCap,#vxFade,.vxMatte')) return false;
    if (e.tagName === 'DIALOG' && e.open) return true;
    const cs = getComputedStyle(e); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.3) return false;
    const r = e.getBoundingClientRect();
    const w = Math.min(r.right, vw) - Math.max(r.left, 0), h = Math.min(r.bottom, vh) - Math.max(r.top, 0);   // only what is really on screen
    return w > 0 && h > 0 && w * h >= vw * vh * 0.25 && !e.matches('.nav,.mnav,.intro');
  });
  const inModal = el => !modal || modal.contains(el) || [...document.querySelectorAll('dialog[open], .aza:not([hidden]), .wl:not([hidden]), .flt.is-open, .msf.is-open, #detail.is-open, .mnav__sheet')].some(m => m.contains(el));
  const cand = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: t => t.nodeValue.trim() ? 1 : 2 });
  while (tw.nextNode()) cand.add(tw.currentNode.parentElement);
  document.querySelectorAll('dl > div,tr,figure,img,video,canvas,svg,a,button,input,select,textarea,.card,.pc,.gtile,.rcard,.tcard,.post,.cat,.home').forEach(e => cand.add(e));
  // a filled box (a dark button, a tile) is a thing too, even when its words are off screen
  for (const e of document.querySelectorAll('body *')) {
    const b = e.getBoundingClientRect(); if (b.width < 40 || b.height < 20 || b.width > vw * 0.9 || b.height > vh * 0.5 || b.bottom < 0 || b.top > vh) continue;
    const c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent' && !/, 0\)$/.test(c)) cand.add(e);
  }
  for (const el of cand) {
    if (!el || el.closest(SKIP) || !shown(el) || isFixed(el) || !inModal(el)) continue;
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const box = clipped(el);
    if (empty(box)) continue;                       // not visible at all
    const inView = ix(box, view);
    if (empty(inView)) continue;                    // wholly off screen
    let cut = inView.l > box.l + T || inView.t > box.t + T || inView.r < box.r - T || inView.b < box.b - T;
    if (!cut) {
      for (const o of obs) {
        if (o.bar && o.t + 10 >= viewB - 1) continue;                          // the bottom bar: already the edge
        const ov = ix(inView, o);
        if (empty(ov)) continue;
        const whole = ov.l <= inView.l + T && ov.t <= inView.t + T && ov.r >= inView.r - T && ov.b >= inView.b - T;
        if (!whole && (ov.r - ov.l) * (ov.b - ov.t) > 36) { cut = true; break; }
      }
    }
    if (!cut) continue;
    const r = el.getBoundingClientRect();
    if ((el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS') && (r.width >= vw * 0.94)) continue;   // full-screen background photo
    if (el.tagName === 'IMG' && el.getAttribute('alt') === '' && el.closest('.card,.gtile,.cat,.post,.rcard,.pc,.home')) continue;   // a card's photo: the card itself is checked
    if (el.tagName === 'IMG' && el.getAttribute('alt') === '' && (r.width >= 400 || r.height >= 400)) continue;   // a large decorative glow or line, not a picture
    if (el.matches('.hero__orb,[aria-hidden="true"]') || el.closest('[aria-hidden="true"]:not(.slides__info)')) continue;   // decoration
    if (el.matches('.slide__dim,.slide__edge')) continue;
    const name = el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '');
    bad.push({ n: name + ' "' + (el.textContent || el.getAttribute('alt') || '').trim().slice(0, 28) + '"', t: Math.round(box.t), b: Math.round(box.b) });
  }
  window.__vxViewB = viewB;
  if (!window.__vxBoxes) return bad;
  // every whole thing on screen too, so a cover over a cut row can be checked not to slice anything else
  const all = [];
  for (const el of cand) {
    if (!el || el.closest(SKIP) || !shown(el) || isFixed(el)) continue;
    const box = clipped(el); if (empty(box)) continue;
    const v = ix(box, view); if (empty(v)) continue;
    all.push([Math.round(box.t), Math.round(box.b)]);
  }
  return { cuts: bad, boxes: all, top: navB, bottom: viewB };
})()
"""

# while measuring, the scroll-in effects sit at their end state so the boxes are where they will settle
SETTLED_CSS = '.reveal,.reveal-fade,.grow{translate:none!important;opacity:1!important;transition:none!important}'


class Rec:
    def __init__(self, mode='sheet', w=1920, h=1080, dsf=1, phone=False, fps=30):
        self.mode, self.w, self.h, self.dsf, self.phone, self.fps = mode, w, h, dsf, phone, fps
        self.ff = None
        self.sheet = []            # (label, jpeg path, cuts)
        self.cur = [w * 0.62, h * 0.7]
        self.cap_text, self.cap_alpha, self.cap_target = '', 0.0, 0.0
        self.fade = 0.0
        self.acc = [0.0, 0]
        self.frames = 0
        self.cap_log = []
        self.shot = ''

    # ---------- browser ----------
    def __enter__(self):
        self.pw = sync_playwright().start()
        self.br = self.pw.chromium.launch(args=['--force-color-profile=srgb', '--hide-scrollbars'])
        self.ctx = self.br.new_context(viewport={'width': self.w, 'height': self.h}, device_scale_factor=self.dsf,
                                       is_mobile=self.phone, has_touch=self.phone)
        self.pg = self.ctx.new_page()
        self.pg.clock.install(time=1_700_000_000_000)
        self.pg.clock.pause_at(1_700_000_001_000)     # time moves only when a frame is taken (or set-up time is let pass)
        self.cdp = self.ctx.new_cdp_session(self.pg)
        self.cdp.send('Animation.enable')
        self.cdp.send('Animation.setPlaybackRate', {'playbackRate': 0})
        self.errors = []
        self.pg.on('pageerror', lambda e: self.errors.append(str(e)))
        return self

    def __exit__(self, *a):
        self.end_shot()
        self.br.close(); self.pw.stop()

    def open(self, path, settle=600):
        self.pg.goto(BASE + path, wait_until='load')
        self.arrived(settle)

    def follow(self, url_part, settle=1500):
        """after a click that changes page: wait for the new page and set it up the same way"""
        # the site may wait a moment (a timer) before it changes page: keep the clock moving until it does
        for _ in range(300):
            if url_part in self.pg.url:
                break
            try:
                self.pg.clock.run_for(50)
            except Exception:
                pass            # the page is already being replaced
            time.sleep(0.02)
        self.pg.wait_for_url(f'**/{url_part}**', timeout=15000)
        self.pg.wait_for_load_state('load')
        self.arrived(settle)

    def arrived(self, settle):
        self.cdp.send('Animation.setPlaybackRate', {'playbackRate': 0})
        self.pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');0")
        self.pg.evaluate(OVERLAY)
        self.matte = None
        if self.phone:
            self.pg.evaluate("document.getElementById('vxCur').classList.add('is-dot');document.getElementById('vxCap').classList.add('is-ph');0")
        self.settle(settle)
        self.ready()

    def js(self, code):
        return self.pg.evaluate(code)

    # ---------- time ----------
    def adv(self, ms):
        self.acc[0] += ms
        step = int(round(self.acc[0])) - self.acc[1]
        self.acc[1] += step
        if step <= 0:
            return
        self.pg.clock.run_for(step)
        self.pg.evaluate(f"document.getAnimations().forEach(a=>{{try{{if(a.playState!=='finished')a.currentTime=(a.currentTime||0)+{step}}}catch(e){{}}}});0")

    def settle(self, ms):
        """let time pass without filming (set-up between shots)"""
        n = max(1, int(ms // 50))
        for _ in range(n):
            self.adv(ms / n)

    def ready(self, timeout=12):
        """wait (real time, clock held) until every picture on screen is loaded and decoded, and fonts are in"""
        t0 = time.time()
        while time.time() - t0 < timeout:
            ok = self.pg.evaluate("""(async()=>{await document.fonts.ready;
              const imgs=[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>-innerHeight&&r.top<innerHeight*2&&r.width>0});
              if(imgs.some(i=>!i.complete||!i.naturalWidth)) return false;
              await Promise.all(imgs.map(i=>i.decode().catch(()=>0))); return true})()""")
            if ok:
                return True
            time.sleep(0.15)
        return False

    # ---------- filming ----------
    def start_shot(self, name):
        self.end_shot()
        self.shot = name
        self.cap_log = []
        if self.mode == 'video':
            tmp = f'{OUT}/{name}.part.mp4'
            self.ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(self.fps),
                                        '-i', '-', '-vf', f'scale={self.w * self.dsf}:{self.h * self.dsf}:flags=lanczos,format=yuv420p',
                                        '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', str(self.fps), tmp],
                                       stdin=subprocess.PIPE)
            self.tmp, self.final = tmp, f'{OUT}/{name}.mp4'
        self.frames = 0

    def shot_frames(self):
        return self.frames

    def end_shot(self):
        if self.phone and self.shot and self.mode == 'video':
            json.dump({'fps': self.fps, 'frames': self.frames, 'captions': self.cap_log}, open(f'{OUT}/{self.shot}.captions.json', 'w'))
        if self.ff:
            self.ff.stdin.close()
            if self.ff.wait() == 0:
                os.replace(self.tmp, self.final)
            self.ff = None

    def paint_overlay(self):
        x, y = self.cur
        self.pg.evaluate(f"""(()=>{{const c=document.getElementById('vxCur');if(!c)return;c.style.transform='translate({x:.1f}px,{y:.1f}px)';
          const p=document.getElementById('vxCap');p.textContent={json.dumps(self.cap_text)};p.style.opacity=p.dataset.hide?0:{self.cap_alpha:.3f};
          document.getElementById('vxFade').style.opacity={self.fade:.3f}}})();0""")

    def tick(self, capture=True):
        dt = 1000 / self.fps
        # caption fades in / out over 0.4s
        step = dt / 400
        if self.cap_alpha < self.cap_target: self.cap_alpha = min(self.cap_target, self.cap_alpha + step)
        elif self.cap_alpha > self.cap_target: self.cap_alpha = max(self.cap_target, self.cap_alpha - step)
        self.adv(dt)
        if self.mode == 'video' and capture:
            self.paint_overlay()
            self.ff.stdin.write(self.pg.screenshot(type='jpeg', quality=92))
        self.frames += 1

    # ---------- building blocks ----------
    def caption(self, text):
        self.cap_log.append((self.shot_frames(), text))
        if self.phone:
            return
        if text:
            self.cap_text, self.cap_target = text, 1.0
            self.place_caption()
        else:
            self.cap_target = 0.0

    CAP_BUSY = """(r)=>{
          const W=innerWidth,H=innerHeight;
          const hit=b=>b.width>=4&&b.height>=4&&!(b.width>W*0.9&&b.height>H*0.5)&&b.left<r.r+8&&b.right>r.l-8&&b.top<r.b+8&&b.bottom>r.t-8;
          const vis=e=>!(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
          const skip=e=>e.closest('#vxCap,#vxCur,#vxFade,.vxMatte');
          for(const e of document.querySelectorAll('input,button,select,textarea,img,video,canvas,svg,a,.pc,.card,.gtile,.home,.rcard,.tcard,.post,.cat'))
            if(!skip(e)&&vis(e)&&hit(e.getBoundingClientRect())) return true;
          const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.nodeValue.trim()?1:2});
          const rg=document.createRange();
          while(tw.nextNode()){ const t=tw.currentNode, e=t.parentElement; if(!e||skip(e)||!vis(e)) continue;
            rg.selectNodeContents(t); for(const b of rg.getClientRects()) if(hit(b)) return true; }
          return false; }"""

    def place_caption(self):
        """put the caption where it covers no text, control or picture: a corner first, then anywhere along the
        bottom or top edge; if there is no such place, the caption stays hidden for this shot"""
        res = self.pg.evaluate(f"""(()=>{{
          const cap=document.getElementById('vxCap'); if(!cap) return 'none';
          cap.textContent={json.dumps(self.cap_text)};
          const w=cap.offsetWidth, h=cap.offsetHeight, W=innerWidth, H=innerHeight, m={28 if self.phone else 52};
          const top={(76 if self.phone else 96)};
          const busy={self.CAP_BUSY};
          const spots=[[m,H-m-h],[W-m-w,H-m-h],[m,top],[W-m-w,top]];
          for(let x=m;x<=W-m-w;x+=40){{ spots.push([x,H-m-h]); spots.push([x,top]); }}
          for(let y=top;y<=H-m-h;y+=40){{ spots.push([m,y]); spots.push([W-m-w,y]); }}
          for(const [l,t] of spots) if(!busy({{l,t,r:l+w,b:t+h}})){{
            cap.style.left=l+'px'; cap.style.top=t+'px'; cap.style.right='auto'; cap.style.bottom='auto'; cap.style.transform='none';
            cap.dataset.hide=''; return 'ok'; }}
          cap.dataset.hide='1'; return 'hidden';
        }})()""")
        self.cap_hidden = (res == 'hidden')
        if self.cap_hidden:
            print('caption hidden (no free place):', self.cap_text, '@', self.shot)

    def cap_over(self):
        """does the caption, where it is now, cover anything?"""
        return self.pg.evaluate(f"""(()=>{{ const cap=document.getElementById('vxCap'); if(!cap||cap.dataset.hide) return false;
          const b=cap.getBoundingClientRect(); return ({self.CAP_BUSY})({{l:b.left,t:b.top,r:b.right,b:b.bottom}}); }})()""")

    def hold(self, sec, label=None, check=True):
        if not self.phone and self.cap_target > 0 and self.cap_over():
            self.place_caption()
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.tick()
            if self.mode == 'sheet' and check and i == n // 2:
                self.snap(label or self.shot, check)
            if self.mode == 'video' and check and i == n // 2:
                c = self.cuts()
                if not self.phone and self.cap_alpha > 0.5 and self.cap_over(): c.append('caption covers the page')
                print(('CUT ' if c else 'ok  ') + (label or self.shot), c, flush=True)
                self.video_cuts = getattr(self, 'video_cuts', []) + ([(self.shot, label, c)] if c else [])

    def snap(self, label, check=True):
        cuts = self.cuts() if check else []
        if check and not self.phone and self.cap_alpha > 0.5 and self.cap_over():
            cuts = cuts + [{'n': 'caption covers the page', 't': 0, 'b': 0}]
        self.paint_overlay()
        p = f"{OUT}/frame_{'ph' if self.phone else 'd'}_{self.shot}_{len(self.sheet):03d}.jpg"
        self.pg.screenshot(path=p, type='jpeg', quality=80)
        self.sheet.append((label, p, cuts))

    def cuts(self):
        self.pg.evaluate(f"(()=>{{const s=document.createElement('style');s.id='vxSettled';s.textContent={json.dumps(SETTLED_CSS)};document.head.appendChild(s)}})();0")
        out = self.pg.evaluate(CUT_CHECK)
        self.pg.evaluate("document.getElementById('vxSettled').remove();0")
        return [c['n'] + f" {c['t']}..{c['b']}" for c in out]

    def matted(self, c):
        m = getattr(self, 'matte', None)
        if not m: return False
        t, b = m
        return (b is not None and c['t'] >= b - 2) or (t is not None and c['b'] <= t + 2)   # wholly behind the cover

    def set_matte(self, matte):
        """cover the sliver of a neighbouring row with the section's own background (a video edit only)"""
        self.matte = matte
        t, b = matte if matte else (None, None)
        self.pg.evaluate(f"""(()=>{{
          const col = y => {{ let e=document.elementFromPoint(innerWidth/2, Math.min(innerHeight-1, Math.max(0,y)));
            for(;e;e=e.parentElement){{const c=getComputedStyle(e).backgroundColor; if(c && c!=='rgba(0, 0, 0, 0)' && c!=='transparent') return c;}} return '#fff'; }};
          const T=document.getElementById('vxMatteT'), B=document.getElementById('vxMatteB');
          const t={'null' if t is None else t}, b={'null' if b is None else b};
          window.__vxMT=t; window.__vxMB=b;
          const nav=document.querySelector('.mnav')&&getComputedStyle(document.querySelector('.mnav')).display!=='none'?document.querySelector('.mnav'):document.querySelector('.nav');
          const nb=nav&&scrollY>4?Math.max(0,nav.getBoundingClientRect().bottom):0;
          T.style.display=t===null?'none':'block'; if(t!==null){{T.style.top='0';T.style.height=t+'px';T.style.background=col(t+4);}}
          const vb=window.__vxViewB||innerHeight;
          B.style.display=b===null?'none':'block'; if(b!==null){{B.style.top=b+'px';B.style.bottom='0';B.style.height='auto';B.style.background=col(b-4);}}
        }})();0""")

    def fade_in(self, sec=0.4):
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.fade = 1 - EASE_OUT((i + 1) / n); self.tick()
        self.fade = 0.0

    def fade_out(self, sec=0.4):
        self.caption(None)
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.fade = EASE_IO((i + 1) / n); self.tick()

    def move(self, x, y, sec=0.8, ease=EASE_IO):
        x0, y0 = self.cur
        n = max(1, round(sec * self.fps))
        for i in range(n):
            t = ease((i + 1) / n)
            self.cur = [x0 + (x - x0) * t, y0 + (y - y0) * t]
            self.pg.mouse.move(*self.cur)
            self.tick()

    def center(self, sel, nth=0):
        return self.pg.evaluate(f"""(()=>{{const e=document.querySelectorAll({json.dumps(sel)})[{nth}];if(!e)return null;
          const r=e.getBoundingClientRect();return [r.left+r.width/2, r.top+r.height/2]}})()""")

    def hits(self, sel, nth, xy):
        """is the thing really under the pointer (not hidden, not covered)?"""
        return self.pg.evaluate(f"""(()=>{{const t=document.querySelectorAll({json.dumps(sel)})[{nth}];
          const e=document.elementFromPoint({xy[0]},{xy[1]});return !!(t&&e&&(t===e||t.contains(e)||e.contains(t)))}})()""")

    def reveal(self, sel, nth=0, sec=0.6):
        """bring something into view inside the panel or list that scrolls it (as a person would scroll it)"""
        info = self.pg.evaluate(f"""(()=>{{const e=document.querySelectorAll({json.dumps(sel)})[{nth}]; if(!e) return null;
          let p=e.parentElement; while(p&&p!==document.body){{const cs=getComputedStyle(p); if(/(auto|scroll)/.test(cs.overflowY)&&p.scrollHeight>p.clientHeight+2) break; p=p.parentElement;}}
          if(!p||p===document.body) return null;
          const er=e.getBoundingClientRect(), pr=p.getBoundingClientRect();
          if(er.top>=pr.top+8&&er.bottom<=pr.bottom-8) return null;
          p.setAttribute('data-vx-scroll','1');
          return [p.scrollTop, Math.max(0, Math.min(p.scrollHeight-p.clientHeight, p.scrollTop + (er.top+er.height/2) - (pr.top+pr.height/2)))]}})()""")
        if not info:
            return
        a, b = info
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.pg.evaluate(f"document.querySelector('[data-vx-scroll]').scrollTop={a + (b - a) * EASE_IO((i + 1) / n):.1f};0")
            self.tick()
        self.pg.evaluate("document.querySelector('[data-vx-scroll]').removeAttribute('data-vx-scroll');0")

    def click(self, sel=None, xy=None, nth=0, sec=0.7, after=0.35):
        if sel:
            self.reveal(sel, nth)
            xy = self.center(sel, nth)
            assert xy, f'nothing matches {sel}'
        self.move(*xy, sec=sec)
        if sel:
            assert self.hits(sel, nth, xy), f'{sel} is not clickable here (hidden or covered)'
        self.pg.evaluate("document.getElementById('vxCur').querySelector('svg').style.transform='scale(.86)';0")
        self.tick()
        self.pg.mouse.click(*xy)
        self.tick()
        self.pg.evaluate("document.getElementById('vxCur').querySelector('svg').style.transform='';0")
        self.hold(after, check=False)

    def go(self, sel, url_part, nth=0, settle=1500):
        """click something that opens another page: the press shows, the picture fades, the new page fades in"""
        xy = self.center(sel, nth)
        assert xy, f'nothing matches {sel}'
        self.move(*xy, sec=0.7)
        assert self.hits(sel, nth, xy), f'{sel} is not clickable here (hidden or covered)'
        self.pg.evaluate("document.getElementById('vxCur').querySelector('svg') && (document.getElementById('vxCur').querySelector('svg').style.transform='scale(.86)');document.getElementById('vxCur').style.scale=document.getElementById('vxCur').classList.contains('is-dot')?'.8':'';0")
        self.tick(); self.tick()
        self.fade_out(0.35)
        self.pg.mouse.click(*xy)
        if os.environ.get('VX_DEBUG'):
            print("go: clicked", sel, xy, self.pg.url, self.pg.evaluate("[document.getElementById(\"searchPanel\")?.hidden, document.activeElement?.outerHTML.slice(0,80), document.getElementById(\"searchInput\")?.value]"))
        self.follow(url_part, settle)
        self.cur = list(xy)

    def tap(self, sel=None, xy=None, nth=0, sec=0.5, after=0.35):
        """phone: the dot moves to the spot and taps"""
        if sel:
            self.reveal(sel, nth)
            xy = self.center(sel, nth)
            assert xy, f'nothing matches {sel}'
        self.move(*xy, sec=sec)
        if sel:
            assert self.hits(sel, nth, xy), f'{sel} is not tappable here (hidden or covered)'
        self.pg.evaluate("document.getElementById('vxCur').style.scale='.8';0"); self.tick()
        self.pg.mouse.click(*xy)
        self.tick()
        self.pg.evaluate("document.getElementById('vxCur').style.scale='';0")
        self.hold(after, check=False)

    def type(self, text, cps=16, into=None):
        if into:      # make sure the keys land in that box (a stray space would scroll the page)
            self.pg.evaluate(f"(()=>{{const e=document.querySelector({json.dumps(into)});e&&e.focus({{preventScroll:true}})}})();0")
        per = max(1, round(self.fps / cps))
        for ch in text:
            self.pg.keyboard.type(ch)
            for _ in range(per):
                self.tick()

    def jump(self, y):
        """cut to a new position (only ever behind a fade): wait until the pictures there are in"""
        self.pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}});0")
        self.settle(200)
        self.ready()

    def glide(self, y, sec=1.2, ease=EASE_IO):
        """a scroll that is itself the feature (inside a held section, a list moving by whole rows)"""
        y0 = self.pg.evaluate('scrollY')
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.pg.evaluate(f"window.scrollTo({{top:{y0 + (y - y0) * ease((i + 1) / n):.2f},behavior:'instant'}});0")
            self.tick()

    def hglide(self, sel, x, sec=0.9, ease=EASE_IO):
        """slide a row sideways (a swipe), landing on a card edge"""
        sel = json.dumps(sel)
        x0 = self.pg.evaluate(f"(()=>{{const e=document.querySelector({sel});e.style.scrollSnapType='none';e.style.scrollBehavior='auto';return e.scrollLeft}})()")
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.pg.evaluate(f"document.querySelector({sel}).scrollLeft={x0 + (x - x0) * ease((i + 1) / n):.2f};0")
            self.tick()
        self.pg.evaluate(f"(()=>{{const e=document.querySelector({sel});e.scrollLeft={x};e.style.scrollSnapType='';e.style.scrollBehavior=''}})();0")

    def _matte_for(self, r):
        """given a CUT_CHECK result with boxes, the cover bands that would hide every cut sliver: (te, bs, area) or None"""
        vh = self.h
        cuts, boxes = r['cuts'], r['boxes']
        nb = r.get('top', 0); vb = r.get('bottom', vh)
        bot = [c for c in cuts if c['b'] > vb]
        topc = [c for c in cuts if c['t'] < nb]
        if len(bot) + len(topc) != len(cuts):
            return None                       # something cut sideways: no
        bs = min(c['t'] for c in bot) if bot else None
        te = max(c['b'] for c in topc) if topc else None
        if bs is not None and bs < vb * 0.55: return None     # never cover more than ~45% of the frame
        if te is not None and te > vh * 0.45: return None
        if te is not None and te < nb: te = nb
        if te is not None and bs is not None and te >= bs: return None
        if not all(not (bs is not None and t < bs - 2 and b > bs + 2) and not (te is not None and t < te - 2 and b > te + 2) for t, b in boxes):
            return None
        return te, bs, (vh - bs if bs is not None else 0) + (te or 0)

    def frame_y(self, top, height, prefer='center', lo=None, hi=None, step=4, matte_ok=True):
        """the scroll position closest to the preferred one where nothing on screen is cut; failing that,
        the one where only a sliver of a neighbouring row is cut at one edge (covered by a matte).
        Returns (y, matte) with matte = (top_band_end, bottom_band_start) or None."""
        vh = self.h
        if lo is None: lo = top + min(0, height - vh) - 240
        if hi is None: hi = top + max(0, height - vh) + 240
        want = {'center': top + (height - vh) / 2, 'top': top, 'bottom': top + height - vh}.get(prefer, prefer)
        want = min(max(want, lo), hi)
        cands = sorted(range(int(lo), int(hi) + 1, step), key=lambda y: abs(y - want))[:500]
        self.pg.evaluate(f"(()=>{{const s=document.createElement('style');s.id='vxSettled';s.textContent={json.dumps(SETTLED_CSS)};document.head.appendChild(s)}})();window.__vxBoxes=1;0")
        best, bestm = None, None
        for y in cands:
            self.pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}});0")
            r = self.pg.evaluate(CUT_CHECK)
            cuts, boxes = r['cuts'], r['boxes']
            if not cuts:
                best, bestm = y, None
                break
            if not matte_ok:
                continue
            mm = self._matte_for(r)
            if mm is None:
                continue
            te, bs, area = mm
            if bestm is None or area < bestm[2] - 8:
                best, bestm = y, (te, bs, area)
        self.pg.evaluate("document.getElementById('vxSettled').remove();window.__vxBoxes=0;0")
        if best is None:
            return None, None
        return best, (bestm[:2] if bestm else None)

    def refine(self, reach=240, step=6):
        """after the page has settled (drifting photos in place), nudge the frame until nothing is cut;
        failing that, the nearest frame where only a sliver at the top or bottom is cut, covered by a matte"""
        y0 = self.pg.evaluate('scrollY')
        if not self.cuts():
            return y0
        self.set_matte(None)
        offs = [0] + [k * sgn for k in range(step, reach + 1, step) for sgn in (1, -1)]
        best = None
        for o in offs:
            self.pg.evaluate(f"window.scrollTo({{top:{y0 + o},behavior:'instant'}});0")
            self.settle(60)
            self.pg.evaluate(f"(()=>{{const s=document.createElement('style');s.id='vxSettled';s.textContent={json.dumps(SETTLED_CSS)};document.head.appendChild(s)}})();window.__vxBoxes=1;0")
            r = self.pg.evaluate(CUT_CHECK)
            self.pg.evaluate("document.getElementById('vxSettled').remove();window.__vxBoxes=0;0")
            if not r['cuts']:
                return y0 + o
            if best is None:
                mm = self._matte_for(r)
                if mm is not None:
                    best = (o, mm)
        if best is not None:
            o, (te, bs, _) = best
            self.pg.evaluate(f"window.scrollTo({{top:{y0 + o},behavior:'instant'}});0"); self.settle(60)
            self.set_matte((te, bs))
            if not self.cuts():
                return y0 + o
        self.set_matte(None)
        self.pg.evaluate(f"window.scrollTo({{top:{y0},behavior:'instant'}});0"); self.settle(60)
        print('refine: no clean frame near', y0, '@', self.shot, flush=True)
        return None

    def clean(self):
        """if what is on screen now has something cut (a list changed under a tray), re-frame it behind a quick fade"""
        if self.cuts():
            self.fade_out(0.25); self.refine(); self.ready(); self.fade_in(0.25)

    def stops(self, top, height, first_slack=160):
        """clean stops (y, matte) that walk a section taller than the screen, each on whole rows"""
        vh = self.h
        if height <= vh:
            y, m = self.frame_y(top, height)
            return [(y, m)] if y is not None else []
        ys = []
        y, m = self.frame_y(top, height, prefer=top, lo=top - first_slack, hi=top + first_slack)
        if y is None:
            return []
        ys.append((y, m))
        end = top + height - vh
        while ys[-1][0] < end - 4:
            prev = ys[-1][0]
            y, m = self.frame_y(top, height, prefer=min(prev + vh - 40, end), lo=prev + 160, hi=min(prev + vh, end + first_slack))
            if y is None or y <= prev:
                break
            ys.append((y, m))
        return ys
