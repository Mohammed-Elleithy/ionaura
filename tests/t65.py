# School safeguarding: review reported messages
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dSc');pg.wait_for_timeout(2500)
    assert pg.locator('#reprv .repc').count()==1
    pg.fill('[data-rn="1"]','Spoke to the student and parents.');pg.click('[data-rv="1"]');pg.wait_for_timeout(800)
    t=pg.locator('#reprv').inner_text();assert 'No reported messages waiting' in t and 'Reviewed reports (1)' in t, t
    assert not errs, errs
    print('t65 ok');b.close()
