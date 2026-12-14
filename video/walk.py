"""Azizi website walkthrough v2: one live take, no fades between parts, no on-screen text, voice-over timed to the
action. Run:  python3 walk.py sheet|video [part ...]   (parts: intro filters ai results saves detail lead home phone end)"""
import json, os, re, sys, time
from rec import Rec, OUT, EASE_IO, EASE_OUT

VO = json.load(open('/home/claude/vo2/durs.json'))
FRAMES = '/home/claude/vxframes'
Q = 'Find me a 2 bedroom near the metro under AED 1.5M'
FOLLOW = 'What rent could I earn at Metro Heights?'

# the site's background films are swapped for their frames, so they play at true speed while time is held per frame
VID_SWAP = r"""
(() => {
  document.querySelectorAll('video.bgvid').forEach(v => {
    if (v.dataset.vxDone) return; v.dataset.vxDone = 1;
    const name = /hero/.test(v.getAttribute('src')) ? 'hero' : /clouds/.test(v.getAttribute('src')) ? 'clouds' : null;
    if (!name) return;
    const im = document.createElement('img');
    im.className = v.className.replace('bgvid', '').trim(); im.dataset.vx = name; im.dataset.n = name === 'hero' ? 193 : 241;
    im.alt = ''; im.src = '/vx/' + name + '/001.jpg'; im.decoding = 'sync';
    v.before(im); v.style.visibility = 'hidden'; v.play = () => Promise.resolve(); v.pause();
  });
  window.__vxT = async ms => {
    const ps = [];
    document.querySelectorAll('img[data-vx]').forEach(im => {
      const r = im.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50 || !r.width) return;
      const i = Math.floor(ms / 1000 * 24) % +im.dataset.n + 1;
      const s = '/vx/' + im.dataset.vx + '/' + String(i).padStart(3, '0') + '.jpg';
      if (im.dataset.cur !== s) { im.dataset.cur = s; im.src = s; ps.push(im.decode().catch(() => 0)); }
    });
    await Promise.all(ps);
  };
})(); 0
"""


class Walk(Rec):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.g = 0                 # frames filmed across every part
        self.vo_log = []           # (seconds from the start of the film, line)
        self.vo_end = 0

    def __enter__(self):
        super().__enter__()
        def serve(route):
            p = FRAMES + route.request.url.split('/vx', 1)[1].split('?')[0]
            route.fulfill(path=p) if os.path.exists(p) else route.abort()
        self.ctx.route('**/vx/**', serve)
        return self

    def arrived(self, settle):
        super().arrived(0)
        self.pg.evaluate(VID_SWAP)
        self.settle(settle)
        self.ready()

    def caption(self, text):       # no words on screen in this film
        pass

    def tick(self, capture=True):
        self.adv(1000 / self.fps)
        if self.mode == 'video' and capture:
            self.pg.evaluate(f"window.__vxT ? window.__vxT({self.acc[1]}) : 0")
            self.paint_overlay()
            self.ff.stdin.write(self.pg.screenshot(type='jpeg', quality=92))
        self.frames += 1
        self.g += 1

    def hold(self, sec, label=None, check=False):
        n = max(1, round(sec * self.fps))
        for i in range(n):
            self.tick()
            if self.mode == 'sheet' and i == n // 2 and label:
                self.snap(label, True)
                c = self.sheet[-1][2]
                print(('CUT ' if c else 'ok  ') + label, c[:4], flush=True)

    def say(self, key, gap=0.35):
        """start a voice line now; the action may carry on while it plays"""
        self.wait(0)
        self.vo_log.append((round(self.g / self.fps, 3), key))
        self.vo_end = self.g + round((VO[key] + gap) * self.fps)

    def wait(self, extra=0.0, label=None):
        """hold until the current line has finished (plus a breath)"""
        n = self.vo_end - self.g + round(extra * self.fps)
        if n > 0:
            self.hold(n / self.fps, label)

    def nth(self, sel, pattern):
        i = self.js(f"[...document.querySelectorAll({json.dumps(sel)})].findIndex(e=>/{pattern}/i.test(e.textContent))")
        assert i >= 0, f'no {sel} matching {pattern}'
        return i

    def nav(self, sel, url_part, nth=0, settle=300):
        """click something that opens another page; the new page simply loads, as in a browser"""
        self.reveal(sel, nth)
        xy = self.center(sel, nth)
        assert xy, f'nothing matches {sel}'
        self.move(*xy, sec=0.7)
        self.pg.evaluate("document.getElementById('vxCur').querySelector('svg').style.transform='scale(.86)';0")
        self.tick(); self.tick()
        self.pg.mouse.click(*xy)
        self.follow(url_part, settle)
        self.cur = list(xy)
        self.paint_overlay()

    def section(self, sel):
        return self.js(f"(()=>{{const e=document.querySelector({json.dumps(sel)});const b=e.getBoundingClientRect();return [Math.round(b.top+scrollY),Math.round(b.height)]}})()")

    def scroll_to(self, y, speed=900, lo=0.9, hi=3.2):
        """a smooth scroll, as with a trackpad: time follows the distance"""
        y0 = self.js('scrollY')
        if getattr(self, 'matte', None): self.set_matte(None)
        sec = min(hi, max(lo, abs(y - y0) / speed))
        self.glide(y, sec=sec)


def settle_clean(r, speed=500):
    """if something on screen is cut now, glide (not jump) to the nearest scroll position where nothing is"""
    if not r.cuts(): return
    y0 = r.js('scrollY')
    y = r.refine()
    m = getattr(r, 'matte', None)
    r.js(f"window.scrollTo({{top:{y0},behavior:'instant'}});0"); r.set_matte(None)
    if y is None or m: print('no clean spot near', y0); return     # never cover part of the screen with a band
    r.scroll_to(y, speed=speed, lo=0.6, hi=1.2)


def clean_y(r, top, h, prefer='center'):
    """the scroll position nearest the wanted one where nothing on screen is cut"""
    return r.frame_y(top, h, prefer=prefer, matte_ok=False)


def to_sec(r, sel, prefer='center', **kw):
    top, h = r.section(sel)
    y0 = r.js('scrollY')
    y, m = clean_y(r, top, h, prefer)
    r.js(f"window.scrollTo({{top:{y0},behavior:'instant'}});0")
    if y is None:
        print('no clean frame for', sel); y, m = top, None
    r.set_matte(None)
    r.scroll_to(y, **kw)
    if m: r.set_matte(m)
    return top, h


# ------------------------------------------------------------------ parts
def intro(r):
    r.start_shot('w1_intro')
    r.open('index.html', settle=0)
    r.cur = [1500, 760]
    r.hold(0.6)
    r.say('intro'); r.hold(4.6, 'Intro · logo')
    r.say('hero'); r.move(1180, 640, sec=2.2); r.wait(0, 'Hero')


def filters(r):
    r.start_shot('w2_filters')
    r.say('filters')
    r.click('.modepill__opt[data-kind=search]'); r.hold(0.5, 'Search mode')
    r.click('.sf[data-key=area] .sf__btn'); r.hold(0.6, 'Community menu')
    r.click('#sfMenu .sf-opt', nth=r.nth('#sfMenu .sf-opt', 'Al Furjan')); r.hold(0.3)
    r.click('.sf[data-key=type] .sf__btn'); r.hold(0.5)
    r.click('#sfMenu .sf-opt', nth=r.nth('#sfMenu .sf-opt', 'Apartment')); r.hold(0.3)
    r.click('.sf[data-key=beds] .sf__btn'); r.hold(0.5)
    r.click('#sfMenu .sf-opt', nth=r.nth('#sfMenu .sf-opt', '^\\s*2')); r.hold(0.3)
    r.wait(0, 'Filters picked')
    r.say('adv')
    r.click('.sf__more'); r.hold(0.8, 'Advanced filters')
    r.click('#sfAdv .sf-chip', nth=r.nth('#sfAdv .sf-chip', 'Ready to move')); r.hold(0.6)
    r.click('#sfAdv .sf-chip', nth=r.nth('#sfAdv .sf-chip', 'metro')); r.hold(0.6)
    r.wait(0.3, 'Advanced filters · chosen')
    r.click('.sf-adv__close'); r.hold(0.5)


def ai(r):
    r.start_shot('w3_ai')
    r.click('.modepill__opt[data-kind=ai]'); r.hold(0.5)
    r.say('ai')
    r.click('#searchInput'); r.hold(1.0, 'AI suggestions')
    r.wait(0)
    r.say('type')
    r.type(Q, cps=19, into='#searchInput')
    r.wait(0.2, 'Typed')
    r.nav('#searchSubmit', 'ai.html', settle=200)


def results(r):
    r.start_shot('w4_results')
    r.say('res1')
    r.move(*r.center('.home', 0), sec=2.4); r.hold(1.0, 'AI answer')
    r.move(420, 470, sec=1.6)
    r.wait(0)
    r.say('res2')
    r.move(*r.center('.home .home__name', 0), sec=1.0); r.hold(0.6)
    r.move(*r.center('.home .home__name', 1), sec=1.0)
    r.wait(0.2, 'Homes')


def saves(r):
    r.start_shot('w5_saves')
    r.say('wish')
    r.click('.home .wlh--card', nth=0); r.hold(0.6)
    r.click('.home .wlh--card', nth=1); r.hold(0.6)
    r.click('.wl-nav'); r.hold(1.0, 'Wishlist')
    r.wait(0.2)
    r.click('.wl__x'); r.hold(0.5)
    r.say('compare')
    r.click('.home .home__pick', nth=0); r.hold(0.3)
    r.click('.home .home__pick', nth=1); r.hold(0.4)
    r.click('#compareGo'); r.hold(1.2, 'Compare')
    r.move(1200, 640, sec=1.6)
    r.wait(0.4, 'Compare · read')
    r.click('#cmpClose'); r.hold(0.5)
    # keep refining in the bar at the bottom
    r.say('refine')
    r.click('#askInput'); r.hold(0.8, 'Refine chips')
    r.click('.dock__chip', nth=r.nth('.dock__chip', 'ready to move')); r.hold(0.5)
    r.click('#askGo'); r.hold(1.2); settle_clean(r); r.hold(0.6, 'Refined')
    r.wait(0.2)
    r.say('follow')
    r.click('#askInput'); r.hold(0.3)
    r.js("(()=>{const i=document.getElementById('askInput');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))})();0")
    r.type(FOLLOW, cps=19, into='#askInput')
    r.click('#askGo'); r.hold(1.6)
    # the answer arrives further down: follow it
    y = r.js("""(()=>{const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let hit=null;
      while(tw.nextNode()){const t=tw.currentNode;if(/rent could I earn/i.test(t.nodeValue)&&!t.parentElement.closest('form,input,.ask'))hit=t.parentElement;}
      if(!hit)return scrollY;return Math.max(0,Math.round(hit.getBoundingClientRect().top+scrollY-140))})()""")
    r.scroll_to(y); r.hold(1.2, 'Follow-up answer')
    r.wait(0.6)


def detail(r):
    r.start_shot('w6_detail')
    r.scroll_to(0)
    r.say('detail')
    r.click('.home .home__name', nth=0); r.hold(1.2, 'Detail panel')
    r.click('.hp__tab', nth=r.nth('.hp__tab', 'Payment plan')); r.hold(1.6, 'Detail · payment plan')
    r.click('.hp__tab', nth=r.nth('.hp__tab', 'Investment')); r.hold(1.2)
    r.wait(0)
    r.say('project')
    r.nav('.hp__link', 'project.html', settle=300)
    r.hold(0.8); settle_clean(r); r.hold(0.8, 'Project · top')
    top, _ = r.section('.pd__pano') if r.js("!!document.querySelector('.pd__pano')") else (1400, 0)
    r.scroll_to(top - 120, speed=700); r.hold(0.4)
    hint = r.center('.pd__panoHint')
    if hint: r.move(*hint, sec=1.0)
    r.wait(0.3, 'Project · 360')
    r.scroll_to(0, speed=1200)


def lead(r):
    r.start_shot('w7_lead')
    r.say('lead')
    reg = r.nth('.pd__btn--solid', 'Register interest')
    r.click('.pd__btn--solid', nth=reg); r.hold(0.9, 'Register interest')
    r.click('.ri__field input', nth=0); r.type('Rahul Menon', cps=14, into='.ri__field input')
    r.click('.ri__field input', nth=1); r.type('+971 50 123 4567', cps=14)
    r.click('.ri__field input', nth=2); r.type('rahul.menon@gmail.com', cps=18)
    r.click('.ri__radio', nth=0); r.hold(0.3)
    r.click('.ri__consent input'); r.hold(0.4, 'Register interest · filled')
    r.wait(0)
    r.say('lead2')
    r.click('.ri__send'); r.hold(1.4, 'Register interest · sent')
    r.wait(0.6)
    close = '.ri__close'
    r.click(close); r.hold(0.5)


HOME = [  # selector, voice line, how far into the section to settle (fraction of the screen above its top)
    ('.about', 'about'), ('.possibilities', 'poss'), ('.burj', 'burj'), ('.location', 'comm'),
]


def home(r):
    r.start_shot('w8_home')
    r.say('home')
    r.nav('.nav__logo', 'index.html', settle=0)
    r.pg.keyboard.press('Escape')                      # a key press skips the logo intro on a return visit
    r.settle(400); r.ready()
    r.cur = [1500, 700]
    r.hold(1.0, 'Home again')
    r.wait(0)
    for sel, key in HOME:
        r.say(key)
        if key == 'comm':                              # the photo half fills the screen exactly at the section top
            r.scroll_to(r.section(sel)[0])
        else:
            to_sec(r, sel, prefer='top' if key == 'poss' else 'center')
        if key == 'poss':
            pass
        if key == 'burj':
            r.move(*r.center('.burj__rotate'), sec=1.0)
        r.wait(0.2, key)
        if key == 'poss':                              # the held signature projects, one per scroll
            top, h = r.section('#slidesPin')
            r.scroll_to(top)
            for k in range(1, 4):
                r.scroll_to(top + 1080 * k, lo=1.4, hi=1.4); r.hold(1.0, f'Venice {k}')
    # categories: the row slides while the section holds
    r.say('cat')
    top, h = to_sec(r, '#catPin')
    r.glide(top + h - 1080, sec=max(VO['cat'] + 0.6, 4.0)); r.hold(0.4, 'Categories')
    # invest: the globe follows the scroll and lands on Dubai as the section fills the screen
    r.say('invest')
    top, h = r.section('.invest')
    r.glide(top, sec=VO['invest'] - 1.0); r.wait(0.3, 'Invest')
    r.say('gallery'); to_sec(r, '.gallery', prefer='top'); r.move(*r.center('.gtile--cap'), sec=0.9); r.wait(0.3, 'Gallery')
    r.say('recog'); to_sec(r, '.recog')
    r.click('.recog__arrow[data-dir="1"]', sec=0.6); r.hold(0.8); r.click('.recog__arrow[data-dir="1"]', sec=0.3)
    r.wait(0.3, 'Recognition')
    r.say('testi'); to_sec(r, '.testi'); r.click('.testi .sl-arrow', nth=1, sec=0.6); r.wait(0.5, 'Testimonials')
    r.say('journal'); to_sec(r, '.journal'); r.wait(0.4, 'Journal')
    r.say('book'); to_sec(r, '#book')
    r.click('.book__tabs button', nth=1, sec=0.6); r.hold(0.6); r.click('.book__tabs button', nth=2, sec=0.4)
    r.wait(0.3, 'Book')
    r.say('clouds'); to_sec(r, '.clouds'); r.move(1500, 760, sec=1.2); r.wait(0.4, 'Clouds')
    r.say('allday'); r.wait(0.6, 'All day')
    r.scroll_to(0, speed=6000, hi=2.4); r.hold(1.0, 'Top')


def phone(r):
    r.start_shot('w9_phone')
    r.open('index.html', settle=0)
    r.cur = [300, 700]
    r.say('phone')
    r.hold(5.0, 'Phone · intro')
    r.tap('.mnav__burger'); r.hold(1.4, 'Phone · menu')
    r.tap('.mnav__burger'); r.hold(0.4)
    r.hold(0.4)
    to_sec(r, '.possibilities', prefer='top', speed=700); r.hold(0.8, 'Phone · scroll')
    r.scroll_to(0, speed=2500); r.hold(0.4)
    r.tap('#searchInput'); r.hold(0.6)
    r.type('Ready to move apartments in Dubai', cps=16, into='#searchInput')
    r.nav('#searchSubmit', 'ai.html', settle=200)
    r.hold(1.2); settle_clean(r); r.hold(0.8, 'Phone · results')
    to_sec(r, '.home', prefer='center', speed=600); r.hold(1.0, 'Phone · home card')
    r.wait(0.6)


END_HTML = ('<html><body style="margin:0;background:#14100d;display:grid;place-items:center;height:100vh">'
            '<img src="{base}assets/logo-light.svg" style="width:380px;height:auto;display:block"></body></html>')


def end(r):
    from rec import BASE
    r.start_shot('w10_end')
    r.pg.set_content(END_HTML.format(base=BASE)); r.pg.wait_for_timeout(800)
    r.cdp.send('Animation.setPlaybackRate', {'playbackRate': 0})
    from rec import OVERLAY
    r.pg.evaluate(OVERLAY); r.cur = [-200, -200]
    r.fade = 1.0; r.fade_in(0.8)
    r.say('end'); r.wait(1.0, 'End'); r.fade_out(1.0)


PARTS = {'intro': intro, 'filters': filters, 'ai': ai, 'results': results, 'saves': saves, 'detail': detail,
         'lead': lead, 'home': home, 'phone': phone, 'end': end}
DESKTOP = ['intro', 'filters', 'ai', 'results', 'saves', 'detail', 'lead', 'home']

if __name__ == '__main__':
    mode = sys.argv[1]
    which = sys.argv[2:] or DESKTOP
    ph = which == ['phone']
    with Walk(mode, w=393 if ph else 1920, h=852 if ph else 1080, dsf=2 if ph else 1, phone=ph) as r:
        for p in which:
            PARTS[p](r)
        r.end_shot()
        tag = '_'.join(which) if len(which) < 4 else 'desktop'
        json.dump({'fps': r.fps, 'frames': r.g, 'vo': r.vo_log}, open(f'{OUT}/walk_{tag}.json', 'w'), indent=1)
        json.dump([(l, p, c) for l, p, c in r.sheet], open(f'{OUT}/wsheet_{tag}.json', 'w'), indent=1)
        print('frames', r.g, 'secs', r.g / r.fps, 'errors', r.errors[:5])
