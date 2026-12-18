# Weekly goal on the student home page
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1800)
    assert pg.locator('#goalbox').count()==1
    pg.select_option('#goalsel','40');pg.wait_for_timeout(300)
    t=pg.locator('#goalbox').inner_text();assert 'of 40' in t, t
    pg.evaluate("location.hash='#learn'");pg.wait_for_timeout(600);pg.evaluate("location.hash='#home'");pg.wait_for_timeout(1200)
    assert pg.locator('#goalsel').input_value()=='40'
    assert not errs, errs
    print('t60 ok');b.close()
