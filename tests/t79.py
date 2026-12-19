# School library: share a homework set, use it in another class, share a link
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.evaluate("location.hash='#hwr-demo-hw'");pg.wait_for_timeout(2000)
    pg.click('#libsh');pg.click('#libsh');pg.wait_for_timeout(800)
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(1500);pg.click('a[href="#library"]');pg.wait_for_timeout(1500)
    assert pg.locator('.libc').count()==2
    card=pg.locator('.libc',has=pg.locator('[data-use]',has_text='Set as homework')).first
    card.locator('[data-use]').click();pg.wait_for_timeout(800)
    print(pg.locator('#lbl').inner_text()[:400]);assert 'used 1 time' in pg.locator('#lbl').inner_text()
    pg.click('#lbn');pg.fill('#lbt','Cell size video');pg.fill('#lbu','https://example.org/v');pg.click('#lbf2 button.p');pg.wait_for_timeout(600)
    assert pg.locator('.libc').count()==3
    pg.fill('#lbq','video');pg.wait_for_timeout(200);assert pg.locator('.libc').count()==1
    pg.locator('[data-use]').first.click();pg.wait_for_timeout(600)
    n=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return [(d.mats||[]).filter(m=>m.title==='Cell size video').length, d.homework.filter(h=>h.title.startsWith('B1 characteristics')).length]})()")
    assert n==[1,2], n
    assert not errs, errs
    print('t79 ok');b.close()
