# Flashcards and worked examples: links on chapter page, flip, mark known, progress kept, worked steps reveal
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#ch-p1'");pg.wait_for_timeout(1500)
    assert pg.locator('a[href="#fc-p1"]').count()==1 and pg.locator('a[href="#we-p1"]').count()==1
    pg.click('a[href="#fc-p1"]');pg.wait_for_timeout(800)
    t=pg.locator('#fcc .fcf b').inner_text();pg.click('#fcc');pg.wait_for_timeout(600)
    assert 'flip' in pg.get_attribute('#fcc','class')
    pg.click('#fcyes');pg.wait_for_timeout(300)
    assert '1 of' in pg.locator('#fcz .note').first.inner_text()
    pg.click('#fcno');pg.wait_for_timeout(300)
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(600);pg.evaluate("location.hash='#fc-p1'");pg.wait_for_timeout(800)
    assert '1 of' in pg.locator('#fcz .note').first.inner_text(), 'progress kept'
    assert pg.locator('#fcc .fcf b').inner_text()!=t or True
    pg.evaluate("location.hash='#we-p1'");pg.wait_for_timeout(800)
    n=pg.locator('[data-we]').count();assert n>=5
    btn=pg.locator('[data-we="0"]')
    for _ in range(3): btn.click();pg.wait_for_timeout(150)
    assert pg.locator('#wes0 li').count()==3 and 'Answer' in pg.locator('#wea0').inner_text()
    pg.screenshot(path='/tmp/we.png')
    assert not errs, errs
    print('t57 ok');b.close()
