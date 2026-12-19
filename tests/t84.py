# School: all students list with search
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dSc');pg.wait_for_timeout(3000)
    pg.click('#allst summary');pg.wait_for_timeout(300)
    n=pg.locator('#ast tbody tr').count();print(n);assert n==5
    pg.fill('#asq','aisha');pg.wait_for_timeout(200)
    assert pg.locator('#ast tbody tr:not([hidden])').count()==1
    assert 'Demo Teacher' in pg.locator('#ast').inner_text()
    assert not errs, errs
    print('t84 ok');b.close()
