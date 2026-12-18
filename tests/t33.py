from playwright.sync_api import sync_playwright
exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
exec(open('/tmp/t31.py').read().split('with sync_playwright()')[0])
AS="""(u=>{const K='triad-demo-db';const db=JSON.parse(localStorage.getItem(K));db.me=u;localStorage.setItem(K,JSON.stringify(db));})"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1150,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600);pg.click('#dT');pg.wait_for_timeout(900)
    pg.evaluate(INJ);pg.reload();pg.wait_for_timeout(1200)
    pg.click('[data-t="homework"]');pg.wait_for_timeout(700);pg.click('#nph');pg.wait_for_timeout(300)
    pg.check('[data-pc="b1"]');pg.check('[data-pc="b4"]');pg.fill('#pn','8');pg.click('#pf button.p');pg.wait_for_timeout(1000)
    print(pg.locator('.hwc').first.inner_text().replace('\n',' | '))
    for u in ['demo-s0','demo-s1']:
        pg.evaluate(AS+f"('{u}')");pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(800);pg.goto('file:///tmp/demo/index.html#homework');pg.wait_for_timeout(1200)
        pg.locator('.hwc',has_text='Personalised').first.click();pg.wait_for_timeout(1200)
        print(u,pg.locator('.hero p').first.inner_text())
        n=0
        qs=[]
        while n<12:
            if not pg.locator('.qcard h3').count(): break
            qs.append(pg.locator('.qcard h3').inner_text()[:40])
            try: answer(pg);pg.wait_for_timeout(3200);pg.click('#chk');pg.wait_for_timeout(400)
            except Exception as ex: print('ex',str(ex)[:80])
            for k in range(3):
                if pg.locator('#chk').is_visible() and pg.locator('#chk').inner_text().startswith(('Next','Finish','See')): pg.click('#chk');break
                if pg.locator('#chk').is_visible(): pg.click('#chk');pg.wait_for_timeout(300)
            pg.wait_for_timeout(400);n+=1
        print(qs[:4])
        pg.wait_for_timeout(800)
    pg.evaluate(AS+"('demo-teacher')");pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(1200)
    pg.click('[data-t="homework"]');pg.wait_for_timeout(700);pg.locator('.hwc',has_text='Personalised').first.click();pg.wait_for_timeout(1500)
    print(pg.locator('table.rt').inner_text()[:500])
    pg.locator('tr.clk').first.click();pg.wait_for_timeout(500);print('det answers',pg.locator('#det .ansc').count())
    pg.screenshot(path='/tmp/ph.png',full_page=True)
    print(errs);b.close()
