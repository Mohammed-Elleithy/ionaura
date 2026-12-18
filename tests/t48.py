from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1300,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    pg.click('#dT');pg.wait_for_timeout(1200);pg.click('[data-t="progress"]');pg.wait_for_timeout(500);pg.click('[data-t="checks"]');pg.wait_for_timeout(800)
    print(pg.locator('#tb').inner_text()[:500].replace('\n',' | '));pg.screenshot(path='/tmp/checks.png');print(errs);b.close()
