from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1300,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    pg.click('#dT');pg.wait_for_timeout(1200)
    pg.click('.dz summary');pg.fill('#dcn','wrong');pg.click('#dcf2 button');pg.wait_for_timeout(500);print('still:',pg.locator('#ctabs').count())
    pg.fill('#dcn','Year 10 Science (demo)');pg.click('#dcf2 button');pg.wait_for_timeout(1200)
    print('after:',pg.locator('#app').inner_text()[:250].replace('\n',' | '));print(errs);b.close()
