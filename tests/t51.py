from playwright.sync_api import sync_playwright
U='file:///tmp/demo/'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U+'index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-lang','es')");pg.reload();pg.wait_for_timeout(800)
    print(pg.eval_on_selector_all('footer a','e=>e.map(x=>x.getAttribute("href")+"="+x.textContent)'))
    pg.click('#flang');pg.screenshot(path='/tmp/flang.png',clip={'x':0,'y':600,'width':1100,'height':200})
    pg.goto(U+'schools.es.html');pg.wait_for_timeout(300);pg.screenshot(path='/tmp/sch_es.png')
    pg.goto(U+'privacy.pt.html');pg.wait_for_timeout(300);print(pg.inner_text('main')[:200])
    print(errs);b.close()
