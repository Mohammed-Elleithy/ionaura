# Second marking: sample, enter second marks, agreement stats
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dT');pg.wait_for_timeout(2500);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(2000)
    pg.click('#modp summary');pg.wait_for_timeout(800);pg.click('#mods');pg.wait_for_timeout(300)
    ids=pg.evaluate("[...document.querySelectorAll('[data-mt]')].map(x=>x.dataset.mt)");print(ids);assert len(ids)>=3
    assert 'hidden until' in pg.locator('#modz').inner_text()
    for i,s in enumerate(ids[:3]):
        pg.fill(f'[data-mt="{s}"]',str(20+i));pg.locator(f'[data-mt="{s}"]').dispatch_event('change');pg.wait_for_timeout(300)
    t=pg.locator('#modz').inner_text();print(t[:300].replace('\n',' | '))
    assert 'scripts second-marked' in t
    pg.evaluate("location.hash='#home'");pg.wait_for_timeout(600);pg.evaluate("location.hash='#as-demo-as2'");pg.wait_for_timeout(1500);pg.click('#modp summary');pg.wait_for_timeout(800)
    assert pg.locator('[data-mt]').count()==3
    assert not errs, errs
    print('t74 ok');b.close()
