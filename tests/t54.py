from playwright.sync_api import sync_playwright
U='file:///tmp/demo/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1250,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append('PAGE '+str(e)))
    pg.goto(U);pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(1200)
    pg.fill('#cn','Year 11 Test');pg.click('#ncf button');pg.wait_for_timeout(1200)
    pg.click('#ctabs button >> nth=0');pg.wait_for_timeout(1000)
    pg.click('#cbody .dz summary');pg.wait_for_timeout(1000)
    print('move form:',pg.locator('#mvf').count())
    pg.click('#mvf button');pg.wait_for_timeout(1000)
    pg.click('#cbody .dz summary');pg.wait_for_timeout(500)
    pg.click('#arcb');pg.click('#arcb');pg.wait_for_timeout(1200)
    print('archived list:',pg.locator('.arch').inner_text().replace('\n',' | ')[:120])
    pg.click('.arch summary');pg.click('[data-unarch]');pg.wait_for_timeout(1200);print('tabs after restore:',pg.locator('#ctabs button').count())
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dSc');pg.wait_for_timeout(1500)
    if pg.locator('#audz').count(): pg.click('#audz summary');pg.wait_for_timeout(800);print('audit:',pg.locator('#aud').inner_text()[:120].replace('\n',' | '))
    print(errs);b.close()
