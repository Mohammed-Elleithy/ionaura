# Topic badges on a student report, and a toast when a badge is earned
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#st-demo-s0'");pg.wait_for_timeout(2500)
    assert pg.locator('.bdi').count()>=1 and 'Topic badges' in pg.locator('#app').inner_text()
    assert pg.locator('.bdi.gold, .bdi.silver, .bdi.bronze').count()>=1
    assert not errs, errs
    print('t59 ok');b.close()
