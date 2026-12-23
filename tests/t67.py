# Quick check-up: one question per topic, results list topics to revise
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(400);pg.evaluate("localStorage.clear();localStorage.setItem('ion-tour-done','1')");pg.reload();pg.wait_for_timeout(700)
    pg.click('#dS');pg.wait_for_timeout(1500);pg.evaluate("localStorage.setItem('ion-tour-done','1');location.hash='#learn'");pg.wait_for_timeout(1200)
    pg.click('a[href="#diag"]');pg.wait_for_timeout(1500)
    print(pg.locator('.hero p').first.inner_text())
    exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
    n=0
    while pg.locator('#skp').count() and n<60:
        try: answer(pg)
        except Exception: pass
        pg.wait_for_timeout(100)
        if pg.locator('#skp').count(): pg.eval_on_selector('#skp','e=>e.click()')
        pg.wait_for_timeout(60);n+=1
    t=pg.locator('#eng').inner_text()
    assert ('Start with these' in t) or ('Every topic right' in t), t[:300]
    assert not errs, errs
    print('t67 ok');b.close()
