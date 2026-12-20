# Teacher getting-started checklist and class-list file import for login cards
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500)
    t=pg.locator('#obk').inner_text();print(t.replace('\n',' | ')[:200]);assert '3 of 5 done' in t, t
    pg.click('.tabs [data-t="progress"]');pg.wait_for_timeout(800);pg.evaluate("location.hash='#home'");pg.reload();pg.wait_for_timeout(2500)
    assert '4 of 5 done' in pg.locator('#obk').inner_text()
    pg.screenshot(path='/tmp/ob.png')
    pg.click('#obx');pg.wait_for_timeout(300);pg.reload();pg.wait_for_timeout(2500);assert pg.locator('#obk').count()==0
    pg.click('.tabs [data-t="students"]');pg.wait_for_timeout(1000);pg.click('#mgb');pg.wait_for_selector('#mgfile')
    open('/tmp/list.csv','w').write('First name;Last name\nAna;Costa\nRui;Lopes\n')
    pg.set_input_files('#mgfile','/tmp/list.csv');pg.wait_for_timeout(500)
    assert pg.locator('#mgn').input_value()=='Ana Costa\nRui Lopes', pg.locator('#mgn').input_value()
    assert not errs, errs
    print('t92 ok');b.close()
