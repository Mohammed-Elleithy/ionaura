# Scheduled homework: teacher sees "Scheduled", student does not see it yet
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2000)
    pg.click('.tabs [data-t="homework"]');pg.wait_for_timeout(800);pg.click('#nh');pg.wait_for_timeout(500)
    pg.fill('#ht','Next week set');pg.fill('#hpub','2030-01-10T08:00');pg.locator('[data-wch="b1"]').check();pg.click('#gen');pg.wait_for_timeout(500);pg.click('#hwf button.p >> nth=-1');pg.wait_for_timeout(1500)
    t=pg.locator('.hwl').inner_text();assert 'Scheduled' in t and 'Next week set' in t, t[:300]
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1500)
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('triad-demo-db'));const h=d.homework.find(x=>x.title==='Next week set');d.users[d.me].class_id=h.class_id;localStorage.setItem('triad-demo-db',JSON.stringify(d));localStorage.setItem('ion-tour-done','1');}""")
    pg.reload();pg.wait_for_timeout(1500);pg.evaluate("location.hash='#homework'");pg.wait_for_timeout(1500)
    t=pg.locator('#app').inner_text();assert 'B1 characteristics' in t, t[:300]
    assert 'Next week set' not in pg.locator('#app').inner_text()
    assert not errs, errs
    print('t82 ok');b.close()
