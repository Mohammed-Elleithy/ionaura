from playwright.sync_api import sync_playwright
exec(open('/tmp/t31.py').read().split('with sync_playwright()')[0])
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':1150,'height':900});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(900)
    pg.evaluate(INJ);pg.reload();pg.wait_for_timeout(1200)
    print(pg.locator('.roster').inner_text()[:200])
    pg.click('#rost');pg.fill('#rta','Aisha Khan\nBen Torres\nCarla Mendes\nDev Patel\nElena Rossi\nFrancisco Silva\nGrace Liu');pg.click('#rsv2');pg.wait_for_timeout(1000)
    print(pg.locator('.roster .note').inner_text())
    with ctx.expect_page() as np: pg.click('#slips')
    w=np.value;w.wait_for_timeout(800);print('slips',w.locator('.s').count(),'qr',w.locator('.q svg').count());w.screenshot(path='/tmp/slips.png',full_page=True);w.close()
    pg.click('a[href="#dept"]');pg.wait_for_timeout(1000);pg.fill('#dn','Science');pg.click('#dcf button');pg.wait_for_timeout(2500)
    pg.screenshot(path='/tmp/dept.png',full_page=True);print(pg.locator('table.rt').inner_text()[:300])
    pg.locator('table.rt a').first.click();pg.wait_for_timeout(2500);print(pg.locator('.hero h1').inner_text(), pg.locator('h3').all_inner_texts()[:6])
    # join link
    pg2=b.new_page();pg2.goto('file:///tmp/demo/index.html?join=DEMO10');pg2.wait_for_timeout(1200);print('join:',pg2.locator('#am').inner_text(),pg2.input_value('#cc'),pg2.locator('#tR').get_attribute('aria-selected'))
    print(errs);b.close()
