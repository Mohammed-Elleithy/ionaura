# Teacher can hide dashboard panels; choice is kept
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500)
    pg.click('#dcus summary');pg.locator('[data-dp="libt"]').uncheck();pg.wait_for_timeout(200)
    assert not pg.locator('a.xcta[href="#library"]').is_visible()
    pg.evaluate("location.hash='#learn'");pg.wait_for_timeout(500);pg.evaluate("location.hash='#home'");pg.wait_for_timeout(2000)
    assert not pg.locator('a.xcta[href="#library"]').is_visible()
    assert not errs, errs
    print('t85 ok');b.close()
