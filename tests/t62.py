# Comment bank in the assessment marks grid
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('.cbk summary');pg.wait_for_timeout(300)
    assert pg.locator('[data-cbu]').count()==3
    pg.fill('#cbi','Revise B1 magnification.');pg.click('#cbf button');pg.wait_for_timeout(300)
    assert pg.locator('[data-cbu]').count()==4
    pg.locator('#mg .cm').first.click();pg.wait_for_timeout(200)
    tn=pg.locator('#mg tr.cr:not([hidden]) .tnote').first;tn.click()
    pg.locator('[data-cbu]').last.click();pg.wait_for_timeout(200)
    assert 'Revise B1 magnification.' in tn.input_value()
    pg.locator('[data-cbd]').last.click();pg.wait_for_timeout(300)
    assert pg.locator('[data-cbu]').count()==3
    assert not errs, errs
    print('t62 ok');b.close()
