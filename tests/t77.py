# Intervention record with before/after outcome, then close it
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#st-demo-s0'");pg.wait_for_timeout(2500)
    pg.select_option('#ivt','b1');pg.fill('#ivb','Lunchtime catch-up');pg.click('#ivf button');pg.wait_for_timeout(2500)
    t=pg.locator('#pbx').inner_text();i=t.find('Interventions');print(t[i:i+300])
    assert 'Lunchtime catch-up' in t and 'B1' in t[i:i+400]
    assert 'Lunchtime catch-up' not in t[t.find('Notes and comments'):]
    pg.click('[data-ivc]');pg.wait_for_timeout(2500)
    assert 'Closed' in pg.locator('#pbx').inner_text()
    assert not errs, errs
    print('t77 ok');b.close()
