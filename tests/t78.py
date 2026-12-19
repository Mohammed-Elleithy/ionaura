# School-wide common assessment: share, use in another class, school sees classes side by side
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.fill('#cn','Year 10 Science B (demo)');pg.click('#ncf button');pg.wait_for_timeout(1500)
    pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('#shsc');pg.click('#shsc');pg.wait_for_timeout(800)
    assert 'School assessment' in pg.locator('#app').inner_text()
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(2000)
    pg.locator('#ctabs button',has_text='Year 10 Science B').click();pg.wait_for_timeout(1200)
    pg.locator('[data-t="assess"]').first.click();pg.wait_for_timeout(1500)
    assert pg.locator('#sabox').count()==1
    pg.click('[data-usesa]');pg.wait_for_timeout(2000)
    assert '#as-' in pg.url
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dSc');pg.wait_for_timeout(2500)
    pg.locator('[data-sat] summary').first.click();pg.wait_for_timeout(1000)
    t=pg.locator('#sao').inner_text();print(t[:400])
    assert 'Year 10 Science (demo)' in t and 'Year 10 Science B (demo)' in t
    assert not errs, errs
    print('t78 ok');b.close()
