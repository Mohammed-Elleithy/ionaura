# Teacher working hours shown to parents in a conversation
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(1500);pg.evaluate("location.hash='#account'");pg.wait_for_timeout(1000)
    pg.fill('#wkh','Mon–Fri, 8:00–17:00');pg.click('#wkhs');pg.wait_for_timeout(300)
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dPa');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#new-msg'");pg.wait_for_timeout(1200)
    opts=pg.locator('#nmto option').all_inner_texts();print(opts)
    pg.select_option('#nmto',index=1);pg.fill('#nmb','Hello');pg.click('#nmf button.p');pg.wait_for_timeout(1500)
    t=pg.locator('.hero').inner_text();print(t)
    assert 'Mon–Fri, 8:00–17:00' in t and 'undefined' not in t
    assert not errs, errs
    print('t72 ok');b.close()
