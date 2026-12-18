# Compare two assessments (demo has an autumn test and a December mock)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500)
    pg.locator('[data-t="assess"]').first.click();pg.wait_for_timeout(1500)
    assert pg.locator('.hwc').count()==2 and pg.locator('#cmpd').count()==1
    pg.click('#cmpd summary');pg.wait_for_timeout(300);t=pg.locator('#cmo').inner_text()
    assert 'class average' in t and 'Aisha' in t and 'Topics in both' in t, t[:300]
    pg.locator('#cmpd').screenshot(path='/tmp/cmp.png')
    with pg.expect_download() as d: pg.click('#cmx')
    assert 'Change' in open(d.value.path()).read()
    assert not errs, errs
    print('t61 ok');b.close()
