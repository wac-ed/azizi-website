from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(5500)
    top=pg.evaluate("document.getElementById('slidesPin').getBoundingClientRect().top+scrollY")
    pg.evaluate(f"scrollTo(0,{top-500})"); pg.wait_for_timeout(1200); pg.mouse.move(700,450)
    state=lambda: pg.evaluate("""(()=>{const ks=[...document.querySelectorAll('#slides .slide')];const z=ks.map(s=>+s.style.zIndex||0);const top=z.indexOf(Math.max(...z));
      return [ks[top].dataset.pj, document.querySelector('.slides__info').dataset.pj, document.querySelector('.slides__name').textContent, document.getAnimations().filter(a=>a.playState==='running'||a.playState==='paused').length]})()""")
    def gesture(dy):
        for k in range(6): pg.mouse.wheel(0,dy); pg.wait_for_timeout(16)
    gesture(100); pg.wait_for_timeout(1600); print('arrive', state())
    pg.screenshot(path='/tmp/fig/v_0.png')
    for i in range(3):
        gesture(100); pg.wait_for_timeout(450); pg.screenshot(path=f"/tmp/fig/v_mid{i}.png"); pg.wait_for_timeout(1700); print('fwd', state())
    for i in range(3):
        gesture(-100); pg.wait_for_timeout(2300); print('back', state())
    # change of mind: forward then immediately back via arrows
    pg.evaluate("document.querySelector('.slides__arrow--next').click()"); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('.slides__arrow--prev').click()"); pg.wait_for_timeout(300); pg.screenshot(path="/tmp/fig/v_rev.png"); pg.wait_for_timeout(2200)
    print('reverse', state())
    print(errs); b.close()
