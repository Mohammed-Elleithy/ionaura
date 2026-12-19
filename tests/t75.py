# Teacher shares a term report; the parent sees it
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dPa');pg.wait_for_timeout(1500)
    kid=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return (d.users[d.me].kids||[])[0]})()");print('kid',kid)
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(2000)
    pg.evaluate(f"location.hash='#st-{kid}'");pg.wait_for_timeout(2500)
    pg.click('#rdr');pg.wait_for_timeout(800)
    sv=pg.locator('#rbox button.p').first;sv.click();pg.wait_for_timeout(1200)
    pg.locator('[data-nsh]').first.click();pg.locator('[data-nsh]').first.click();pg.wait_for_timeout(1200)
    assert 'Shared with family' in pg.locator('#app').inner_text()
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dPa');pg.wait_for_timeout(1500)
    pg.evaluate(f"localStorage.setItem('ion-tour-done','1');location.hash='#child-{kid}'");pg.wait_for_timeout(2500)
    t=pg.locator('#crep').inner_text();print(t[:200])
    assert 'Term reports' in t
    assert not errs, errs
    print('t75 ok');b.close()
