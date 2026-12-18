from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dS');pg.wait_for_timeout(1500)
    print('tour box',pg.locator('.tourbox').count());pg.screenshot(path='/tmp/h1.png')
    for i in range(6):
        if pg.locator('#tnx').count(): pg.click('#tnx');pg.wait_for_timeout(350)
    print('tour gone',pg.locator('.tourbox').count());pg.screenshot(path='/tmp/h2.png',full_page=True)
    pg.click('#helpbtn');pg.wait_for_timeout(300);pg.fill('#hpq','homework');pg.wait_for_timeout(200);print('guides',pg.locator('.hpg').count());pg.screenshot(path='/tmp/h3.png')
    pg.locator('.hpg summary').first.click();pg.locator('[data-hg]').first.click();pg.wait_for_timeout(1500);print('hash',pg.evaluate('location.hash'),'pulse',pg.locator('.pulse').count())
    for h in ['#learn','#homework','#me']:
        pg.evaluate(f"location.hash='{h}'");pg.wait_for_timeout(1200);print(h,pg.locator('.hero h1').inner_text())
    pg.click('#out');pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(2000)
    for i in range(6):
        if pg.locator('#tnx').count(): pg.click('#tnx');pg.wait_for_timeout(350)
    pg.screenshot(path='/tmp/h4.png',full_page=True);print('today',pg.locator('#ttoday').inner_text()[:150].replace('\n',' | '))
    pg.click('[data-t="assess"]');pg.wait_for_timeout(1000);print('stabs',pg.locator('.stabs').inner_text().replace('\n',' '))
    pg.click('#ttoday [data-gt="homework"]');pg.wait_for_timeout(2500);print('form open',pg.locator('#hf form').count())
    print(errs);b.close()
