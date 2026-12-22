from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1150,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(900)
    pg.click('a[href="#lab"]');pg.wait_for_timeout(800);print('cards',pg.locator('.hwc').count())
    for pid in ['b4-temp','c4-cu','p1-spring']:
        pg.evaluate(f"location.hash='#lab-{pid}'");pg.wait_for_timeout(600);pg.click('#lrq2');pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/lab1.png',full_page=True)
    pg.evaluate("location.hash='#labreq'");pg.wait_for_timeout(900);pg.fill('#tqg','6');pg.fill('#tqp','Period 3');pg.wait_for_timeout(300)
    print(pg.locator('.treq').inner_text()[:900])
    pg.evaluate("document.body.classList.add('prreq')");pg.emulate_media(media='print');pg.screenshot(path='/tmp/req.png',full_page=True);pg.emulate_media(media='screen')
    # student view
    pg.click('#out');pg.wait_for_timeout(700);pg.click('#dS');pg.wait_for_timeout(900);pg.click('a[href="#lab"]');pg.wait_for_timeout(600);pg.evaluate("location.hash='#lab-b3-food'");pg.wait_for_timeout(600)
    print('student has lrq',pg.locator('#lrq').count())
    pg.set_viewport_size({'width':390,'height':800});pg.wait_for_timeout(300);pg.screenshot(path='/tmp/labm.png')
    print(errs);b.close()
