from playwright.sync_api import sync_playwright
U='file:///tmp/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1250,'height':850});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1');localStorage.setItem('ion-lang','es')");pg.reload();pg.wait_for_timeout(800)
    pg.screenshot(path='/tmp/es_auth.png')
    pg.click('#dS');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/es_home.png')
    pg.goto(U+'#ch-b1');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/es_eng.png')
    pg.goto(U);pg.wait_for_timeout(600);pg.click('#out');pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/es_teacher.png')
    pg.select_option('#langsel','pt');pg.wait_for_timeout(1500);print('lang now',pg.evaluate('I18N.lang'),pg.inner_text('#nav').replace('\n',' '))
    print(errs);b.close()
