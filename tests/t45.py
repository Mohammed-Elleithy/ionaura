from playwright.sync_api import sync_playwright
import datetime,sys
sys.path.insert(0,'/tmp')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/demo/index.html');pg.wait_for_timeout(500);pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(600)
    pg.click('#dT');pg.wait_for_timeout(1000);pg.click('[data-t="homework"]');pg.wait_for_timeout(500);pg.click('[data-t="challenges"]');pg.wait_for_timeout(600)
    pg.click('#nch');pg.fill('#chn','10');d=datetime.date.today();pg.fill('#chs',str(d-datetime.timedelta(days=1)));pg.fill('#che',str(d+datetime.timedelta(days=5)));
    print('form note:',pg.locator('#chf .note').inner_text()[:160]);pg.click('#chf button.btn.p');pg.wait_for_timeout(900)
    pg.click('#out');pg.wait_for_timeout(500);pg.click('#dS');pg.wait_for_timeout(1000)
    print('today:',pg.locator('#today').inner_text().replace('\n',' | ')[:200])
    pg.goto('file:///tmp/demo/index.html#homework');pg.wait_for_timeout(900)
    pg.click('a[href^="#chq-"]');pg.wait_for_timeout(1500)
    print('hero:',pg.locator('.hero').inner_text().replace('\n',' | ')[:200])
    exec(open('/tmp/t5.py').read().split('with sync_playwright() as p:')[0])
    for k in range(4):
        try: answer(pg);print('ans ok')
        except Exception as ex: print('ans err',str(ex)[:60])
        pg.wait_for_timeout(300)
        if pg.locator('#skp').count(): pg.eval_on_selector('#skp','e=>e.click()')
        pg.wait_for_timeout(200)
    print('hero2:',pg.locator('.hero').inner_text().replace('\n',' | ')[:200])
    pg.screenshot(path='/tmp/chq.png')
    pg.goto('file:///tmp/demo/index.html#homework');pg.wait_for_timeout(900);print('card:',pg.locator('.chl').first.inner_text().replace('\n',' | ')[:200])
    print(errs);b.close()
