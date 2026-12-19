# Curriculum coverage table on the school overview
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dSc');pg.wait_for_timeout(3000)
    assert 'Curriculum coverage' in pg.locator('#app').inner_text()
    assert not errs, errs
    print('t76 ok');b.close()
