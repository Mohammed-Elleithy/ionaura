# Reuse an assessment and homework in another class
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500)
    pg.fill('#cn','Year 11 Science (demo)');pg.click('#ncf button');pg.wait_for_timeout(1500)
    pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('#cpya');pg.wait_for_timeout(600);pg.locator('[data-cc]').first.check();pg.click('#cpg');pg.wait_for_timeout(800)
    assert 'Copied to 1 class' in pg.locator('#cpm').inner_text()
    pg.evaluate("location.hash='#hwr-demo-hw'");pg.wait_for_timeout(2000)
    pg.click('#cpyc');pg.wait_for_timeout(600);pg.locator('[data-cc]').first.check();pg.click('#cpg');pg.wait_for_timeout(800)
    assert 'Copied to 1 class' in pg.locator('#cpm').inner_text()
    n=pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));return [d.assess.length,d.homework.filter(h=>h.title.startsWith('B1 characteristics')).length]})()")
    assert n==[3,2], n
    assert not errs, errs
    print('t69 ok');b.close()
