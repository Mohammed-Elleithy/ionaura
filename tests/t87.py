# Feedback: student sends (anonymous), teacher-owner publishes, quote listed
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#account'");pg.wait_for_timeout(1000)
    assert pg.locator('#fbn').count()==0
    pg.select_option('#fbr','5');pg.fill('#fbt','The holiday challenge made revision fun.');pg.check('#fbq');pg.click('#fbs');pg.wait_for_timeout(500)
    assert 'Thank you' in pg.locator('#fbx').inner_text()
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(2000);pg.evaluate("location.hash='#owner'");pg.wait_for_timeout(2000)
    pg.click('#fbo summary');pg.wait_for_timeout(800)
    assert 'holiday challenge' in pg.locator('#fbl').inner_text()
    pg.locator('[data-fbp]').first.check();pg.wait_for_timeout(500)
    f=pg.evaluate("JSON.parse(localStorage.getItem('triad-demo-db')).fb[0]");print(f)
    assert f['published'] and f['show_as'] is None and f['role']=='student'
    assert not errs, errs
    print('t87 ok');b.close()
