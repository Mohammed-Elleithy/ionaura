# Owner usage numbers (demo teacher is the demo owner)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#owner'");pg.wait_for_timeout(2000)
    t=pg.locator('#kpiz').inner_text();assert 'students' in t and 'Answers per week' in t and 'By school' in t
    assert not errs, errs
    print('t66 ok');b.close()
