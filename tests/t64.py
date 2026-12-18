# Teacher with two classes can compare them; school view shows chapters by class
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500)
    pg.fill('#cn','Year 11 Science (demo)');pg.click('#ncf button');pg.wait_for_timeout(2000)
    pg.evaluate("location.hash='#learn'");pg.wait_for_timeout(500);pg.evaluate("location.hash='#home'");pg.wait_for_timeout(2500)
    assert pg.locator('#cmpc').count()==1
    pg.click('#cmpc summary');pg.wait_for_timeout(2500)
    t=pg.locator('#cmpco').inner_text();print(t[:300].replace('\n',' | '))
    assert 'Year 11 Science (demo)' in t and 'Chapters by class' in t
    assert not errs, errs
    print('t64 ok');b.close()
