from playwright.sync_api import sync_playwright
R=[]
def ok(n,c): R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1920,'height':1080}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(5000)
    # venice arrows
    t=pg.evaluate("document.getElementById('slidesPin').getBoundingClientRect().top+scrollY"); pg.evaluate(f"scrollTo(0,{t})"); pg.wait_for_timeout(1500)
    pg.click('.slides__arrow--next'); pg.wait_for_timeout(2200)
    ok('venice next arrow', pg.evaluate("document.querySelector('.slides__name').textContent")=='Harbour Residences')
    pg.click('.slides__arrow--prev'); pg.wait_for_timeout(2200)
    ok('venice prev arrow', pg.evaluate("document.querySelector('.slides__name').textContent")=='Azizi Venice')
    ok('venice loc short', pg.evaluate("document.querySelector('.slides__loc').textContent")=='Dubai South')
    ok('venice price', 'AED' in pg.evaluate("document.querySelector('.slides__price').textContent"))
    # proof sliders
    for tid in ['tTrack','jTrack']:
        pg.evaluate(f"document.getElementById('{tid}').scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(600)
        pg.click(f".sl-arrow[data-for='{tid}'][data-dir='1']"); pg.wait_for_timeout(900)
        ok(f'slider {tid} moves', pg.evaluate(f"document.getElementById('{tid}').scrollLeft")>50)
    # booking
    pg.evaluate("document.getElementById('book').scrollIntoView()"); pg.wait_for_timeout(800)
    n=pg.evaluate("document.querySelector('#bookForm select[name=project]').options.length"); ok('project options filled', n>5)
    pg.click('.book__go'); pg.wait_for_timeout(300)
    ok('validation message', 'Please add' in pg.inner_text('.book__err'))
    pg.click('.book__tab[data-kind="Video call"]')
    pg.select_option('select[name=project]', 'venice'); pg.fill('input[name=name]','Sara Ali'); pg.fill('input[name=phone]','501234567')
    pg.evaluate("const d=document.querySelector('input[name=date]'); d.type='date'; const t=new Date(Date.now()+86400000*3); d.value=t.toISOString().slice(0,10)")
    pg.select_option('select[name=time]','11:00'); pg.check('input[name=consent]')
    pg.click('.book__go'); pg.wait_for_timeout(400)
    txt=pg.inner_text('.book__done'); ok('booking confirmation', 'Sara' in txt and 'video call' in txt and 'Azizi Venice' in txt and '+971' in txt); print(' ', txt)
    # register in clouds scrolls to the form
    pg.evaluate("scrollTo(0, document.querySelector('.clouds').getBoundingClientRect().top+scrollY)"); pg.wait_for_timeout(800)
    pg.click('.clouds .btn-pill'); pg.wait_for_timeout(1800)
    ok('clouds register -> form', abs(pg.evaluate("document.getElementById('bookForm').getBoundingClientRect().top"))<900)
    # newsletter + move top
    pg.evaluate("scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(800)
    pg.fill('#newsForm input','bad'); pg.click('.foot__sub'); ok('newsletter validation', 'valid' in pg.inner_text('.foot__msg'))
    pass
    ok('no page errors', not errs); print(errs)
    b.close()
print(sum(1 for _,c in R if c),'/',len(R))
