from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(800)
    pg.goto('file:///tmp/demo/index.html#ch-p1');pg.wait_for_timeout(900)
    print('start',pg.locator('#pos').inner_text())
    pg.locator('#secs button', has_text='Motion').first.click();pg.wait_for_timeout(300)
    for k in range(4): pg.eval_on_selector('#skp','e=>e.click()');pg.wait_for_timeout(100)
    print('before',pg.locator('#pos').inner_text())
    pg.reload();pg.wait_for_timeout(1200)
    print('after',pg.locator('#pos').inner_text(), pg.locator('.secs [aria-pressed=true]').inner_text())
    print(errs);b.close()
